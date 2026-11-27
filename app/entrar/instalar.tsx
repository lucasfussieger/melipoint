"use client";

// "Baixe o Melipoint". Onde o navegador deixa (Android, Chrome e Edge), abre a
// instalação na hora. No iPhone e iPad não existe esse pedido: mostra o passo a
// passo. O evento é guardado pelo script de app/layout.tsx, antes do React.
import { Check, Download, Share, SquarePlus } from "lucide-react";
import { useCallback, useState, useSyncExternalStore } from "react";
import Folha from "../components/folha";

interface PedidoDeInstalacao extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    melipointInstalar?: PedidoDeInstalacao | null;
  }
}

const jaAberto = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

// O iPad novo se apresenta como Mac, mas tem toque.
const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const semAssinatura = () => () => {};

const PASSOS = [
  { titulo: "Abra esta página no Safari", detalhe: "Se você veio de outro app, toque em abrir no Safari." },
  { titulo: "Toque em Compartilhar", detalhe: "O quadrado com a seta para cima, na barra do Safari.", Icone: Share },
  { titulo: "Escolha “Adicionar à Tela de Início”", detalhe: "Role a lista para baixo se ela não aparecer.", Icone: SquarePlus },
  { titulo: "Toque em “Adicionar”", detalhe: "No canto de cima, à direita." },
  { titulo: "Abra o Melipoint pela tela de início", detalhe: "Ele abre em tela cheia, como um app." },
];

function Checklist() {
  const [feitos, setFeitos] = useState<number[]>([]);
  return (
    <ol className="flex flex-col gap-2">
      {PASSOS.map(({ titulo, detalhe, Icone }, i) => {
        const feito = feitos.includes(i);
        return (
          <li key={titulo}>
            <button
              type="button"
              aria-pressed={feito}
              onClick={() => setFeitos(feito ? feitos.filter((f) => f !== i) : [...feitos, i])}
              className="flex w-full items-start gap-3 rounded-2xl bg-superficie p-3.5 text-left"
            >
              <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${feito ? "bg-emerald-500 text-white" : "bg-amber-300 text-zinc-950"}`}>
                {feito ? <Check className="size-4" aria-hidden="true" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[15px] font-semibold ${feito ? "text-zinc-400 line-through" : ""}`}>{titulo}</span>
                <span className="block text-[13px] text-zinc-500">{detalhe}</span>
              </span>
              {Icone && <Icone className="mt-1 size-5 shrink-0 text-zinc-700" aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function Instalar() {
  const instalado = useSyncExternalStore(semAssinatura, jaAberto, () => false);
  const [ajuda, setAjuda] = useState<"ios" | "outro" | null>(null);
  const [pronto, setPronto] = useState(false);
  const fechar = useCallback(() => setAjuda(null), []);

  // Dentro do app já instalado não há o que baixar.
  if (instalado) return null;

  async function baixar() {
    const pedido = window.melipointInstalar;
    if (!pedido) return setAjuda(ehIos() ? "ios" : "outro");
    // O pedido só vale uma vez.
    window.melipointInstalar = null;
    await pedido.prompt();
    if ((await pedido.userChoice).outcome === "accepted") setPronto(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={baixar}
        disabled={pronto}
        className="mt-3 flex h-14 w-full max-w-[19rem] items-center justify-center gap-2 rounded-2xl bg-white text-[16px] font-bold text-zinc-950 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)] outline-none transition hover:bg-amber-50 focus-visible:ring-4 focus-visible:ring-zinc-950/30 active:scale-[0.97]"
      >
        {pronto ? <Check className="size-5" aria-hidden="true" /> : <Download className="size-5" aria-hidden="true" />}
        {pronto ? "Melipoint instalado" : "Baixe o Melipoint"}
      </button>

      {ajuda && (
        <Folha centro titulo="Instalar o Melipoint" subtitulo={ajuda === "ios" ? "No iPhone e no iPad são poucos toques." : undefined} aoFechar={fechar}>
          <div className="text-left">
            {ajuda === "ios" ? (
              <Checklist />
            ) : (
              <p className="text-[14px] leading-relaxed text-zinc-600">
                Este navegador não abriu a instalação sozinho. No menu dele, procure <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>. Se o Melipoint já estiver
                instalado, abra pelo ícone da abelha. A instalação só funciona em endereço seguro (https) ou no próprio computador (localhost).
              </p>
            )}
          </div>
        </Folha>
      )}
    </>
  );
}
