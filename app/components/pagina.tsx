// A casca das telas de lista e texto: no celular, a gavetinha no topo.
import MenuTopo from "./menu-topo";
import { tituloDaPagina } from "./ui";

export default function Pagina({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-2xl px-4 pb-[calc(11rem+env(safe-area-inset-bottom))] pt-[calc(0.75rem+env(safe-area-inset-top))] sm:max-w-6xl sm:px-8 sm:pb-10 sm:pt-8">
        <div className="flex justify-center sm:hidden">
          <MenuTopo />
        </div>
        {/* No celular o botão do topo já diz o nome da tela. */}
        <h1 className={`${tituloDaPagina} sr-only sm:not-sr-only sm:mb-6 sm:text-[26px]`}>{titulo}</h1>
        <div className="mt-4 sm:mt-0">{children}</div>
      </div>
    </div>
  );
}
