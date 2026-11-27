// A única conexão com o banco. `sql` é tagged-template com parâmetros
// escapados: nunca interpole string na consulta.
import "server-only";
import postgres from "postgres";

const global_ = globalThis as unknown as { melipointSql?: postgres.Sql };

/** Nasce na primeira consulta (o build não precisa do banco) e é uma só no dev. */
export function db(): postgres.Sql {
  if (!global_.melipointSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL não definida no ambiente");
    // TLS obrigatório, salvo quando a URL o desliga (o Postgres local).
    global_.melipointSql = postgres(url, { ssl: url.includes("sslmode=disable") ? false : "require" });
  }
  return global_.melipointSql;
}
