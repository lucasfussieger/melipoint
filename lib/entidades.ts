/** Os ids da tabela tipos_extracao. */
export type TarefaId = "revisao" | "alimentacao" | "mel" | "polen" | "propolis" | "geopropolis" | "cerume" | "divisao";

export interface Registro {
  id: number;
  data: string;
  texto: string;
  /** Só nas coletas: quanto rendeu, e de quê. */
  quantidade: number | null;
  tipoId: TarefaId | null;
}

export interface Ponto {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  especies: string[];
  /** As extrações escolhidas (sem os cuidados automáticos). */
  produtos: TarefaId[];
  /** A última vez (AAAA-MM-DD) que cada tarefa foi feita. */
  feitos: Partial<Record<TarefaId, string>>;
  historico: Registro[];
  criadoEm: string;
}
