"use client";

// A ficha de um ponto: as abelhas, o nível, a última coleta e o que fazer lá.
import { Check, Navigation, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import type { Catalogo } from "@/lib/catalogo";
import type { Ponto, TarefaId } from "@/lib/entidades";
import { dataCurta, haQuanto, hoje, quantia } from "@/lib/formato";
import type { Resultado } from "@/lib/resultado";
import { nivelDoPonto, prazosDe, situacaoDoPonto, ultimaColetaDe, type Prazo } from "@/lib/manejo";
import { concluirTarefa, desfazerRegistro, excluirPonto } from "../acoes";
import Folha from "../components/folha";
import EditarEspecies from "./editar-especies";
import RegistrarColeta from "./registrar-coleta";
import { botao, botaoPequeno, COR_DO_NIVEL, botaoPerigo, botaoSecundario, cartao, COR_DA_SITUACAO, rotuloSecao } from "../components/ui";

export default function FichaPonto({ catalogo, ponto, aoFechar }: { catalogo: Catalogo; ponto: Ponto; aoFechar: () => void }) {
  const [anterior, setAnterior] = useState<{ registroId: number; texto: string } | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  /** O formulário de coleta aberto, já no tipo escolhido. */
  const [coletando, setColetando] = useState<TarefaId | null>(null);
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState("");

  const [gravando, iniciar] = useTransition();
  const prazos = prazosDe(catalogo, ponto);
  const agora = prazos.filter((p) => p.naEpoca);
  const depois = prazos.filter((p) => !p.naEpoca);
  const situacao = situacaoDoPonto(catalogo, ponto);
  const nivel = nivelDoPonto(catalogo, ponto);
  const ultima = ultimaColetaDe(ponto);

  /** Chama a ação no servidor e mostra a recusa; a tela se atualiza sozinha. */
  function enviar<T>(acao: () => Promise<Resultado<T>>, aoDarCerto: (valor: T) => void) {
    setErro("");
    iniciar(async () => {
      try {
        const r = await acao();
        if (r.ok) aoDarCerto(r.valor);
        else setErro(r.erro);
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
    });
  }

  const concluir = (prazo: Prazo) =>
    enviar(
      () => concluirTarefa(ponto.id, prazo.id),
      (registroId) => setAnterior({ registroId, texto: prazo.tipo.tarefa }),
    );

  const extracoes = catalogo.tipos.filter((t) => ponto.produtos.includes(t.id));
  const unidadeDe = (id: TarefaId | null) => catalogo.tipos.find((t) => t.id === id)?.unidade;
  /** Começa pela extração mais urgente. */
  const sugerida = prazos.find((p) => p.tipo.categoria !== "cuidado")?.id ?? extracoes[0]?.id;

  if (coletando) {
    return (
      <Folha titulo="Registrar coleta" subtitulo={ponto.nome} aoFechar={() => setColetando(null)}>
        <RegistrarColeta
          pontoId={ponto.id}
          tipos={extracoes}
          inicial={coletando}
          aoSalvar={(registroId, texto) => {
            setAnterior({ registroId, texto });
            setErro("");
            setColetando(null);
          }}
        />
      </Folha>
    );
  }

  if (editando) {
    return (
      // Com `key`, a ficha não herda a rolagem desta lista (nem o contrário).
      <Folha key="abelhas" titulo="Abelhas do ponto" subtitulo={ponto.nome} aoFechar={() => setEditando(false)}>
        <EditarEspecies catalogo={catalogo} ponto={ponto} aoSalvar={() => setEditando(false)} />
      </Folha>
    );
  }

  const linha = (prazo: Prazo) => (
    <li key={prazo.id} className={`${cartao} p-3.5`}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium">{prazo.tipo.tarefa}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px]">
            <span className={prazo.situacao === "ok" ? "text-zinc-500" : `rounded-full px-2 py-0.5 text-[12px] font-medium ${COR_DA_SITUACAO[prazo.situacao].selo}`}>
              {prazo.texto}
            </span>
            {ponto.feitos[prazo.id] && <span className="text-zinc-400">última {haQuanto(ponto.feitos[prazo.id]!)}</span>}
          </p>
        </div>
        {prazo.naEpoca && prazo.tipo.categoria === "cuidado" && ponto.feitos[prazo.id] !== hoje() && (
          <button type="button" disabled={gravando} onClick={() => concluir(prazo)} className={`${botaoPequeno} bg-white`} aria-label={`Marcar como feito hoje: ${prazo.tipo.tarefa}`}>
            <Check className="size-4" aria-hidden="true" />
            Feito
          </button>
        )}
        {/* Extração sempre passa pelo formulário: o rendimento fica registrado. */}
        {prazo.naEpoca && prazo.tipo.categoria !== "cuidado" && (
          <button type="button" onClick={() => setColetando(prazo.id)} className={`${botaoPequeno} bg-white`} aria-label={`Registrar: ${prazo.tipo.tarefa}`}>
            <Plus className="size-4" aria-hidden="true" />
            Registrar
          </button>
        )}
      </div>
      {prazo.pendente && <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-500">{prazo.tipo.como}</p>}
    </li>
  );

  return (
    <Folha
      titulo={ponto.nome}
      subtitulo={<span className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${COR_DA_SITUACAO[situacao].selo}`}>{COR_DA_SITUACAO[situacao].nome}</span>}
      aoFechar={aoFechar}
    >
      <div className={`${cartao} mb-2 flex items-center gap-3 p-3.5`}>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-zinc-500">Abelhas</p>
          <p className="break-words text-[15px] font-medium">{ponto.especies.join(", ")}</p>
        </div>
        <button type="button" onClick={() => setEditando(true)} className={`${botaoPequeno} bg-white`} aria-label="Editar abelhas do ponto">
          <Pencil className="size-4" aria-hidden="true" />
          Editar
        </button>
      </div>

      <div className={`${cartao} mb-2 p-3.5`}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] text-zinc-500">Nível do ponto</span>
          <span className="text-[22px] font-semibold tracking-[-0.02em]">
            {nivel}
            <span className="text-[13px] font-normal text-zinc-500"> / 10</span>
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-controle-forte" aria-hidden="true">
          <div className={`h-full rounded-full ${COR_DO_NIVEL(nivel)}`} style={{ width: `${nivel * 10}%` }} />
        </div>
      </div>

      <div className={`${cartao} flex items-baseline justify-between gap-3 p-3.5`}>
        <span className="text-[13px] text-zinc-500">Última coleta</span>
        <span className="text-right text-[15px] font-semibold">
          {ultima ? (
            <>
              {dataCurta(ultima)} <span className="text-[13px] font-normal text-zinc-500">({haQuanto(ultima)})</span>
            </>
          ) : (
            "Nenhuma ainda"
          )}
        </span>
      </div>

      {sugerida && (
        <button type="button" onClick={() => setColetando(sugerida)} className={`${botao} mt-2 w-full`}>
          <Plus className="size-5" aria-hidden="true" />
          Registrar coleta
        </button>
      )}

      {erro && <p role="alert" className="mt-3 text-[13px] text-red-600">{erro}</p>}
      {anterior && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 py-2 pl-3.5 pr-2 text-[13px] text-emerald-800">
          Registrado: {anterior.texto.toLowerCase()}
          <button
            type="button"
            disabled={gravando}
            onClick={() => enviar(() => desfazerRegistro(anterior.registroId), () => setAnterior(null))}
            className="h-9 rounded-lg px-3 font-semibold"
          >
            Desfazer
          </button>
        </div>
      )}

      <h3 className={`${rotuloSecao} mb-2 mt-5`}>O que fazer aqui</h3>
      <ul className="flex flex-col gap-2">{agora.map(linha)}</ul>

      {depois.length > 0 && (
        <>
          <h3 className={`${rotuloSecao} mb-2 mt-5`}>Fora de época</h3>
          <ul className="flex flex-col gap-2 opacity-70">{depois.map(linha)}</ul>
        </>
      )}

      {ponto.historico.length > 0 && (
        <>
          <h3 className={`${rotuloSecao} mb-1 mt-5`}>Histórico</h3>
          <ul>
            {ponto.historico.map((r) => (
              <li key={r.id} className="flex justify-between gap-3 py-1.5 text-[13px]">
                <span className="min-w-0">
                  {r.texto}
                  {r.quantidade !== null && unidadeDe(r.tipoId) && <strong className="font-semibold"> · {quantia(r.quantidade, unidadeDe(r.tipoId)!)}</strong>}
                </span>
                <span className="shrink-0 text-zinc-400">{dataCurta(r.data)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-5 flex flex-col gap-2">
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${ponto.lat},${ponto.lng}`} target="_blank" rel="noreferrer" className={botaoSecundario}>
          <Navigation className="size-4" aria-hidden="true" />
          Traçar rota até lá
        </a>
        <button
          type="button"
          onClick={() => {
            if (!excluindo) return setExcluindo(true);
            enviar(() => excluirPonto(ponto.id), aoFechar);
          }}
          disabled={gravando}
          className={botaoPerigo}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          {excluindo ? "Toque de novo para excluir de vez" : "Excluir ponto"}
        </button>
      </div>
    </Folha>
  );
}
