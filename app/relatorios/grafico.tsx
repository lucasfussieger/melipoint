"use client";

// Um produto por vez (unidades diferentes não se somam), de todos os pontos ou de
// um só: colunas por mês, de uma cor. Tocar num mês mostra o valor e de quais pontos veio.
import { useState } from "react";
import type { Unidade } from "@/lib/catalogo";
import type { Rendimento } from "@/lib/dados";
import type { TarefaId } from "@/lib/entidades";
import { mesAno, quantia } from "@/lib/formato";
import Seletor from "../components/seletor";
import { cartao, rotuloSecao, textoAjuda } from "../components/ui";

const somar = (linhas: Rendimento[]) => linhas.reduce((total, r) => total + r.total, 0);

export default function Grafico({
  meses,
  pontos,
  tipos,
  rendimentos,
}: {
  meses: string[];
  pontos: { id: string; nome: string }[];
  tipos: { id: TarefaId; nome: string; unidade: Unidade }[];
  rendimentos: Rendimento[];
}) {
  const [tipoId, setTipoId] = useState(tipos[0]?.id);
  const [mes, setMes] = useState<string | null>(null);
  /** "" = todos os pontos. */
  const [pontoId, setPontoId] = useState("");

  const tipo = tipos.find((t) => t.id === tipoId) ?? tipos[0];
  if (!tipo) return <p className={textoAjuda}>Nenhuma coleta nos últimos 12 meses. Registre pelo botão “Registrar coleta” de um ponto.</p>;

  const doTipo = rendimentos.filter((r) => r.tipoId === tipo.id && (!pontoId || r.pontoId === pontoId));
  const colunas = meses.map((m) => ({ mes: m, total: somar(doTipo.filter((r) => r.mes === m)) }));
  const maior = Math.max(...colunas.map((c) => c.total), 1);
  const recorte = mes ? doTipo.filter((r) => r.mes === mes) : doTipo;
  const porPonto = [...new Set(recorte.map((r) => r.pontoNome))]
    .map((nome) => ({ nome, total: somar(recorte.filter((r) => r.pontoNome === nome)) }))
    .sort((a, b) => b.total - a.total);

  return (
    <>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:max-w-xl">
        <Seletor
          rotulo="Extração"
          valor={tipo.id}
          opcoes={tipos}
          aoMudar={(id) => {
            setTipoId(id as TarefaId);
            setMes(null);
          }}
        />
        <Seletor
          rotulo="Ponto"
          alinhar="direita"
          valor={pontoId}
          opcoes={[{ id: "", nome: "Todos" }, ...pontos]}
          aoMudar={(id) => {
            setPontoId(id);
            setMes(null);
          }}
        />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
      <figure className={`${cartao} p-4 sm:p-6`}>
        <figcaption>
          <span className="block text-[13px] text-zinc-500">
            {tipo.nome} · {mes ? mesAno(mes) : "últimos 12 meses"}
          </span>
          <span className="block text-[28px] font-semibold tracking-[-0.02em]">{quantia(somar(recorte), tipo.unidade)}</span>
        </figcaption>
        <div className="mt-4 flex h-40 items-stretch gap-0.5 border-b border-zinc-300 sm:h-72 sm:gap-2">
          {colunas.map((c) => (
            <button
              key={c.mes}
              type="button"
              aria-label={`${mesAno(c.mes)}: ${quantia(c.total, tipo.unidade)}`}
              aria-pressed={mes === c.mes}
              title={`${mesAno(c.mes)}: ${quantia(c.total, tipo.unidade)}`}
              onClick={() => setMes(mes === c.mes ? null : c.mes)}
              className="flex flex-1 flex-col items-center justify-end"
            >
              <span
                className={`w-full max-w-6 rounded-t sm:max-w-11 ${mes && mes !== c.mes ? "bg-amber-600/30" : "bg-amber-600"}`}
                style={{ height: c.total ? `max(4px, ${(c.total / maior) * 100}%)` : 0 }}
              />
            </button>
          ))}
        </div>
        <div className="mt-1 flex gap-0.5 sm:gap-2" aria-hidden="true">
          {colunas.map((c) => (
            <span key={c.mes} className={`flex-1 text-center text-[10.5px] ${mes === c.mes ? "font-semibold text-zinc-900" : "text-zinc-500"}`}>
              {mesAno(c.mes).slice(0, 3)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-zinc-500">Toque num mês para ver só ele.</p>
      </figure>

      <div className="lg:[&>h2:first-child]:mt-0">

      {doTipo.length === 0 && <p className={`${textoAjuda} mt-4`}>Nenhuma coleta de {tipo.nome.toLowerCase()} neste ponto nos últimos 12 meses.</p>}

      {doTipo.length > 0 && <h2 className={`${rotuloSecao} mb-1 mt-5`}>Por mês</h2>}
      <table className="w-full text-[14px]">
        <tbody>
          {[...colunas]
            .reverse()
            .filter((c) => c.total)
            .map((c) => (
              <tr key={c.mes} className="border-b border-superficie-forte">
                <th scope="row" className="py-2 text-left font-normal">{mesAno(c.mes)}</th>
                <td className="py-2 text-right font-semibold tabular-nums">{quantia(c.total, tipo.unidade)}</td>
              </tr>
            ))}
        </tbody>
      </table>

      {!pontoId && porPonto.length > 0 && (
        <>
          <h2 className={`${rotuloSecao} mb-1 mt-5`}>Por ponto{mes ? ` em ${mesAno(mes)}` : ""}</h2>
          <table className="w-full text-[14px]">
            <tbody>
              {porPonto.map((p) => (
                <tr key={p.nome} className="border-b border-superficie-forte">
                  <th scope="row" className="py-2 text-left font-normal">{p.nome}</th>
                  <td className="py-2 text-right font-semibold tabular-nums">{quantia(p.total, tipo.unidade)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      </div>
      </div>
    </>
  );
}
