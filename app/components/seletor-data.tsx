"use client";

// O seletor de data do sistema (nunca o nativo): o calendário abre no próprio
// formulário. Datas em AAAA-MM-DD; não deixa escolher o futuro.
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { dataCurta, hoje, paraData, somarDias } from "@/lib/formato";

const NOMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function SeletorData({ valor, aoMudar }: { valor: string; aoMudar: (data: string) => void }) {
  const [aberto, setAberto] = useState(false);
  /** O mês à mostra, em AAAA-MM. */
  const [mes, setMes] = useState(valor.slice(0, 7));
  const hojeStr = hoje();
  const [ano, numero] = mes.split("-").map(Number);
  const primeiroDia = new Date(Date.UTC(ano, numero - 1, 1)).getUTCDay();
  const dias = new Date(Date.UTC(ano, numero, 0)).getUTCDate();

  const andar = (meses: number) => setMes(new Date(Date.UTC(ano, numero - 1 + meses, 1)).toISOString().slice(0, 7));

  function escolher(data: string) {
    aoMudar(data);
    setMes(data.slice(0, 7));
    setAberto(false);
  }

  const nomeDoDia = valor === hojeStr ? "Hoje" : valor === somarDias(hojeStr, -1) ? "Ontem" : null;
  const seta = "flex size-10 items-center justify-center rounded-lg bg-white text-zinc-700 disabled:opacity-30";
  const atalho = "h-10 flex-1 rounded-lg bg-white text-[13.5px] font-medium text-zinc-700";

  return (
    <div className="rounded-xl bg-controle">
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-label={`Data: ${dataCurta(valor)}`}
        className="flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3.5 text-[16px] outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15"
      >
        <span>
          {nomeDoDia ? `${nomeDoDia}, ` : ""}
          {dataCurta(valor)}
        </span>
        <CalendarDays className="size-[18px] text-zinc-500" aria-hidden="true" />
      </button>

      {aberto && (
        <div className="p-2 pt-0">
          <div className="mb-1 flex items-center justify-between">
            <button type="button" onClick={() => andar(-1)} aria-label="Mês anterior" className={seta}>
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <span className="text-[14px] font-semibold" aria-live="polite">
              {NOMES[numero - 1]} {ano}
            </span>
            <button type="button" onClick={() => andar(1)} disabled={mes >= hojeStr.slice(0, 7)} aria-label="Próximo mês" className={seta}>
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center">
            {SEMANA.map((d, i) => (
              <span key={i} className="py-1 text-[11px] font-semibold text-zinc-400" aria-hidden="true">
                {d}
              </span>
            ))}
            {Array.from({ length: primeiroDia }, (_, i) => (
              <span key={`v${i}`} />
            ))}
            {Array.from({ length: dias }, (_, i) => {
              const data = paraData(ano, numero, i + 1);
              return (
                <button
                  key={data}
                  type="button"
                  disabled={data > hojeStr}
                  aria-pressed={data === valor}
                  aria-label={dataCurta(data)}
                  onClick={() => escolher(data)}
                  className={`h-10 rounded-lg text-[14px] disabled:opacity-25 ${
                    data === valor ? "bg-zinc-900 font-semibold text-white" : data === hojeStr ? "bg-white font-semibold" : "hover:bg-white"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => escolher(somarDias(hojeStr, -1))} className={atalho}>
              Ontem
            </button>
            <button type="button" onClick={() => escolher(hojeStr)} className={atalho}>
              Hoje
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
