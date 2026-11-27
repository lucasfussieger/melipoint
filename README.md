# Melipoint

Monitoramento e registro para meliponicultores (abelhas sem ferrão). Pensado primeiro para o celular.

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Postgres via `postgres.js` e MapLibre GL com mapas do
OpenFreeMap (dados do OpenStreetMap). O visual segue o do Chroma: fundo branco, componentes em cinza claro e barra lateral.

## Rodar

O banco de DEV é um Postgres 18 próprio, só em localhost, na porta 5433 (dados em `%USERPROFILE%\pg-melipoint`).
Ele não sobe sozinho depois de reiniciar o computador:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D "$HOME\pg-melipoint\dados" -l "$HOME\pg-melipoint\postgres.log" start
```

```bash
npm install
cp .env.example .env                          # DATABASE_URL e SESSAO_SEGREDO
node --env-file=.env scripts/banco.mjs        # cria as tabelas e o catálogo (pode repetir)
node --env-file=.env scripts/semear.mjs       # usuário de teste e pontos (só banco local)
npm run dev                                   # http://localhost:3100
```

O usuário de teste está em `scripts/semear.mjs`. Para testar o GPS no celular o endereço precisa ser https:
`npm run dev -- --experimental-https`.

## Verificar

```bash
npx tsc --noEmit -p .
npm run lint
npm run build
```

## Onde está cada coisa

| Caminho | O quê |
|---|---|
| `schema.sql` | Tabelas e o catálogo (espécies, tipos, períodos) |
| `lib/manejo.ts` | Regra de prazo e de aviso (pura) |
| `lib/dados.ts` | Leituras, sempre filtradas pelo usuário; mantém a tabela de avisos |
| `app/acoes.ts` | Gravações dos pontos |
| `lib/auth/`, `proxy.ts` | Login, sessão e a porta da rua |
| `app/inicio/` | Mapa, ficha do ponto, registro de coleta, avisos e cadastro |
| `app/pontos/`, `app/tarefas/`, `app/relatorios/` | Lista de pontos, tarefas e o coletado por mês |

## App instalado (PWA)

O botão "Baixe o Melipoint" da entrada instala o app; no iPhone mostra o passo a passo. Só funciona em https ou
localhost. Os ícones saem de `public/icon.svg` com `node scripts/gerar-icones.mjs`.

## Ainda não existe

- Limite de tentativas no login, recuperação de senha e confirmação de e-mail.
- Hospedagem em produção.
- Funcionamento sem internet (o app instalado só avisa que está sem conexão) e notificações no celular.
