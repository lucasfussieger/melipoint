// A regra de prazo e de aviso do sistema. Pura: sem tela e sem banco.
import { tipoPara, type Catalogo, type Epoca, type Tipo } from "./catalogo";
import type { Ponto, TarefaId } from "./entidades";
import { dataCurta, diasEntre, hoje, mesCurto, paraData, plural, somarDias } from "./formato";

export type Situacao = "ok" | "atencao" | "ruim";

export interface Prazo {
  id: TarefaId;
  tipo: Tipo;
  situacao: Situacao;
  /** true = há algo para fazer agora (dentro da época e ainda não feito, ou vencendo). */
  pendente: boolean;
  /** false = fora da época do ano. */
  naEpoca: boolean;
  texto: string;
  /** Dias até o limite, para ordenar; negativo = atrasado. */
  restam: number;
}

export const descreverEpoca = (e: Epoca) => `${mesCurto(e.de)} a ${mesCurto(e.ate)}`;

/** A época que contém a data, ou a data em que a próxima começa. */
function janela(epoca: Epoca, referencia: string) {
  const [ano, mes] = referencia.split("-").map(Number);
  const viraOAno = epoca.de > epoca.ate;
  const dentro = viraOAno ? mes >= epoca.de || mes <= epoca.ate : mes >= epoca.de && mes <= epoca.ate;
  if (!dentro) return { dentro: false as const, proxima: mes < epoca.de ? ano : ano + 1 };
  const anoInicial = viraOAno && mes <= epoca.ate ? ano - 1 : ano;
  const anoFinal = viraOAno ? anoInicial + 1 : anoInicial;
  const primeiroDepois = epoca.ate === 12 ? paraData(anoFinal + 1, 1, 1) : paraData(anoFinal, epoca.ate + 1, 1);
  return { dentro: true as const, inicio: paraData(anoInicial, epoca.de, 1), fim: somarDias(primeiroDepois, -1) };
}

function prazoDe(tipo: Tipo, ponto: Ponto, referencia: string): Prazo {
  const feito = ponto.feitos[tipo.id];
  const periodo = tipo.epoca ? janela(tipo.epoca, referencia) : null;
  const base = { id: tipo.id, tipo };

  if (periodo && !periodo.dentro) {
    return { ...base, situacao: "ok", pendente: false, naEpoca: false, restam: 999, texto: `Volta em ${mesCurto(tipo.epoca!.de)}/${periodo.proxima}` };
  }

  if (tipo.intervaloDias) {
    let desde = feito ?? ponto.criadoEm;
    if (periodo && desde < periodo.inicio) desde = periodo.inicio;
    const restam = tipo.intervaloDias - diasEntre(desde, referencia);
    if (restam < 0) {
      return { ...base, situacao: "ruim", pendente: true, naEpoca: true, restam, texto: `Atrasado ${plural(-restam, "dia", "dias")}` };
    }
    const texto = restam === 0 ? "Vence hoje" : `${restam === 1 ? "Falta" : "Faltam"} ${plural(restam, "dia", "dias")}`;
    const perto = restam <= 3;
    return { ...base, situacao: perto ? "atencao" : "ok", pendente: perto, naEpoca: true, restam, texto };
  }

  // Uma vez por época.
  const { inicio, fim } = periodo!;
  if (feito && feito >= inicio) {
    return { ...base, situacao: "ok", pendente: false, naEpoca: true, restam: 999, texto: "Feito nesta época" };
  }
  const restam = diasEntre(referencia, fim);
  const situacao: Situacao = restam <= 7 ? "ruim" : restam <= 30 ? "atencao" : "ok";
  const texto =
    situacao === "ok"
      ? `Na época, até ${dataCurta(fim)}`
      : restam === 0
        ? "A época termina hoje"
        : `A época termina em ${plural(restam, "dia", "dias")}`;
  return { ...base, situacao, pendente: true, naEpoca: true, restam, texto };
}

/** As tarefas de um ponto: revisão e alimentação são automáticas. */
export function prazosDe(catalogo: Catalogo, ponto: Ponto, referencia = hoje()): Prazo[] {
  const ids: TarefaId[] = ["revisao", "alimentacao", ...ponto.produtos];
  const peso = { ruim: 0, atencao: 1, ok: 2 };
  return ids
    .flatMap((id) => {
      const tipo = tipoPara(catalogo, id, ponto.especies);
      return tipo ? [prazoDe(tipo, ponto, referencia)] : [];
    })
    .sort(
      (a, b) =>
        peso[a.situacao] - peso[b.situacao] ||
        Number(b.pendente) - Number(a.pendente) ||
        Number(b.naEpoca) - Number(a.naEpoca) ||
        a.restam - b.restam,
    );
}

export interface Aviso {
  id: string;
  pontoId: string;
  pontoNome: string;
  situacao: Exclude<Situacao, "ok">;
  titulo: string;
  detalhe: string;
  ordem: number;
}

export function avisosDe(catalogo: Catalogo, pontos: Ponto[], referencia = hoje()): Aviso[] {
  const avisos: Aviso[] = [];
  for (const ponto of pontos) {
    const comum = { pontoId: ponto.id, pontoNome: ponto.nome };
    for (const prazo of prazosDe(catalogo, ponto, referencia)) {
      if (prazo.situacao === "ok") continue;
      avisos.push({
        ...comum,
        id: `${ponto.id}:${prazo.id}`,
        situacao: prazo.situacao,
        titulo: prazo.tipo.tarefa,
        detalhe: prazo.texto,
        ordem: prazo.restam,
      });
    }
  }
  // Primeiro o urgente; dentro de cada grupo, o mais atrasado.
  return avisos.sort((a, b) => Number(a.situacao !== "ruim") - Number(b.situacao !== "ruim") || a.ordem - b.ordem);
}

export function situacaoDoPonto(catalogo: Catalogo, ponto: Ponto, referencia = hoje()): Situacao {
  const avisos = avisosDe(catalogo, [ponto], referencia);
  if (avisos.some((a) => a.situacao === "ruim")) return "ruim";
  return avisos.length ? "atencao" : "ok";
}

/**
 * O nível do ponto, de 0 a 10: quanto das tarefas DA ÉPOCA está em dia.
 * Atrasada não conta; a de época que está para fechar sem ser feita (7 dias ou
 * menos) conta metade; o resto conta inteiro.
 */
export function nivelDoPonto(catalogo: Catalogo, ponto: Ponto, referencia = hoje()): number {
  const daEpoca = prazosDe(catalogo, ponto, referencia).filter((p) => p.naEpoca);
  if (!daEpoca.length) return 10;
  const soma = daEpoca.reduce((total, p) => total + (p.situacao !== "ruim" ? 1 : p.restam < 0 ? 0 : 0.5), 0);
  // Para baixo: só chega a 10 quem não deve nada.
  return Math.floor((soma / daEpoca.length) * 10);
}

/** A última vez que se extraiu algo (revisão, alimentação e divisão não são coleta). */
export function ultimaColetaDe(ponto: Ponto): string | null {
  const naoSaoColeta: TarefaId[] = ["revisao", "alimentacao", "divisao"];
  return (
    (Object.entries(ponto.feitos) as [TarefaId, string][])
      .filter(([id]) => !naoSaoColeta.includes(id))
      .map(([, data]) => data)
      .sort()
      .at(-1) ?? null
  );
}
