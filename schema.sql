-- Melipoint: o banco inteiro. Pode rodar de novo sem perder dados.
-- node --env-file=.env scripts/banco.mjs
--
-- FONTES do catálogo (consultadas em 2026-11-26): Epagri/SC, "Calendário anual de
-- manejos na meliponicultura" e Boletim Didático 141. O que não tem fonte técnica
-- está com estimativa = true.

CREATE TABLE IF NOT EXISTS usuarios (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        text NOT NULL,
  email       text NOT NULL,
  senha_hash  text NOT NULL,
  criado_em   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS usuarios_email ON usuarios (lower(email));

-- Os tipos de abelha. usuario_id nulo = do catálogo; preenchido = digitada por alguém.
CREATE TABLE IF NOT EXISTS especies (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome          text NOT NULL,
  cientifico    text,
  tribo         text NOT NULL DEFAULT 'meliponini' CHECK (tribo IN ('meliponini', 'trigonini')),
  producao_mel  text,
  nota          text,
  usuario_id    uuid REFERENCES usuarios(id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS especies_nome
  ON especies (lower(nome), COALESCE(usuario_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- Tudo que se faz num ponto: extrações, multiplicação e os cuidados automáticos.
-- intervalo_dias nulo = uma vez por época. mes_de nulo = o ano todo.
CREATE TABLE IF NOT EXISTS tipos_extracao (
  id                 text PRIMARY KEY,
  nome               text NOT NULL,
  tarefa             text NOT NULL,
  como               text NOT NULL,
  categoria          text NOT NULL CHECK (categoria IN ('extracao', 'multiplicacao', 'cuidado')),
  intervalo_dias     integer CHECK (intervalo_dias > 0),
  mes_de             integer CHECK (mes_de BETWEEN 1 AND 12),
  mes_ate            integer CHECK (mes_ate BETWEEN 1 AND 12),
  mes_ate_trigonini  integer CHECK (mes_ate_trigonini BETWEEN 1 AND 12),
  estimativa         boolean NOT NULL DEFAULT false,
  ordem              integer NOT NULL,
  CHECK ((mes_de IS NULL) = (mes_ate IS NULL)),
  CHECK (intervalo_dias IS NOT NULL OR mes_de IS NOT NULL)
);

-- O que costuma ser extraído de cada espécie (vem marcado no cadastro).
CREATE TABLE IF NOT EXISTS especie_extracao (
  especie_id  integer NOT NULL REFERENCES especies(id) ON DELETE CASCADE,
  tipo_id     text    NOT NULL REFERENCES tipos_extracao(id) ON DELETE CASCADE,
  PRIMARY KEY (especie_id, tipo_id)
);

-- Pontos de coleta.
CREATE TABLE IF NOT EXISTS pontos (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id     uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nome           text NOT NULL,
  lat            double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng            double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
  criado_em      date NOT NULL
);
-- O estado informado do local saiu: a situação vem só das tarefas (2026-11-26).
ALTER TABLE pontos DROP COLUMN IF EXISTS condicao, DROP COLUMN IF EXISTS condicao_nota, DROP COLUMN IF EXISTS condicao_em;
CREATE INDEX IF NOT EXISTS pontos_usuario ON pontos (usuario_id);

CREATE TABLE IF NOT EXISTS ponto_especies (
  ponto_id    uuid    NOT NULL REFERENCES pontos(id) ON DELETE CASCADE,
  especie_id  integer NOT NULL REFERENCES especies(id),
  PRIMARY KEY (ponto_id, especie_id)
);

-- Tarefas: uma linha por coisa que se faz em cada ponto, com a última vez.
CREATE TABLE IF NOT EXISTS tarefas (
  ponto_id     uuid NOT NULL REFERENCES pontos(id) ON DELETE CASCADE,
  tipo_id      text NOT NULL REFERENCES tipos_extracao(id),
  ultima_data  date,
  PRIMARY KEY (ponto_id, tipo_id)
);

-- O histórico do ponto. data_anterior permite desfazer um "Feito".
CREATE TABLE IF NOT EXISTS registros (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ponto_id       uuid NOT NULL REFERENCES pontos(id) ON DELETE CASCADE,
  tipo_id        text REFERENCES tipos_extracao(id),
  texto          text NOT NULL,
  data           date NOT NULL,
  data_anterior  date,
  criado_em      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS registros_ponto ON registros (ponto_id, id DESC);

-- Avisos: quando cada um surgiu e quando foi resolvido.
CREATE TABLE IF NOT EXISTS avisos (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ponto_id      uuid NOT NULL REFERENCES pontos(id) ON DELETE CASCADE,
  chave         text NOT NULL,
  situacao      text NOT NULL CHECK (situacao IN ('atencao', 'ruim')),
  titulo        text NOT NULL,
  detalhe       text NOT NULL,
  criado_em     timestamptz NOT NULL DEFAULT now(),
  resolvido_em  timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS avisos_abertos ON avisos (ponto_id, chave) WHERE resolvido_em IS NULL;

-- Quanto rendeu cada coleta, na unidade do tipo.
ALTER TABLE tipos_extracao ADD COLUMN IF NOT EXISTS unidade text CHECK (unidade IN ('ml', 'g', 'colonias'));
ALTER TABLE registros ADD COLUMN IF NOT EXISTS quantidade numeric(10, 2) CHECK (quantidade > 0);

-- ── Catálogo ────────────────────────────────────────────────────────────────

INSERT INTO tipos_extracao (id, nome, tarefa, como, categoria, intervalo_dias, mes_de, mes_ate, mes_ate_trigonini, estimativa, ordem) VALUES
  ('revisao',     'Revisão',                  'Revisar o local',     'Ver reserva de alimento, forídeos, população, discos de cria e rainha.', 'cuidado', 15, NULL, NULL, NULL, true, 1),
  ('alimentacao', 'Alimentação',              'Alimentar',           'Na escassez de flores, fornecer xarope (60% açúcar, 40% água) se faltar reserva.', 'cuidado', 7, 4, 8, NULL, false, 2),
  ('mel',         'Mel',                      'Coletar mel',         'Só potes fechados e maduros, de colônias populosas. Deixe reserva.', 'extracao', NULL, 10, 2, NULL, false, 3),
  ('polen',       'Pólen (samburá)',          'Coletar pólen',       'Retirar samburá só do excedente, em época de florada.', 'extracao', NULL, 10, 2, NULL, true, 4),
  ('propolis',    'Própolis',                 'Raspar própolis',     'Retirar o excesso, sem expor o ninho.', 'extracao', 30, NULL, NULL, NULL, true, 5),
  ('geopropolis', 'Geoprópolis',              'Coletar geoprópolis', 'Na limpeza da colmeia, retirar o excesso.', 'extracao', NULL, 8, 9, NULL, false, 6),
  ('cerume',      'Cerume',                   'Retirar cerume',      'Na limpeza da colmeia, retirar o excesso e a cera mofada.', 'extracao', NULL, 8, 9, NULL, false, 7),
  ('divisao',     'Multiplicação de colônias','Dividir colônias',    'Só colônias fortes, em dia quente e pela manhã.', 'multiplicacao', NULL, 9, 12, 11, false, 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO especies (nome, cientifico, tribo, producao_mel, nota) VALUES
  ('Jataí',            'Tetragonisca angustula',     'trigonini',  'cerca de 0,5 kg/ano', 'Fácil manejo.'),
  ('Mandaçaia',        'Melipona quadrifasciata',    'meliponini', 'cerca de 1,5 kg/ano', 'Fácil manejo.'),
  ('Tubuna',           'Scaptotrigona bipunctata',   'trigonini',  'cerca de 3,5 kg/ano', 'Populosa e defensiva.'),
  ('Bugia',            'Melipona mondury',           'meliponini', 'até 5 kg/ano',        'Pouco resistente ao frio; consome muito no inverno.'),
  ('Guaraipo',         'Melipona bicolor',           'meliponini', NULL, 'Exige sombra e umidade constante.'),
  ('Manduri',          'Melipona marginata',         'meliponini', NULL, NULL),
  ('Mirim',            'Plebeia spp.',               'trigonini',  NULL, NULL),
  ('Iraí',             'Nannotrigona testaceicornis','trigonini',  NULL, NULL),
  ('Borá',             'Tetragona clavipes',         'trigonini',  NULL, 'Muito suscetível a forídeos.'),
  ('Uruçu-amarela',    'Melipona rufiventris',       'meliponini', NULL, NULL),
  ('Uruçu-nordestina', 'Melipona scutellaris',       'meliponini', NULL, 'Do Nordeste: o calendário de SC não se aplica.'),
  ('Jandaíra',         'Melipona subnitida',         'meliponini', NULL, 'Do semiárido: o calendário de SC não se aplica.')
ON CONFLICT DO NOTHING;

INSERT INTO especie_extracao (especie_id, tipo_id)
SELECT e.id, v.tipo
FROM (VALUES
  ('Jataí','mel'), ('Jataí','propolis'),
  ('Mandaçaia','mel'), ('Mandaçaia','propolis'), ('Mandaçaia','geopropolis'),
  ('Tubuna','mel'), ('Tubuna','polen'), ('Tubuna','propolis'),
  ('Bugia','mel'), ('Bugia','geopropolis'),
  ('Guaraipo','mel'), ('Guaraipo','geopropolis'),
  ('Manduri','mel'), ('Manduri','geopropolis'),
  ('Mirim','propolis'), ('Mirim','cerume'),
  ('Iraí','mel'), ('Iraí','propolis'),
  ('Borá','mel'), ('Borá','polen'),
  ('Uruçu-amarela','mel'), ('Uruçu-amarela','geopropolis'),
  ('Uruçu-nordestina','mel'), ('Uruçu-nordestina','geopropolis'),
  ('Jandaíra','mel')
) AS v(especie, tipo)
JOIN especies e ON e.nome = v.especie AND e.usuario_id IS NULL
ON CONFLICT DO NOTHING;

UPDATE tipos_extracao SET unidade = CASE id
  WHEN 'mel' THEN 'ml' WHEN 'divisao' THEN 'colonias' ELSE 'g' END
WHERE categoria <> 'cuidado';
