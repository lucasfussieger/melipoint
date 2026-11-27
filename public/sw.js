// O service worker do app instalado. NÃO guarda telas nem dados (são de quem está
// logado): só avisa, em português, quando se abre o app sem internet.
const SEM_INTERNET = `<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Melipoint</title>
<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fcc419;color:#09090b;font-family:system-ui,sans-serif;text-align:center;padding:24px">
<div><h1>Sem internet</h1><p>O Melipoint precisa de conexão. Tente de novo quando ela voltar.</p>
<button onclick="location.reload()" style="border:0;border-radius:12px;background:#09090b;color:#fcd34d;font-weight:700;padding:14px 24px;font-size:16px">Tentar de novo</button></div>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (evento) => {
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(fetch(evento.request).catch(() => new Response(SEM_INTERNET, { headers: { "Content-Type": "text/html; charset=utf-8" } })));
});
