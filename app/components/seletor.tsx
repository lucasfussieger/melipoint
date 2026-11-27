"use client";

// O seletor do sistema (nunca o <select> nativo): um cartão com o rótulo e o
// valor, que abre a lista logo abaixo. Setas, Enter e Esc funcionam.
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export default function Seletor({
  rotulo,
  valor,
  opcoes,
  aoMudar,
  alinhar = "esquerda",
}: {
  rotulo: string;
  valor: string;
  opcoes: { id: string; nome: string }[];
  aoMudar: (valor: string) => void;
  /** Para qual lado a lista cresce: o seletor da direita usa "direita". */
  alinhar?: "esquerda" | "direita";
}) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const id = useId();
  const atual = opcoes.find((o) => o.id === valor) ?? opcoes[0];

  const focar = (indice: number) => {
    const itens = lista.current?.querySelectorAll<HTMLButtonElement>("button");
    if (itens?.length) itens[(indice + itens.length) % itens.length].focus();
  };

  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  function escolher(novo: string) {
    setAberto(false);
    botao.current?.focus();
    aoMudar(novo);
  }

  function teclas(e: React.KeyboardEvent) {
    if (!aberto) return;
    const itens = [...(lista.current?.querySelectorAll("button") ?? [])];
    const indice = itens.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.stopPropagation();
      setAberto(false);
      botao.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      focar(indice + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Tab") {
      setAberto(false);
    }
  }

  return (
    <div ref={caixa} className="relative min-w-0" onKeyDown={teclas}>
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        className={`flex w-full items-center gap-2 rounded-2xl px-3.5 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900/15 ${aberto ? "bg-superficie-forte" : "bg-superficie"}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{rotulo}</span>
          <span className="block truncate text-[16px] font-semibold text-zinc-900">{atual?.nome}</span>
        </span>
        <ChevronDown className={`size-4 shrink-0 text-zinc-400 transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {aberto && (
        <ul
          ref={lista}
          id={id}
          role="listbox"
          aria-label={rotulo}
          className={`desce absolute top-[calc(100%+0.375rem)] z-30 max-h-72 w-max min-w-full max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.35)] ${
            alinhar === "direita" ? "right-0" : "left-0"
          }`}
        >
          {opcoes.map((o) => {
            const marcado = o.id === atual?.id;
            return (
              <li key={o.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={marcado}
                  onClick={() => escolher(o.id)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] outline-none focus-visible:bg-superficie-forte ${
                    marcado ? "bg-superficie font-semibold" : "text-zinc-700 hover:bg-superficie"
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate">{o.nome}</span>
                  <Check className={`size-4 shrink-0 ${marcado ? "" : "invisible"}`} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
