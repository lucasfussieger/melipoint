"use client";

// Só no computador largo: a lista dos pontos ao lado do mapa, o pior nível antes.
import { COR_DA_SITUACAO } from "../components/ui";
import type { Situacao } from "@/lib/manejo";

export interface ItemDoPainel {
  id: string;
  nome: string;
  nivel: number;
  situacao: Situacao;
  especies: string[];
}

export default function PainelPontos({ itens, aoEscolher }: { itens: ItemDoPainel[]; aoEscolher: (id: string) => void }) {
  return (
    <section aria-label="Seus pontos" className="absolute right-4 top-[5.25rem] z-10 hidden max-h-[calc(100%-13rem)] w-72 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_-14px_rgba(0,0,0,0.35)] lg:flex">
      <h2 className="px-4 pb-1 pt-3 text-[12px] font-semibold uppercase tracking-wide text-zinc-500">Seus pontos ({itens.length})</h2>
      <ul className="min-h-0 overflow-y-auto p-1.5">
        {[...itens]
          .sort((a, b) => a.nivel - b.nivel || a.nome.localeCompare(b.nome, "pt-BR"))
          .map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => aoEscolher(p.id)} className="flex w-full items-center gap-3 rounded-xl p-2 text-left outline-none hover:bg-superficie focus-visible:bg-superficie">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-[15px] font-semibold ${COR_DA_SITUACAO[p.situacao].selo}`}>{p.nivel}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-medium">{p.nome}</span>
                  <span className="block break-words text-[12.5px] text-zinc-500">{p.especies.join(", ")}</span>
                </span>
              </button>
            </li>
          ))}
      </ul>
    </section>
  );
}
