"use client";

import { ChevronRight, CircleCheck } from "lucide-react";
import type { Aviso } from "@/lib/manejo";
import Folha from "../components/folha";
import { cartao, COR_DA_SITUACAO } from "../components/ui";

export default function Avisos({ avisos, aoEscolher, aoFechar }: { avisos: Aviso[]; aoEscolher: (pontoId: string) => void; aoFechar: () => void }) {
  return (
    <Folha titulo="Avisos" subtitulo={avisos.length ? "O que pede sua atenção" : undefined} aoFechar={aoFechar}>
      {avisos.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <CircleCheck className="size-8 text-emerald-500" aria-hidden="true" />
          <p className="text-[14px] text-zinc-500">Tudo em dia.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {avisos.map((aviso) => (
            <li key={aviso.id}>
              <button type="button" onClick={() => aoEscolher(aviso.pontoId)} className={`${cartao} flex w-full items-center gap-3 p-3.5 text-left active:bg-superficie-forte`}>
                <span className={`size-2.5 shrink-0 rounded-full ${COR_DA_SITUACAO[aviso.situacao].ponto}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{aviso.titulo}</span>
                  <span className="block truncate text-[13px] text-zinc-500">
                    {aviso.pontoNome} · {aviso.detalhe}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Folha>
  );
}
