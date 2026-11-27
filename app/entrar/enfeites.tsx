// O que enfeita a entrada: favos, abelhas voando e pinos de mapa. Só desenho.
import AbelhaDesenho from "../components/abelha-desenho";

/** Pino de mapa com um favo no meio. `claro` = amarelo, para fundo escuro. */
function Pino({ className, claro = false }: { className: string; claro?: boolean }) {
  const corpo = claro ? "#fcc419" : "#18181b";
  const favo = claro ? "#18181b" : "#fcc419";
  return (
    <svg viewBox="0 0 36 44" className={`absolute drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)] ${className}`}>
      <path d="M18 43C18 43 34 28 34 17a16 16 0 1 0-32 0c0 11 16 26 16 26z" fill={corpo} stroke="#fff" strokeWidth="2" />
      <path d="M18 9l7 4v8l-7 4-7-4v-8z" fill={favo} />
    </svg>
  );
}

/** Uma abelha parada num canto, flutuando no seu próprio tempo. */
function Voando({ className, tamanho, atraso, virada = false }: { className: string; tamanho: string; atraso: string; virada?: boolean }) {
  return (
    <div className={`absolute ${className}`}>
      <div className="flutua" style={{ animationDelay: atraso }}>
        <div className={virada ? "rotate-12" : "-rotate-12"}>
          <AbelhaDesenho className={tamanho} contorno />
        </div>
      </div>
    </div>
  );
}

export default function Enfeites() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Favos de fundo */}
      <svg className="absolute inset-0 h-full w-full text-zinc-950 opacity-[0.07]">
        <defs>
          <pattern id="favos" width="56" height="97" patternUnits="userSpaceOnUse">
            <path d="M28 0v16.2L0 32.3v32.4l28 16.1v16.2M28 16.2l28 16.1v32.4L28 80.8" fill="none" stroke="currentColor" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#favos)" />
      </svg>

      {/* Manchas de luz nos cantos */}
      <div className="absolute -left-24 -top-24 size-72 rounded-full bg-yellow-200/70 blur-3xl" />
      <div className="absolute -bottom-28 -right-20 size-80 rounded-full bg-amber-500/50 blur-3xl" />

      {/* O rastro do voo */}
      <svg viewBox="0 0 400 800" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M-10 150 C 90 60, 190 200, 300 110 S 420 150, 420 150" fill="none" stroke="#18181b" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        <path d="M-10 690 C 80 760, 200 620, 270 700 S 360 780, 420 660" fill="none" stroke="#18181b" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
      </svg>

      <Voando className="left-[6%] top-[5%]" tamanho="h-[76px] w-[80px]" atraso="0s" />
      <Voando className="right-[8%] top-[14%]" tamanho="h-[52px] w-[56px]" atraso="-0.8s" virada />
      <Voando className="bottom-[13%] left-[10%]" tamanho="h-[56px] w-[60px]" atraso="-1.5s" virada />
      <Voando className="bottom-[4%] right-[7%]" tamanho="h-[90px] w-[96px]" atraso="-0.4s" />
      <Voando className="left-[18%] top-[48%] hidden md:block" tamanho="h-[64px] w-[68px]" atraso="-1.1s" virada />
      <Voando className="right-[17%] top-[52%] hidden md:block" tamanho="h-[50px] w-[54px]" atraso="-1.9s" />

      <Pino className="right-[24%] top-[4%] h-11 w-9" />
      <Pino className="left-[22%] top-[17%] h-8 w-[26px]" />
      <Pino className="bottom-[7%] left-[36%] h-12 w-10" />
      <Pino className="bottom-[17%] right-[22%] h-9 w-[30px]" />
      <Pino className="left-[8%] top-[34%] hidden h-14 w-[46px] md:block" />
      <Pino className="right-[9%] top-[38%] hidden h-16 w-[52px] md:block" />
    </div>
  );
}
