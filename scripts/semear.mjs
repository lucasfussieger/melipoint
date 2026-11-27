// Cria o usuário de teste do DEV com pontos de exemplo.
//   node --env-file=.env scripts/semear.mjs
// Rodar de novo RECRIA os pontos desse usuário (os dos outros não são tocados).
// Só para o banco local: a senha é fraca de propósito.
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "postgres";

const EMAIL = "lucasfussieger09@gmail.com";
const SENHA = "123456";
const NOME = "Lucas";

if (!/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "")) {
  throw new Error("scripts/semear.mjs só roda em banco local.");
}

// O mesmo formato de lib/auth/senha.ts.
function gerarHash(senha) {
  const sal = randomBytes(16);
  const hash = scryptSync(senha, sal, 32, { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 });
  return ["scrypt", 32768, 8, 1, sal.toString("base64"), hash.toString("base64")].join("$");
}

const agora = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const atras = (dias) => new Date(Date.parse(`${agora}T00:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);

// ultimas: dias atrás da última vez (ausente = nunca feito).
const PONTOS = [
  { nome: "Meliponário do Sítio", lat: -27.1745, lng: -48.5905, especies: ["Mandaçaia"], produtos: ["mel", "propolis"], ultimas: { revisao: 21, mel: 40, propolis: 12 } },
  { nome: "Pomar da encosta", lat: -27.1532, lng: -48.5748, especies: ["Tubuna"], produtos: ["mel", "polen", "propolis"], ultimas: { revisao: 13, mel: 25, polen: 25, propolis: 28 } },
  { nome: "Mata do riacho", lat: -27.1625, lng: -48.512, especies: ["Bugia", "Guaraipo"], produtos: ["mel", "geopropolis"], ultimas: { revisao: 2, mel: 30 } },
  { nome: "Quintal de casa", lat: -27.1585, lng: -48.5565, especies: ["Jataí"], produtos: ["mel", "propolis"], ultimas: { revisao: 3, mel: 12, propolis: 5 } },
  { nome: "Horta comunitária", lat: -27.1392, lng: -48.52, especies: ["Jataí", "Mirim"], produtos: ["mel", "propolis", "cerume"], ultimas: { revisao: 6, mel: 18, propolis: 41 } },
];

// Coletas dos últimos meses, para os relatórios: [dias atrás, quantidade].
const COLETAS = {
  "Meliponário do Sítio": { mel: [[330, 620], [300, 800], [268, 540], [40, 710]], propolis: [[200, 35], [150, 28], [90, 42], [45, 31], [12, 38]] },
  "Pomar da encosta": { mel: [[345, 1100], [290, 1450], [255, 900], [25, 1250]], polen: [[310, 90], [260, 120], [25, 105]], propolis: [[180, 55], [120, 48], [60, 62], [28, 57]] },
  "Mata do riacho": { mel: [[320, 1800], [280, 2100], [30, 1650]], geopropolis: [[95, 120]] },
  "Quintal de casa": { mel: [[315, 220], [270, 260], [12, 240]], propolis: [[100, 12], [5, 15]] },
  "Horta comunitária": { mel: [[305, 190], [18, 210]], propolis: [[130, 18], [70, 22], [41, 16]], cerume: [[90, 40]] },
};

const sql = postgres(process.env.DATABASE_URL, { ssl: false });
try {
  await sql.begin(async (sql) => {
    let [usuario] = await sql`SELECT id FROM usuarios WHERE lower(email) = ${EMAIL}`;
    usuario ??= (await sql`INSERT INTO usuarios (nome, email, senha_hash) VALUES (${NOME}, ${EMAIL}, ${gerarHash(SENHA)}) RETURNING id`)[0];
    await sql`UPDATE usuarios SET senha_hash = ${gerarHash(SENHA)} WHERE id = ${usuario.id}`;
    await sql`DELETE FROM pontos WHERE usuario_id = ${usuario.id}`;

    const tipos = new Map((await sql`SELECT id, tarefa, categoria FROM tipos_extracao`).map((t) => [t.id, t]));
    const cuidados = [...tipos.values()].filter((t) => t.categoria === "cuidado").map((t) => t.id);

    for (const p of PONTOS) {
      const [ponto] = await sql`
        INSERT INTO pontos (usuario_id, nome, lat, lng, criado_em)
        VALUES (${usuario.id}, ${p.nome}, ${p.lat}, ${p.lng}, ${atras(200)}) RETURNING id`;
      await sql`INSERT INTO ponto_especies (ponto_id, especie_id)
                SELECT ${ponto.id}, id FROM especies WHERE usuario_id IS NULL AND nome IN ${sql(p.especies)}`;
      for (const tipo of [...cuidados, ...p.produtos]) {
        const dias = p.ultimas[tipo];
        await sql`INSERT INTO tarefas (ponto_id, tipo_id, ultima_data) VALUES (${ponto.id}, ${tipo}, ${dias === undefined ? null : atras(dias)})`;
      }
      await sql`INSERT INTO registros (ponto_id, texto, data) VALUES (${ponto.id}, 'Ponto cadastrado', ${atras(200)})`;
      for (const [tipo, lista] of Object.entries(COLETAS[p.nome])) {
        for (const [dias, quantidade] of lista) {
          await sql`INSERT INTO registros (ponto_id, tipo_id, texto, data, quantidade)
                    VALUES (${ponto.id}, ${tipo}, ${tipos.get(tipo).tarefa}, ${atras(dias)}, ${quantidade})`;
        }
      }
      // Os cuidados feitos (sem quantidade).
      for (const [tipo, dias] of Object.entries(p.ultimas).filter(([id]) => cuidados.includes(id))) {
        await sql`INSERT INTO registros (ponto_id, tipo_id, texto, data) VALUES (${ponto.id}, ${tipo}, ${tipos.get(tipo).tarefa}, ${atras(dias)})`;
      }
    }
  });
  console.log(`Usuário de teste pronto, com ${PONTOS.length} pontos.`);
} finally {
  await sql.end();
}
