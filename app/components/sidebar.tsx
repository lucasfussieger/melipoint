"use client";

// A barra lateral do computador, com o desenho do Chroma: painel solto em cinza
// claro, item ativo em pílula branca. No celular quem navega é ./menu-topo.tsx.
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sair } from "../entrar/acoes";
import AbelhaDesenho from "./abelha-desenho";
import { ITENS } from "./itens";

export default function Sidebar({ nome, avisos }: { nome: string; avisos: number }) {
  const caminho = usePathname();

  return (
    <aside className="m-1 hidden w-[232px] shrink-0 flex-col rounded-lg bg-superficie p-2 sm:flex">
      <Link href="/" className="mb-4 flex h-11 items-center gap-2 rounded-lg pl-1.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-zinc-950">
          <AbelhaDesenho className="h-6 w-[26px]" />
        </span>
        <span className="text-[17px] font-bold tracking-[-0.02em] text-zinc-950">Melipoint</span>
      </Link>
      <nav className="flex flex-col gap-0.5" aria-label="Módulos">
        {ITENS.map(({ href, rotulo, Icone }) => {
          const ativo = caminho === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={ativo ? "page" : undefined}
              className={`flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-[14.5px] transition-colors ${
                ativo ? "bg-white font-semibold text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-zinc-600 hover:bg-controle hover:text-zinc-950"
              }`}
            >
              <Icone className={`size-[18px] ${ativo ? "text-amber-600" : "text-zinc-500"}`} aria-hidden="true" />
              <span className="flex-1">{rotulo}</span>
              {href === "/tarefas" && avisos > 0 && (
                <span className="rounded-full bg-amber-300 px-2 text-[11.5px] font-bold text-zinc-950" title={`${avisos} pedindo atenção`}>
                  {avisos}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <form action={sair} className="mt-auto flex items-center gap-2 rounded-lg bg-white p-1.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[13px] font-bold text-zinc-950" aria-hidden="true">
          {nome.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-zinc-950">{nome}</span>
        <button type="submit" aria-label="Sair" title="Sair" className="flex size-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-controle hover:text-zinc-950">
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
