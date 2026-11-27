/** O retorno de toda server action: deu certo, ou a recusa em português. */
export type Resultado<T = null> = { ok: true; valor: T } | { ok: false; erro: string };

export const certo = <T>(valor: T): Resultado<T> => ({ ok: true, valor });
export const recusa = (erro: string): { ok: false; erro: string } => ({ ok: false, erro });
