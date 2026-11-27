// As leituras. Tudo é filtrado pelo usuário: ninguém recebe o ponto de outro.
import "server-only";
import { cache } from "react";
import type { Catalogo, Especie, Tipo } from "./catalogo";
import { db } from "./db";
import type { Ponto, TarefaId } from "./entidades";
import { avisosDe } from "./manejo";

export const carregarCatalogo = cache(async (usuarioId: string): Promise<Catalogo> => {
  const sql = db();
  const [tipos, especies] = await Promise.all([
    sql`SELECT * FROM tipos_extracao ORDER BY ordem`,
    sql`
      SELECT e.id, e.nome, e.cientifico, e.tribo, e.producao_mel, e.nota,
             COALESCE(array_agg(x.tipo_id) FILTER (WHERE x.tipo_id IS NOT NULL), '{}') AS produtos
      FROM especies e LEFT JOIN especie_extracao x ON x.especie_id = e.id
      WHERE e.usuario_id IS NULL OR e.usuario_id = ${usuarioId}
      GROUP BY e.id ORDER BY e.id`,
  ]);
  return {
    tipos: tipos.map(
      (t): Tipo => ({
        id: t.id,
        nome: t.nome,
        tarefa: t.tarefa,
        como: t.como,
        categoria: t.categoria,
        intervaloDias: t.intervalo_dias,
        epoca: t.mes_de ? { de: t.mes_de, ate: t.mes_ate } : null,
        mesAteTrigonini: t.mes_ate_trigonini,
        estimativa: t.estimativa,
        unidade: t.unidade,
      }),
    ),
    especies: especies.map(
      (e): Especie => ({
        id: e.id,
        nome: e.nome,
        cientifico: e.cientifico,
        tribo: e.tribo,
        producaoMel: e.producao_mel,
        nota: e.nota,
        produtos: e.produtos,
      }),
    ),
  };
});

export async function carregarPontos(usuarioId: string): Promise<Ponto[]> {
  const sql = db();
  const doUsuario = sql`SELECT id FROM pontos WHERE usuario_id = ${usuarioId}`;
  const [pontos, especies, tarefas, registros] = await Promise.all([
    sql`SELECT id, nome, lat, lng, criado_em::text AS criado_em
        FROM pontos WHERE usuario_id = ${usuarioId} ORDER BY criado_em, nome`,
    sql`SELECT pe.ponto_id, e.nome FROM ponto_especies pe JOIN especies e ON e.id = pe.especie_id
        WHERE pe.ponto_id IN (${doUsuario}) ORDER BY e.id`,
    sql`SELECT t.ponto_id, t.tipo_id, t.ultima_data::text AS ultima, x.categoria
        FROM tarefas t JOIN tipos_extracao x ON x.id = t.tipo_id
        WHERE t.ponto_id IN (${doUsuario}) ORDER BY x.ordem`,
    sql`SELECT id::int AS id, ponto_id, tipo_id, texto, data::text AS data, quantidade::float AS quantidade FROM (
          SELECT *, row_number() OVER (PARTITION BY ponto_id ORDER BY data DESC, id DESC) AS n
          FROM registros WHERE ponto_id IN (${doUsuario})
        ) r WHERE n <= 8 ORDER BY data DESC, id DESC`,
  ]);

  return pontos.map((p): Ponto => {
    const daqui = tarefas.filter((t) => t.ponto_id === p.id);
    return {
      id: p.id,
      nome: p.nome,
      lat: p.lat,
      lng: p.lng,
      criadoEm: p.criado_em,
      especies: especies.filter((e) => e.ponto_id === p.id).map((e) => e.nome),
      produtos: daqui.filter((t) => t.categoria !== "cuidado").map((t) => t.tipo_id as TarefaId),
      feitos: Object.fromEntries(daqui.filter((t) => t.ultima).map((t) => [t.tipo_id, t.ultima])),
      historico: registros.filter((r) => r.ponto_id === p.id).map((r) => ({ id: r.id, data: r.data, texto: r.texto, quantidade: r.quantidade, tipoId: r.tipo_id })),
    };
  });
}

export interface Rendimento {
  /** AAAA-MM */
  mes: string;
  tipoId: TarefaId;
  pontoId: string;
  pontoNome: string;
  total: number;
}

/** O que foi coletado, somado por mês, tipo e ponto. */
export async function carregarRendimentos(usuarioId: string): Promise<Rendimento[]> {
  return db()<Rendimento[]>`
    SELECT to_char(r.data, 'YYYY-MM') AS mes, r.tipo_id AS "tipoId", p.id AS "pontoId", p.nome AS "pontoNome", sum(r.quantidade)::float AS total
    FROM registros r JOIN pontos p ON p.id = r.ponto_id
    WHERE p.usuario_id = ${usuarioId} AND r.quantidade IS NOT NULL
    GROUP BY 1, 2, p.id, p.nome ORDER BY 1`;
}

/** Só o nome de cada ponto, para os seletores. */
export async function carregarNomesDosPontos(usuarioId: string): Promise<{ id: string; nome: string }[]> {
  return db()<{ id: string; nome: string }[]>`SELECT id, nome FROM pontos WHERE usuario_id = ${usuarioId} ORDER BY nome`;
}

/** Deixa a tabela de avisos igual à situação de agora: abre, atualiza e resolve. */
async function sincronizarAvisos(catalogo: Catalogo, pontos: Ponto[]) {
  if (!pontos.length) return;
  const avisos = avisosDe(catalogo, pontos);
  await db().begin(async (sql) => {
    for (const a of avisos) {
      const chave = a.id.slice(a.pontoId.length + 1);
      await sql`
        INSERT INTO avisos (ponto_id, chave, situacao, titulo, detalhe)
        VALUES (${a.pontoId}, ${chave}, ${a.situacao}, ${a.titulo}, ${a.detalhe})
        ON CONFLICT (ponto_id, chave) WHERE resolvido_em IS NULL
        DO UPDATE SET situacao = EXCLUDED.situacao, titulo = EXCLUDED.titulo, detalhe = EXCLUDED.detalhe`;
    }
    const abertos = avisos.map((a) => a.id);
    await sql`
      UPDATE avisos SET resolvido_em = now()
      WHERE resolvido_em IS NULL
        AND ponto_id IN ${sql(pontos.map((p) => p.id))}
        ${abertos.length ? sql`AND (ponto_id::text || ':' || chave) NOT IN ${sql(abertos)}` : sql``}`;
  });
}

export const carregarTudo = cache(async (usuarioId: string) => {
  const [catalogo, pontos] = await Promise.all([carregarCatalogo(usuarioId), carregarPontos(usuarioId)]);
  await sincronizarAvisos(catalogo, pontos);
  return { catalogo, pontos };
});
