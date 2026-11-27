// Hash de senha com scrypt (como no Chroma). Formato: scrypt$N$r$p$sal$hash.
// scripts/semear.mjs gera no mesmo formato.
import "server-only";
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const N = 32768;
const R = 8;
const P = 1;

const derivar = (senha: string, sal: Buffer, opcoes: ScryptOptions) =>
  new Promise<Buffer>((ok, falha) =>
    scrypt(senha, sal, 32, { ...opcoes, maxmem: 96 * 1024 * 1024 }, (erro, chave) => (erro ? falha(erro) : ok(chave))),
  );

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const hash = await derivar(senha, sal, { N, r: R, p: P });
  return ["scrypt", N, R, P, sal.toString("base64"), hash.toString("base64")].join("$");
}

export async function conferirSenha(senha: string, guardado: string): Promise<boolean> {
  const [metodo, n, r, p, sal, hash] = guardado.split("$");
  if (metodo !== "scrypt") return false;
  const esperado = Buffer.from(hash, "base64");
  const obtido = await derivar(senha, Buffer.from(sal, "base64"), { N: Number(n), r: Number(r), p: Number(p) });
  return obtido.length === esperado.length && timingSafeEqual(obtido, esperado);
}
