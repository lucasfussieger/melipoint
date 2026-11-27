"use client";

// A tela principal: o mapa inteiro, "+" no canto esquerdo, o sino no direito.
import { Bell, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import type { Catalogo } from "@/lib/catalogo";
import type { Ponto } from "@/lib/entidades";
import { avisosDe, nivelDoPonto, situacaoDoPonto } from "@/lib/manejo";
import MenuTopo from "../components/menu-topo";
import { botao, botaoFlutuante, COR_DA_SITUACAO } from "../components/ui";
import Avisos from "./avisos";
import FichaPonto from "./ficha-ponto";
import NovoPonto from "./novo-ponto";
import PainelPontos from "./painel-pontos";

const Mapa = dynamic(() => import("../components/mapa"), { ssr: false });

export default function Tela({ catalogo, pontos, pontoInicial }: { catalogo: Catalogo; pontos: Ponto[]; pontoInicial: string | null }) {
  const [selecionado, setSelecionado] = useState(pontoInicial);
  const [cadastrando, setCadastrando] = useState(false);
  const [vendoAvisos, setVendoAvisos] = useState(false);
  const [destino, setDestino] = useState<{ lat: number; lng: number } | undefined>(() => {
    // Chegando de /pontos, o mapa abre no ponto escolhido.
    const alvo = pontos.find((p) => p.id === pontoInicial);
    return alvo && { lat: alvo.lat, lng: alvo.lng };
  });

  const marcadores = useMemo(
    () => pontos.map((p) => ({ id: p.id, nome: p.nome, lat: p.lat, lng: p.lng, cor: COR_DA_SITUACAO[situacaoDoPonto(catalogo, p)].hex, nivel: nivelDoPonto(catalogo, p) })),
    [catalogo, pontos],
  );
  const avisos = useMemo(() => avisosDe(catalogo, pontos), [catalogo, pontos]);
  const ponto = pontos.find((p) => p.id === selecionado);

  const irPara = useCallback(
    (id: string) => {
      const alvo = pontos.find((p) => p.id === id);
      if (alvo) setDestino({ lat: alvo.lat, lng: alvo.lng });
      setSelecionado(id);
      setVendoAvisos(false);
    },
    [pontos],
  );
  const fecharFicha = useCallback(() => setSelecionado(null), []);
  const fecharAvisos = useCallback(() => setVendoAvisos(false), []);

  return (
    <div className="h-full sm:py-1 sm:pr-1">
    <div className="relative h-full overflow-hidden sm:rounded-lg">
      <Mapa marcadores={marcadores} aoTocar={setSelecionado} centro={destino} />
      {pontos.length > 0 && (
        <PainelPontos
          itens={pontos.map((p) => ({ id: p.id, nome: p.nome, especies: p.especies, nivel: nivelDoPonto(catalogo, p), situacao: situacaoDoPonto(catalogo, p) }))}
          aoEscolher={irPara}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-4 sm:pt-4">
        <button type="button" onClick={() => setCadastrando(true)} aria-label="Novo ponto de coleta" className={`${botaoFlutuante} pointer-events-auto sm:w-auto sm:px-5 sm:text-[14.5px] sm:font-semibold`}>
          <Plus className="size-6 sm:size-5" aria-hidden="true" />
          <span className="hidden sm:inline">Novo ponto</span>
        </button>
        <MenuTopo />
        <button
          type="button"
          onClick={() => setVendoAvisos(true)}
          aria-label={avisos.length ? `Avisos: ${avisos.length}` : "Avisos: nenhum"}
          className={`${botaoFlutuante} pointer-events-auto sm:ml-auto`}
        >
          <Bell className="size-[22px]" aria-hidden="true" />
          {avisos.length > 0 && (
            <span
              className={`absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold text-white ${
                avisos.some((a) => a.situacao === "ruim") ? "bg-red-500" : "bg-amber-500"
              }`}
              aria-hidden="true"
            >
              {avisos.length > 99 ? "99+" : avisos.length}
            </span>
          )}
        </button>
      </div>

      {pontos.length === 0 && !cadastrando && (
        <div className="absolute inset-x-3 top-[calc(5rem+env(safe-area-inset-top))] z-10 mx-auto max-w-sm rounded-2xl bg-white p-4 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.3)]">
          <p className="text-[15px] font-semibold">Nenhum ponto de coleta ainda</p>
          <p className="mt-1 text-[13px] text-zinc-500">Cadastre o primeiro para acompanhar prazos e receber avisos.</p>
          <button type="button" onClick={() => setCadastrando(true)} className={`${botao} mt-3 w-full`}>
            Cadastrar ponto
          </button>
        </div>
      )}

      {ponto && <FichaPonto key={ponto.id} catalogo={catalogo} ponto={ponto} aoFechar={fecharFicha} />}
      {vendoAvisos && <Avisos avisos={avisos} aoEscolher={irPara} aoFechar={fecharAvisos} />}
      {cadastrando && (
        <NovoPonto
          catalogo={catalogo}
          // Havendo pontos, o seletor começa perto deles.
          inicio={destino ?? pontos.at(-1)}
          aoFechar={() => setCadastrando(false)}
          aoSalvar={(novo) => {
            setCadastrando(false);
            setDestino({ lat: novo.lat, lng: novo.lng });
            setSelecionado(novo.id);
          }}
        />
      )}
    </div>
    </div>
  );
}
