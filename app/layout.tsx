import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { usuarioAtual } from "@/lib/auth/dal";
import { carregarTudo } from "@/lib/dados";
import { avisosDe, situacaoDoPonto } from "@/lib/manejo";
import Abelha from "./components/abelha";
import Sidebar from "./components/sidebar";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

// Roda antes do React: o pedido de instalação chega cedo e não se repete.
const PREPARAR_APP = `
addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.melipointInstalar = e; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});
`;

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Melipoint",
  description: "Monitoramento e registro para meliponicultores",
  applicationName: "Melipoint",
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" }, apple: "/icones/apple-180.png" },
  appleWebApp: { capable: true, title: "Melipoint", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const usuario = await usuarioAtual();
  // Como estão os pontos hoje, para a abelhinha.
  let resumo = null;
  let avisos = 0;
  if (usuario) {
    const { catalogo, pontos } = await carregarTudo(usuario.id);
    const situacoes = pontos.map((p) => situacaoDoPonto(catalogo, p));
    avisos = avisosDe(catalogo, pontos).length;
    resumo = {
      situacao: situacoes.includes("ruim") ? ("ruim" as const) : situacoes.includes("atencao") ? ("atencao" as const) : ("ok" as const),
      total: pontos.length,
      pendentes: situacoes.filter((s) => s !== "ok").length,
    };
  }
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="flex h-full font-sans" suppressHydrationWarning>
        <Script id="preparar-app" strategy="beforeInteractive">
          {PREPARAR_APP}
        </Script>
        {usuario && <Sidebar nome={usuario.nome} avisos={avisos} />}
        <main className="relative h-dvh min-w-0 flex-1">{children}</main>
        {resumo && <Abelha {...resumo} />}
      </body>
    </html>
  );
}
