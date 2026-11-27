import type { Viewport } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth/dal";
import Chamada from "./chamada";
import Enfeites from "./enfeites";

// A barra do navegador no mesmo amarelo da tela.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fcc419" };

export default async function Entrar() {
  if (await usuarioAtual()) redirect("/");
  return (
    <div className="relative h-full overflow-hidden bg-[#fcc419]">
      <Enfeites />
      <div className="relative flex h-full items-center justify-center overflow-y-auto px-6 py-10">
        <Chamada />
      </div>
    </div>
  );
}
