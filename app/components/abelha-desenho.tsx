// A abelhinha do Melipoint, em um lugar só: o mascote do canto, a tela de entrada
// e (copiada à mão) o favicon em public/icon.svg.
import { useId } from "react";

/** Gordinha e simples: corpo, uma listra, duas asas e dois olhos lisos. */
export default function AbelhaDesenho({ className = "h-[62px] w-[66px]", contorno = false }: { className?: string; /** Para fundo amarelo. */ contorno?: boolean }) {
  // Cada desenho precisa do seu recorte: ids repetidos se atrapalham.
  const corpo = `abelha-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 72 68" className={`drop-shadow-[0_6px_8px_rgba(0,0,0,0.22)] ${className}`} aria-hidden="true">
      <g className="asa asa-esquerda">
        <ellipse cx="23" cy="17" rx="10" ry="15" fill="#dbeafe" transform="rotate(-35 23 17)" />
      </g>
      <g className="asa asa-direita">
        <ellipse cx="49" cy="17" rx="10" ry="15" fill="#dbeafe" transform="rotate(35 49 17)" />
      </g>
      <defs>
        <clipPath id={corpo}>
          <rect x="7" y="19" width="58" height="47" rx="23.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${corpo})`}>
        <rect x="7" y="19" width="58" height="47" fill="#fcc419" />
        <rect x="7" y="52" width="58" height="7" fill="#18181b" />
      </g>
      {contorno && <rect x="7" y="19" width="58" height="47" rx="23.5" fill="none" stroke="#18181b" strokeWidth="2.5" />}
      <rect className="pisca" x="24" y="30" width="7" height="14" rx="3.5" fill="#18181b" />
      <rect className="pisca" x="41" y="30" width="7" height="14" rx="3.5" fill="#18181b" />
    </svg>
  );
}
