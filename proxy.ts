// A porta da rua, como no Chroma: fecha tudo por padrão.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, verificar } from "@/lib/auth/sessao";

const PUBLICAS = new Set(["/entrar", "/manifest.webmanifest", "/icon.svg", "/sw.js"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLICAS.has(pathname) || pathname.startsWith("/maplibre/") || pathname.startsWith("/icones/")) return NextResponse.next();
  if (await verificar(request.cookies.get(COOKIE_SESSAO)?.value)) return NextResponse.next();
  return NextResponse.redirect(new URL("/entrar", request.url));
}

export const config = { matcher: ["/((?!_next/static|_next/image|_next/webpack-hmr).*)"] };
