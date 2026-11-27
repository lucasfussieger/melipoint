// Aplica o schema.sql no banco do .env.  node --env-file=.env scripts/banco.mjs
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL, {
  ssl: process.env.DATABASE_URL.includes("sslmode=disable") ? false : "require",
  onnotice: () => {},
});
try {
  await sql.unsafe(await readFile(new URL("../schema.sql", import.meta.url), "utf8"));
  const [c] = await sql`SELECT (SELECT count(*) FROM especies) AS especies, (SELECT count(*) FROM tipos_extracao) AS tipos`;
  console.log(`Banco pronto: ${c.especies} espécies, ${c.tipos} tipos.`);
} finally {
  await sql.end();
}
