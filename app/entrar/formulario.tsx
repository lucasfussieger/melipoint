"use client";

import { useActionState } from "react";
import { botao, campoTexto } from "../components/ui";
import { criarConta, entrar, type Estado } from "./acoes";

const VAZIO: Estado = { erro: "", nome: "", email: "" };

function Campos({ nova }: { nova: boolean }) {
  const [estado, enviar, enviando] = useActionState(nova ? criarConta : entrar, VAZIO);
  return (
    <form action={enviar} className="flex flex-col gap-2.5">
      {nova && <input name="nome" autoFocus defaultValue={estado.nome} placeholder="Seu nome" aria-label="Seu nome" autoComplete="name" required className={campoTexto} />}
      <input name="email" type="email" autoFocus={!nova} defaultValue={estado.email} placeholder="E-mail" aria-label="E-mail" autoComplete="email" required className={campoTexto} />
      <input
        name="senha"
        type="password"
        placeholder={nova ? "Senha (8 caracteres ou mais)" : "Senha"}
        aria-label="Senha"
        autoComplete={nova ? "new-password" : "current-password"}
        required
        className={campoTexto}
      />
      {estado.erro && <p role="alert" className="text-[13px] text-red-600">{estado.erro}</p>}
      <button type="submit" disabled={enviando} className={`${botao} mt-1 !bg-amber-400 !font-bold !text-zinc-950 hover:!bg-amber-300`}>
        {enviando ? "Aguarde…" : nova ? "Criar conta" : "Entrar"}
      </button>
    </form>
  );
}

export default function Formulario({ nova, aoTrocar }: { nova: boolean; aoTrocar: () => void }) {
  return (
    <>
      <Campos key={String(nova)} nova={nova} />
      <button type="button" onClick={aoTrocar} className="mt-3 h-10 w-full text-[14px] text-zinc-600 underline">
        {nova ? "Já tenho conta" : "Criar uma conta"}
      </button>
    </>
  );
}
