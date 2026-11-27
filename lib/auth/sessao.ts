// A sessão: um JWT assinado num cookie. Sem banco aqui, o proxy também lê.
import { jwtVerify, SignJWT } from "jose";

export const COOKIE_SESSAO = "melipoint_sessao";
export const DURACAO_DA_SESSAO = 60 * 60 * 24 * 30;

function chave() {
  const segredo = process.env.SESSAO_SEGREDO;
  if (!segredo || segredo.length < 32) throw new Error("SESSAO_SEGREDO ausente ou curto");
  return new TextEncoder().encode(segredo);
}

export const assinar = (usuarioId: string) =>
  new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(usuarioId).setIssuedAt().setExpirationTime(`${DURACAO_DA_SESSAO}s`).sign(chave());

export async function verificar(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, chave(), { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
