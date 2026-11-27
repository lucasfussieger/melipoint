"use client";

// A chamada da entrada e o pop-up de login e cadastro.
import { useCallback, useState } from "react";
import AbelhaDesenho from "../components/abelha-desenho";
import Folha from "../components/folha";
import Formulario from "./formulario";
import Instalar from "./instalar";

export default function Chamada() {
  /** null = pop-up fechado. */
  const [aberto, setAberto] = useState<"entrar" | "criar" | null>(null);
  const [nova, setNova] = useState(false);
  const fechar = useCallback(() => setAberto(null), []);

  function abrir(modo: "entrar" | "criar") {
    setNova(modo === "criar");
    setAberto(modo);
  }

  return (
    <>
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <span className="flex items-center gap-2 rounded-full bg-zinc-950 py-1.5 pl-2 pr-4 text-[15px] font-bold tracking-[-0.02em] text-amber-300">
          <AbelhaDesenho className="h-7 w-[30px]" />
          Melipoint
        </span>

        <h1 className="mt-6 text-balance text-[40px] font-black leading-[1.04] tracking-[-0.04em] text-zinc-950 sm:text-[54px]">
          Venha fazer parte do nosso{" "}
          <span className="inline-block -rotate-2 rounded-2xl bg-zinc-950 px-3 pb-1 text-amber-300">enxame</span>
        </h1>
        <p className="mt-4 max-w-[19rem] text-pretty text-[16px] font-medium leading-relaxed text-zinc-900">
          Deixe seus meliponários em dia com o <strong className="font-extrabold">Melipoint</strong>.
        </p>

        <button
          type="button"
          onClick={() => abrir("entrar")}
          className="mt-8 h-14 w-full max-w-[19rem] rounded-2xl bg-zinc-950 text-[17px] font-bold text-amber-300 shadow-[0_16px_32px_-12px_rgba(0,0,0,0.55)] outline-none transition active:scale-[0.97] hover:bg-zinc-800 focus-visible:ring-4 focus-visible:ring-white"
        >
          Entrar no enxame
        </button>
        <Instalar />
        <button type="button" onClick={() => abrir("criar")} className="mt-2 h-11 rounded-xl px-4 text-[15px] font-semibold text-zinc-950 underline underline-offset-4">
          Criar uma conta
        </button>
      </div>

      {aberto && (
        <Folha centro titulo={nova ? "Criar sua conta" : "Entrar"} subtitulo={nova ? "É rapidinho." : "Bom ver você de volta."} aoFechar={fechar}>
          <Formulario nova={nova} aoTrocar={() => setNova(!nova)} />
        </Folha>
      )}
    </>
  );
}
