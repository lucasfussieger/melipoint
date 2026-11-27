"use client";

// A gavetinha do celular: o botão do topo diz onde se está e abre para baixo.
import { ChevronDown, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sair } from "../entrar/acoes";
import { ITENS } from "./itens";

const LINHA = "flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px]";

export default function MenuTopo() {
  const caminho = usePathname();
  const [aberta, setAberta] = useState(false);
  const atual = ITENS.find((i) => i.href === caminho) ?? ITENS[0];

  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberta(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aberta]);

  return (
    <div className="pointer-events-auto relative flex h-12 items-center sm:hidden">
      <button
        type="button"
        onClick={() => setAberta(!aberta)}
        aria-expanded={aberta}
        className="relative z-40 flex h-10 items-center gap-1 rounded-full bg-white px-4 text-[15px] font-semibold tracking-[-0.02em] shadow-[0_4px_16px_-4px_rgba(0,0,0,0.3)]"
      >
        {atual.rotulo}
        <ChevronDown className={`size-4 text-zinc-400 transition-transform ${aberta ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {aberta && (
        <>
          <div className="fixed inset-0 z-30 bg-zinc-950/20" onClick={() => setAberta(false)} aria-hidden="true" />
          <nav
            aria-label="Módulos"
            className="desce absolute left-1/2 top-[3.25rem] z-40 w-60 -translate-x-1/2 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.35)]"
          >
            {ITENS.map(({ href, rotulo, Icone }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setAberta(false)}
                aria-current={caminho === href ? "page" : undefined}
                className={`${LINHA} ${caminho === href ? "bg-superficie font-semibold" : "text-zinc-700 active:bg-superficie"}`}
              >
                <Icone className="size-[18px] text-zinc-500" aria-hidden="true" />
                {rotulo}
              </Link>
            ))}
            <form action={sair} className="mt-1 border-t border-superficie-forte pt-1">
              <button type="submit" className={`${LINHA} text-zinc-500`}>
                <LogOut className="size-[18px]" aria-hidden="true" />
                Sair
              </button>
            </form>
          </nav>
        </>
      )}
    </div>
  );
}
