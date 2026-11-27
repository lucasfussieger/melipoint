"use client";

// A abelhinha do canto esquerdo: flutua batendo asa e conta como estão os pontos hoje.
// Abelha SEM FERRÃO, como as do meliponário. O balão abre uma vez por visita
// (sessionStorage); tocar nela abre e fecha.
import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { plural } from "@/lib/formato";
import type { Situacao } from "@/lib/manejo";
import AbelhaDesenho from "./abelha-desenho";

const CHAVE = "melipoint:balao-fechado";
const ouvintes = new Set<() => void>();

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

let fechadoNaMemoria = false;

function estaFechado() {
  try {
    return sessionStorage.getItem(CHAVE) === "1";
  } catch {
    return fechadoNaMemoria;
  }
}

function fechar(fechado: boolean) {
  fechadoNaMemoria = fechado;
  try {
    sessionStorage.setItem(CHAVE, fechado ? "1" : "0");
  } catch {
    // Sem armazenamento: vale a memória.
  }
  ouvintes.forEach((avisar) => avisar());
}

/** Do amarelo claro ao laranja e ao vermelho, conforme a pressa. */
const TOM: Record<Situacao, { balao: string; fala: string }> = {
  ok: { balao: "bg-yellow-100 text-yellow-950", fala: "Tá tudo ok com os seus melipoints." },
  atencao: { balao: "bg-orange-300 text-orange-950", fala: "Dê uma olhada nos seus melipoints." },
  ruim: { balao: "bg-red-600 text-white", fala: "Urgência nos seus melipoints!" },
};

export default function Abelha({ situacao, total, pendentes }: { situacao: Situacao; total: number; pendentes: number }) {
  // No servidor conta como fechado: o balão só aparece depois de saber o aparelho.
  const fechado = useSyncExternalStore(assinar, estaFechado, () => true);
  const caminho = usePathname();
  if (caminho === "/entrar") return null;

  const semPontos = total === 0;
  const tom = TOM[situacao];

  return (
    <div className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-2 z-[25] flex flex-col items-start gap-1 sm:left-[248px]">
      {!fechado && (
        <div role="status" className={`balao pointer-events-auto relative ml-2 w-60 rounded-2xl rounded-bl-md py-3 pl-4 pr-9 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] ${tom.balao}`}>
          <p className="text-[14.5px] font-semibold leading-snug">{semPontos ? "Oi! Cadastre o seu primeiro melipoint no +." : tom.fala}</p>
          {!semPontos && situacao !== "ok" && (
            <Link href="/tarefas" onClick={() => fechar(true)} className="mt-1 inline-block py-1 text-[13px] font-medium underline">
              {plural(pendentes, "ponto pede", "pontos pedem")} atenção. Ver tarefas
            </Link>
          )}
          <button type="button" onClick={() => fechar(true)} aria-label="Fechar o balão" className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-full hover:bg-black/10">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <button type="button" onClick={() => fechar(!fechado)} aria-label="Como estão os pontos hoje" aria-expanded={!fechado} className="flutua pointer-events-auto rounded-full outline-none focus-visible:ring-4 focus-visible:ring-amber-400/50">
        <AbelhaDesenho />
      </button>
    </div>
  );
}
