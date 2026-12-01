"use server";

// As gravações dos pontos. Cada ação confere quem é, valida a entrada e só mexe
// em ponto do próprio usuário.
import { revalidatePath } from "next/cache";
import type { TransactionSql } from "postgres";
import { z } from "zod";
import { exigirUsuario } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import type { TarefaId } from "@/lib/entidades";
import { hoje } from "@/lib/formato";
import { certo, recusa, type Resultado } from "@/lib/resultado";

const SUMIU = "Ponto não encontrado.";
const uuid = z.uuid();

const Especies = z.array(z.string().trim().min(1).max(40)).min(1).max(20);

/** Liga as espécies ao ponto, criando as que a pessoa digitou. */
async function ligarEspecies(sql: TransactionSql, pontoId: string, usuarioId: string, especies: string[]) {
  for (const especie of new Set(especies)) {
    let [linha] = await sql`
      SELECT id FROM especies
      WHERE lower(nome) = lower(${especie}) AND (usuario_id IS NULL OR usuario_id = ${usuarioId})`;
    // Espécie digitada: entra como do usuário.
    linha ??= (await sql`INSERT INTO especies (nome, usuario_id) VALUES (${especie}, ${usuarioId}) RETURNING id`)[0];
    await sql`INSERT INTO ponto_especies (ponto_id, especie_id) VALUES (${pontoId}, ${linha.id}) ON CONFLICT DO NOTHING`;
  }
}

const NovoPonto = z.object({
  nome: z.string().trim().min(1).max(60),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  especies: Especies,
  produtos: z.array(z.string()).min(1).max(20),
});

export async function criarPonto(entrada: z.input<typeof NovoPonto>): Promise<Resultado<string>> {
  const usuario = await exigirUsuario();
  const lido = NovoPonto.safeParse(entrada);
  if (!lido.success) return recusa("Confira os dados do ponto.");
  const { nome, lat, lng, especies, produtos } = lido.data;

  const id = await db().begin(async (sql) => {
    const [ponto] = await sql`
      INSERT INTO pontos (usuario_id, nome, lat, lng, criado_em)
      VALUES (${usuario.id}, ${nome}, ${lat}, ${lng}, ${hoje()}) RETURNING id`;

    await ligarEspecies(sql, ponto.id, usuario.id, especies);

    // As escolhidas e os cuidados automáticos; id que não existe é ignorado.
    await sql`
      INSERT INTO tarefas (ponto_id, tipo_id)
      SELECT ${ponto.id}, id FROM tipos_extracao WHERE categoria = 'cuidado' OR id IN ${sql(produtos)}`;
    await sql`INSERT INTO registros (ponto_id, texto, data) VALUES (${ponto.id}, 'Ponto cadastrado', ${hoje()})`;
    return ponto.id as string;
  });

  revalidatePath("/", "layout");
  return certo(id);
}

/** Troca as espécies do ponto. O que se extrai lá não muda. */
export async function editarEspecies(pontoId: string, entrada: string[]): Promise<Resultado> {
  const usuario = await exigirUsuario();
  if (!uuid.safeParse(pontoId).success) return recusa(SUMIU);
  const lido = Especies.safeParse(entrada);
  if (!lido.success) return recusa("Escolha pelo menos uma espécie.");

  const achou = await db().begin(async (sql) => {
    const [ponto] = await sql`SELECT id FROM pontos WHERE id = ${pontoId} AND usuario_id = ${usuario.id} FOR UPDATE`;
    if (!ponto) return false;
    await sql`DELETE FROM ponto_especies WHERE ponto_id = ${pontoId}`;
    await ligarEspecies(sql, pontoId, usuario.id, lido.data);
    return true;
  });

  if (!achou) return recusa(SUMIU);
  revalidatePath("/", "layout");
  return certo(null);
}

/** Marca um CUIDADO como feito hoje. Extração se registra com a quantidade. */
export async function concluirTarefa(pontoId: string, tipoId: TarefaId): Promise<Resultado<number>> {
  const usuario = await exigirUsuario();
  if (!uuid.safeParse(pontoId).success) return recusa(SUMIU);

  const registroId = await db().begin(async (sql) => {
    const [tarefa] = await sql`
      SELECT t.ultima_data::text AS anterior, x.tarefa
      FROM tarefas t
      JOIN pontos p ON p.id = t.ponto_id AND p.usuario_id = ${usuario.id}
      JOIN tipos_extracao x ON x.id = t.tipo_id
      WHERE t.ponto_id = ${pontoId} AND t.tipo_id = ${String(tipoId)} AND x.categoria = 'cuidado'
      FOR UPDATE OF t`;
    if (!tarefa) return null;
    await sql`UPDATE tarefas SET ultima_data = ${hoje()} WHERE ponto_id = ${pontoId} AND tipo_id = ${tipoId}`;
    const [registro] = await sql`
      INSERT INTO registros (ponto_id, tipo_id, texto, data, data_anterior)
      VALUES (${pontoId}, ${tipoId}, ${tarefa.tarefa}, ${hoje()}, ${tarefa.anterior})
      RETURNING id::int AS id`;
    return registro.id as number;
  });

  if (registroId === null) return recusa(SUMIU);
  revalidatePath("/", "layout");
  return certo(registroId);
}

const Coleta = z.object({
  pontoId: z.uuid(),
  tipoId: z.string().max(20),
  quantidade: z.number().positive().max(1_000_000),
  data: z.iso.date(),
});

/** Registra quanto rendeu uma coleta. Devolve o registro, para o Desfazer. */
export async function registrarColeta(entrada: z.input<typeof Coleta>): Promise<Resultado<number>> {
  const usuario = await exigirUsuario();
  const lido = Coleta.safeParse(entrada);
  if (!lido.success) return recusa("Confira a quantidade e a data.");
  const { pontoId, tipoId, quantidade, data } = lido.data;
  if (data > hoje() || data < "2000-01-01") return recusa("A data não pode ser no futuro.");

  const registroId = await db().begin(async (sql) => {
    const [tarefa] = await sql`
      SELECT t.ultima_data::text AS anterior, x.tarefa
      FROM tarefas t
      JOIN pontos p ON p.id = t.ponto_id AND p.usuario_id = ${usuario.id}
      JOIN tipos_extracao x ON x.id = t.tipo_id
      WHERE t.ponto_id = ${pontoId} AND t.tipo_id = ${tipoId} AND x.categoria <> 'cuidado'
      FOR UPDATE OF t`;
    if (!tarefa) return null;
    // Coleta antiga lançada depois não volta a "última vez" para trás.
    await sql`UPDATE tarefas SET ultima_data = GREATEST(ultima_data, ${data}::date) WHERE ponto_id = ${pontoId} AND tipo_id = ${tipoId}`;
    const [registro] = await sql`
      INSERT INTO registros (ponto_id, tipo_id, texto, data, data_anterior, quantidade)
      VALUES (${pontoId}, ${tipoId}, ${tarefa.tarefa}, ${data}, ${tarefa.anterior}, ${quantidade})
      RETURNING id::int AS id`;
    return registro.id as number;
  });

  if (registroId === null) return recusa(SUMIU);
  revalidatePath("/", "layout");
  return certo(registroId);
}

export async function desfazerRegistro(registroId: number): Promise<Resultado> {
  const usuario = await exigirUsuario();
  if (!Number.isInteger(registroId)) return recusa("Registro não encontrado.");

  const desfeito = await db().begin(async (sql) => {
    const [r] = await sql`
      DELETE FROM registros r USING pontos p
      WHERE r.id = ${registroId} AND r.tipo_id IS NOT NULL AND p.id = r.ponto_id AND p.usuario_id = ${usuario.id}
      RETURNING r.ponto_id, r.tipo_id, r.data_anterior::text AS anterior`;
    if (!r) return false;
    await sql`UPDATE tarefas SET ultima_data = ${r.anterior} WHERE ponto_id = ${r.ponto_id} AND tipo_id = ${r.tipo_id}`;
    return true;
  });

  if (!desfeito) return recusa("Registro não encontrado.");
  revalidatePath("/", "layout");
  return certo(null);
}

export async function excluirPonto(pontoId: string): Promise<Resultado> {
  const usuario = await exigirUsuario();
  if (!uuid.safeParse(pontoId).success) return recusa(SUMIU);
  const linhas = await db()`DELETE FROM pontos WHERE id = ${pontoId} AND usuario_id = ${usuario.id} RETURNING id`;
  if (!linhas.length) return recusa(SUMIU);
  revalidatePath("/", "layout");
  return certo(null);
}
