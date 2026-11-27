"use client";

// O cadastro em passos: local, nome, espécies e o que se extrai. Prazo não se
// pergunta: sai do catálogo (lib/catalogo.ts).
import { ArrowLeft, Check, LoaderCircle, LocateFixed, MapPin, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import { produtosSugeridos, tipoPara, tiposEscolhiveis, type Catalogo } from "@/lib/catalogo";
import type { TarefaId } from "@/lib/entidades";
import { descreverEpoca } from "@/lib/manejo";
import { criarPonto } from "../acoes";
import type { Local } from "../components/mapa";
import { botao, botaoSecundario, campoTexto, cartao, textoAjuda } from "../components/ui";

const Mapa = dynamic(() => import("../components/mapa"), { ssr: false });

const TITULOS = ["Onde fica o ponto?", "Qual o nome do ponto?", "Quais abelhas há aqui?", "O que você extrai?"];

export default function NovoPonto({
  catalogo,
  inicio,
  aoFechar,
  aoSalvar,
}: {
  catalogo: Catalogo;
  inicio?: Local;
  aoFechar: () => void;
  aoSalvar: (novo: Local & { id: string }) => void;
}) {
  const [passo, setPasso] = useState(0);
  const [noMapa, setNoMapa] = useState(false);
  const [centro, setCentro] = useState<(Local & { zoom?: number }) | undefined>(inicio && { lat: inicio.lat, lng: inicio.lng, zoom: 13 });
  const [local, setLocal] = useState<Local | null>(null);
  const [precisao, setPrecisao] = useState<number | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState("");
  const [nome, setNome] = useState("");
  const [especies, setEspecies] = useState<string[]>([]);
  const [outra, setOutra] = useState("");
  /** null = ainda a sugestão das espécies escolhidas. */
  const [escolhidos, setEscolhidos] = useState<TarefaId[] | null>(null);

  const [salvando, iniciar] = useTransition();

  const todasEspecies = outra.trim() ? [...especies, outra.trim()] : especies;
  const produtos = escolhidos ?? produtosSugeridos(catalogo, todasEspecies);
  const podeAvancar = [local !== null, nome.trim().length > 0, todasEspecies.length > 0, produtos.length > 0][passo];

  function usarMinhaLocalizacao() {
    setErro("");
    if (!window.isSecureContext || !navigator.geolocation) {
      setErro("A localização só funciona com endereço seguro (https). Escolha o local no mapa.");
      return;
    }
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBuscando(false);
        const aqui = { lat: coords.latitude, lng: coords.longitude };
        setCentro({ ...aqui, zoom: 17 });
        setLocal(aqui);
        setPrecisao(Math.round(coords.accuracy));
        setNoMapa(true);
      },
      (falha) => {
        setBuscando(false);
        setErro(
          falha.code === falha.PERMISSION_DENIED
            ? "Sem permissão para usar a localização. Libere no navegador ou escolha no mapa."
            : "Não foi possível pegar a localização. Tente de novo ou escolha no mapa.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  function voltar() {
    setErro("");
    if (passo === 0) return setNoMapa(false);
    setPasso(passo - 1);
  }

  function salvar() {
    setErro("");
    const dados = { nome: nome.trim(), lat: local!.lat, lng: local!.lng, especies: todasEspecies, produtos };
    iniciar(async () => {
      try {
        const r = await criarPonto(dados);
        if (r.ok) aoSalvar({ id: r.valor, lat: dados.lat, lng: dados.lng });
        else setErro(r.erro);
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
    });
  }

  const alternar = <T,>(lista: T[], item: T) => (lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);

  const opcao = (ativa: boolean) =>
    `flex w-full items-center gap-3 rounded-2xl p-3.5 text-left transition-colors ${ativa ? "bg-zinc-900 text-white" : "bg-superficie active:bg-superficie-forte"}`;

  return (
    <div role="dialog" aria-modal="true" aria-label="Novo ponto de coleta" className="folha-centro folha-sobe fixed inset-0 z-[80] flex justify-center bg-white sm:items-center sm:bg-zinc-950/45 sm:p-6">
      <div className="flex h-dvh w-full max-w-md flex-col pt-[env(safe-area-inset-top)] sm:h-[640px] sm:max-h-full sm:max-w-xl sm:overflow-hidden sm:rounded-3xl sm:bg-white sm:pt-2 sm:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-3 px-3 pt-3">
          {passo > 0 || noMapa ? (
            <button type="button" onClick={voltar} aria-label="Voltar" className="flex size-10 items-center justify-center rounded-full bg-controle">
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <span className="size-10" />
          )}
          <div className="flex flex-1 gap-1.5" role="img" aria-label={`Passo ${passo + 1} de ${TITULOS.length}`}>
            {TITULOS.map((t, i) => (
              <span key={t} className={`h-1.5 flex-1 rounded-full ${i <= passo ? "bg-zinc-900" : "bg-superficie-forte"}`} />
            ))}
          </div>
          <button type="button" onClick={aoFechar} aria-label="Cancelar cadastro" className="flex size-10 items-center justify-center rounded-full bg-controle">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <h2 className="px-5 pb-1 pt-5 text-[22px] font-semibold tracking-[-0.02em]">{TITULOS[passo]}</h2>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3">
          {passo === 0 && !noMapa && (
            <div className="flex flex-col gap-3">
              <p className={textoAjuda}>Se você está no local agora, use a sua localização.</p>
              <button type="button" onClick={usarMinhaLocalizacao} disabled={buscando} className={`${botao} h-14`}>
                {buscando ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-5" aria-hidden="true" />}
                {buscando ? "Procurando…" : "Usar minha localização"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setErro("");
                  setPrecisao(null);
                  setNoMapa(true);
                }}
                className={`${botaoSecundario} h-14`}
              >
                <MapPin className="size-5" aria-hidden="true" />
                Escolher no mapa
              </button>
            </div>
          )}

          {passo === 0 && noMapa && (
            <>
              <p className={`${textoAjuda} mb-2`}>
                Arraste o mapa até o marcador ficar sobre o local.
                {precisao !== null && ` Precisão do GPS: cerca de ${precisao} m.`}
              </p>
              <div className="relative min-h-64 flex-1 overflow-hidden rounded-2xl">
                <Mapa centro={centro} aoMover={setLocal} />
                {/* O marcador fica parado no meio; quem anda é o mapa. */}
                <MapPin className="pointer-events-none absolute left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-full fill-zinc-900 text-white drop-shadow-lg" aria-hidden="true" />
              </div>
            </>
          )}

          {passo === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (podeAvancar) setPasso(2);
              }}
            >
              <input autoFocus value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} placeholder="Ex.: Meliponário do sítio" aria-label="Nome do ponto" className={campoTexto} />
            </form>
          )}

          {passo === 2 && (
            <div className="flex flex-col gap-2">
              <p className={textoAjuda}>Marque uma ou mais.</p>
              {catalogo.especies.map((e) => {
                const ativa = especies.includes(e.nome);
                return (
                  <button
                    key={e.nome}
                    type="button"
                    aria-pressed={ativa}
                    onClick={() => {
                      setEspecies(alternar(especies, e.nome));
                      setEscolhidos(null);
                    }}
                    className={opcao(ativa)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium">{e.nome}</span>
                      <span className={`block truncate text-[12.5px] italic ${ativa ? "text-zinc-300" : "text-zinc-500"}`}>{e.cientifico}</span>
                    </span>
                    {ativa && <Check className="size-5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
              <input
                value={outra}
                onChange={(e) => {
                  setOutra(e.target.value);
                  setEscolhidos(null);
                }}
                maxLength={40}
                placeholder="Outra espécie"
                aria-label="Outra espécie"
                className={`${campoTexto} shrink-0`}
              />
            </div>
          )}

          {passo === 3 && (
            <div className="flex flex-col gap-2">
              <p className={textoAjuda}>Já marcamos o usual das suas espécies. Os prazos são calculados sozinhos.</p>
              {tiposEscolhiveis(catalogo).map(({ id, nome: rotulo }) => {
                const ativa = produtos.includes(id);
                const tipo = tipoPara(catalogo, id, todasEspecies)!;
                const quando = tipo.intervaloDias ? `A cada ${tipo.intervaloDias} dias` : descreverEpoca(tipo.epoca!);
                return (
                  <button key={id} type="button" aria-pressed={ativa} onClick={() => setEscolhidos(alternar(produtos, id))} className={opcao(ativa)}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium">{rotulo}</span>
                      <span className={`block text-[12.5px] ${ativa ? "text-zinc-300" : "text-zinc-500"}`}>
                        {quando}
                        {tipo.estimativa ? " (estimativa)" : ""}
                      </span>
                    </span>
                    {ativa && <Check className="size-5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
              {produtos.includes("mel") && catalogo.especies.some((e) => e.producaoMel && todasEspecies.includes(e.nome)) && (
                <div className={`${cartao} p-3.5`}>
                  <p className="text-[13px] font-medium">Produção de mel esperada, por colônia</p>
                  {catalogo.especies
                    .filter((e) => e.producaoMel && todasEspecies.includes(e.nome))
                    .map((e) => (
                      <p key={e.id} className={textoAjuda}>
                        {e.nome}: {e.producaoMel}
                      </p>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2">
          {erro && <p role="alert" className="mb-2 text-[13px] text-red-600">{erro}</p>}
          {(passo > 0 || noMapa) && (
            <button type="button" disabled={!podeAvancar || salvando} onClick={() => (passo === 3 ? salvar() : setPasso(passo + 1))} className={`${botao} w-full`}>
              {passo === 0 ? "Confirmar local" : passo < 3 ? "Continuar" : salvando ? "Salvando…" : "Salvar ponto"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
