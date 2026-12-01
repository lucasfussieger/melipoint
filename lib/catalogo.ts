// O catálogo (espécies e tipos) vem do banco; aqui ficam o formato dele e as
// regras puras. Os dados iniciais estão em schema.sql.
import type { TarefaId } from "./entidades";

export type Unidade = "ml" | "g" | "colonias";

/** Meses de 1 a 12. `de` maior que `ate` atravessa o fim do ano (out a fev). */
export interface Epoca {
  de: number;
  ate: number;
}

export interface Tipo {
  id: TarefaId;
  nome: string;
  /** O verbo: "Coletar mel". */
  tarefa: string;
  como: string;
  categoria: "extracao" | "multiplicacao" | "cuidado";
  /** Repete a cada N dias. Sem isto, é feita uma vez por época. */
  intervaloDias: number | null;
  /** Sem isto, vale o ano todo. */
  epoca: Epoca | null;
  mesAteTrigonini: number | null;
  estimativa: boolean;
  /** A unidade do rendimento; nulo nos cuidados. */
  unidade: Unidade | null;
}

export interface Especie {
  id: number;
  nome: string;
  cientifico: string | null;
  tribo: "meliponini" | "trigonini";
  producaoMel: string | null;
  nota: string | null;
  produtos: TarefaId[];
}

export interface Catalogo {
  /** Na ordem de exibição. */
  tipos: Tipo[];
  especies: Especie[];
}

/** O que se escolhe no cadastro: os cuidados são automáticos. */
export const tiposEscolhiveis = (catalogo: Catalogo) => catalogo.tipos.filter((t) => t.categoria !== "cuidado");

/**
 * As marcadas mais a digitada, sem repetir. Maiúscula não diferencia: "jataí"
 * digitado é a Jataí do catálogo.
 */
export function juntarEspecies(catalogo: Catalogo, especies: string[], outra: string): string[] {
  const digitada = outra.trim();
  if (!digitada) return especies;
  const igual = (nome: string) => nome.toLowerCase() === digitada.toLowerCase();
  const nome = catalogo.especies.find((e) => igual(e.nome))?.nome ?? especies.find(igual) ?? digitada;
  return especies.includes(nome) ? especies : [...especies, nome];
}

/** O que vem marcado para as espécies escolhidas. Multiplicação é sempre escolha da pessoa. */
export function produtosSugeridos(catalogo: Catalogo, especies: string[]): TarefaId[] {
  const sugeridos = new Set(especies.flatMap((nome) => catalogo.especies.find((e) => e.nome === nome)?.produtos ?? ["mel"]));
  return tiposEscolhiveis(catalogo)
    .map((t) => t.id)
    .filter((id) => sugeridos.has(id));
}

/** O tipo já ajustado às espécies do ponto: com trigonini, a janela é mais curta. */
export function tipoPara(catalogo: Catalogo, id: TarefaId, especies: string[]): Tipo | undefined {
  const tipo = catalogo.tipos.find((t) => t.id === id);
  if (!tipo?.epoca || !tipo.mesAteTrigonini) return tipo;
  const temTrigonini = especies.some((nome) => catalogo.especies.find((e) => e.nome === nome)?.tribo === "trigonini");
  return temTrigonini ? { ...tipo, epoca: { de: tipo.epoca.de, ate: tipo.mesAteTrigonini } } : tipo;
}
