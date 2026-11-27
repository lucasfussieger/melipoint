"use client";

// A folha: no celular sobe de baixo; no computador é uma gaveta à direita (o
// mapa continua à vista) ou, com `centro`, um pop-up no meio.
import { X } from "lucide-react";
import { useEffect } from "react";

export default function Folha({
  titulo,
  subtitulo,
  aoFechar,
  centro = false,
  children,
}: {
  titulo: string;
  subtitulo?: React.ReactNode;
  aoFechar: () => void;
  centro?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aoFechar]);

  return (
    <div className={`fixed inset-0 z-50 flex items-end justify-center ${centro ? "sm:items-center sm:p-4" : "sm:items-stretch sm:justify-end sm:p-3"}`}>
      <div className={`absolute inset-0 bg-zinc-950/40 ${centro ? "" : "sm:bg-zinc-950/15"}`} onClick={aoFechar} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`relative flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.35)] ${
          centro ? "folha-centro sm:rounded-3xl" : "folha-lado sm:max-h-none sm:w-[27rem] sm:max-w-none sm:rounded-2xl sm:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.35)]"
        } folha-sobe`}
      >
        <header className="flex items-start gap-3 px-5 pb-3 pt-4">
          <div className="min-w-0 flex-1 text-left">
            <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-zinc-950">{titulo}</h2>
            {subtitulo && <div className="mt-1 text-[13px] text-zinc-500">{subtitulo}</div>}
          </div>
          <button type="button" onClick={aoFechar} aria-label="Fechar" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-controle text-zinc-600 hover:bg-controle-forte">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">{children}</div>
      </section>
    </div>
  );
}
