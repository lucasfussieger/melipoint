"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { conferirSenha, gerarHash } from "@/lib/auth/senha";
import { assinar, COOKIE_SESSAO, DURACAO_DA_SESSAO } from "@/lib/auth/sessao";
import { db } from "@/lib/db";

export interface Estado {
  erro: string;
  nome: string;
  email: string;
}

const email = z.string().trim().toLowerCase().pipe(z.email().max(120));

async function abrirSessao(usuarioId: string) {
  // Secure só em https: no teste pelo celular na rede local o endereço é http.
  const https = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE_SESSAO, await assinar(usuarioId), {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: DURACAO_DA_SESSAO,
  });
}

export async function entrar(_anterior: Estado, form: FormData): Promise<Estado> {
  const digitado = String(form.get("email") ?? "");
  const lido = email.safeParse(digitado);
  const senha = String(form.get("senha") ?? "").slice(0, 200);
  const [usuario] = lido.success ? await db()`SELECT id, senha_hash FROM usuarios WHERE lower(email) = ${lido.data}` : [];
  if (!usuario || !(await conferirSenha(senha, usuario.senha_hash))) {
    return { erro: "E-mail ou senha incorretos.", nome: "", email: digitado };
  }
  await abrirSessao(usuario.id);
  redirect("/");
}

export async function criarConta(_anterior: Estado, form: FormData): Promise<Estado> {
  const nome = String(form.get("nome") ?? "").trim().slice(0, 80);
  const digitado = String(form.get("email") ?? "");
  const senha = String(form.get("senha") ?? "");
  const recusar = (erro: string) => ({ erro, nome, email: digitado });

  const lido = email.safeParse(digitado);
  if (!nome) return recusar("Informe o seu nome.");
  if (!lido.success) return recusar("E-mail inválido.");
  if (senha.length < 8 || senha.length > 200) return recusar("A senha precisa de pelo menos 8 caracteres.");

  const [usuario] = await db()`
    INSERT INTO usuarios (nome, email, senha_hash) VALUES (${nome}, ${lido.data}, ${await gerarHash(senha)})
    ON CONFLICT DO NOTHING RETURNING id`;
  if (!usuario) return recusar("Já existe uma conta com este e-mail.");
  await abrirSessao(usuario.id);
  redirect("/");
}

export async function sair() {
  (await cookies()).delete(COOKIE_SESSAO);
  redirect("/entrar");
}
