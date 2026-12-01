// O kit visual, vindo do Chroma, com os controles na altura do DEDO (48 px) em
// vez dos 36 px do computador. Campo de 16 px para o iPhone não dar zoom.
const FOCO = "outline-none focus-visible:ring-4 focus-visible:ring-zinc-900/10";
const BASE_BOTAO = `inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${FOCO}`;

export const botao = `${BASE_BOTAO} h-12 px-4 text-[15px] bg-zinc-900 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.25)] hover:bg-zinc-800`;
export const botaoSecundario = `${BASE_BOTAO} h-12 px-4 text-[15px] bg-controle text-zinc-700 hover:bg-controle-forte hover:text-zinc-950`;
export const botaoPequeno = `${BASE_BOTAO} h-9 rounded-lg px-3 text-[13px] bg-controle text-zinc-800 hover:bg-controle-forte`;
export const botaoPerigo = `${BASE_BOTAO} h-12 px-4 text-[15px] text-red-600 hover:bg-red-50`;

/** O botão redondo que flutua sobre o mapa. */
export const botaoFlutuante = `${BASE_BOTAO} relative size-12 rounded-full bg-white text-zinc-900 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.3)]`;

export const campoTexto = `h-12 w-full rounded-xl bg-controle px-3.5 text-[16px] text-zinc-900 placeholder:text-zinc-400 hover:bg-controle-forte outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15`;

export const cartao = "rounded-2xl bg-superficie";
/** Linha que se marca e desmarca, nas listas de escolha. */
export const opcao = (ativa: boolean) =>
  `flex w-full items-center gap-3 rounded-2xl p-3.5 text-left transition-colors ${ativa ? "bg-zinc-900 text-white" : "bg-superficie active:bg-superficie-forte"}`;
export const rotuloSecao = "text-[12px] font-semibold uppercase tracking-wide text-zinc-500";
export const tituloDaPagina = "text-[20px] font-semibold tracking-[-0.02em] text-zinc-950";
export const textoAjuda = "text-[13px] leading-relaxed text-zinc-500";

/** A barra do nível (0 a 10). */
export const COR_DO_NIVEL = (nivel: number) => (nivel >= 8 ? "bg-emerald-500" : nivel >= 5 ? "bg-amber-500" : "bg-red-500");

/** Estado em cor: a única cor da tela é a que diz alguma coisa. */
export const COR_DA_SITUACAO = {
  ok: { selo: "bg-emerald-100 text-emerald-800", ponto: "bg-emerald-500", hex: "#10b981", nome: "Em dia" },
  atencao: { selo: "bg-amber-100 text-amber-800", ponto: "bg-amber-500", hex: "#f59e0b", nome: "Atenção" },
  ruim: { selo: "bg-red-100 text-red-700", ponto: "bg-red-500", hex: "#ef4444", nome: "Urgente" },
} as const;
