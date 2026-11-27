// Quem é o usuário do request. Toda tela e toda ação passa por aqui.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "../db";
import { COOKIE_SESSAO, verificar } from "./sessao";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
}

export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  const id = await verificar((await cookies()).get(COOKIE_SESSAO)?.value);
  if (!id) return null;
  const [usuario] = await db()<Usuario[]>`SELECT id, nome, email FROM usuarios WHERE id = ${id}`;
  return usuario ?? null;
});

export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar");
  return usuario;
}
