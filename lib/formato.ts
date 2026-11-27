const dois = (n: number) => String(n).padStart(2, "0");

export const paraData = (ano: number, mes: number, dia: number) => `${ano}-${dois(mes)}-${dois(dia)}`;

const FUSO = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

/** A data de hoje no horário de Brasília (o servidor roda em outro fuso), em AAAA-MM-DD. */
export const hoje = (): string => FUSO.format(new Date());

const emDias = (data: string) => {
  const [a, m, d] = data.split("-").map(Number);
  return Date.UTC(a, m - 1, d) / 86_400_000;
};

/** Dias inteiros de `de` até `ate` (negativo se `ate` vem antes). */
export const diasEntre = (de: string, ate: string) => emDias(ate) - emDias(de);

export const somarDias = (data: string, n: number) =>
  new Date((emDias(data) + n) * 86_400_000).toISOString().slice(0, 10);

export function dataCurta(data: string): string {
  const [a, m, d] = data.split("-");
  return `${d}/${m}/${a}`;
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const mesCurto = (mes: number) => MESES[mes - 1];

const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

/** "350 ml", "1,2 L", "80 g", "2 colônias". */
export function quantia(valor: number, unidade: "ml" | "g" | "colonias"): string {
  if (unidade === "colonias") return `${NUMERO.format(valor)} ${valor === 1 ? "colônia" : "colônias"}`;
  if (valor >= 1000) return `${NUMERO.format(valor / 1000)} ${unidade === "ml" ? "L" : "kg"}`;
  return `${NUMERO.format(valor)} ${unidade}`;
}

/** "2026-11" vira "nov/26". */
export const mesAno = (chave: string) => `${mesCurto(Number(chave.slice(5, 7)))}/${chave.slice(2, 4)}`;

export const plural = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`;

export function haQuanto(data: string, referencia = hoje()): string {
  const n = diasEntre(data, referencia);
  if (n <= 0) return "hoje";
  if (n === 1) return "ontem";
  return `há ${n} dias`;
}
