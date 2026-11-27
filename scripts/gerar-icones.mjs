// Gera os PNG do app instalado a partir de public/icon.svg.
//   node scripts/gerar-icones.mjs      (rode ao mudar o desenho)
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile(new URL("../public/icon.svg", import.meta.url), "utf8");
const destino = new URL("../public/icones/", import.meta.url);
await mkdir(destino, { recursive: true });

// Sem cantos (o sistema recorta) e com a abelha um pouco menor, na área segura.
const cheio = svg
  .replace('rx="17" fill="#18181b"/>', 'fill="#18181b"/><g transform="translate(36 36) scale(0.88) translate(-36 -36)">')
  .replace("</svg>", "</g></svg>");

const gerar = (origem, lado, nome) =>
  sharp(Buffer.from(origem), { density: (72 * lado) / 72 })
    .resize(lado, lado)
    .png()
    .toFile(new URL(nome, destino).pathname.replace(/^\/([A-Z]:)/i, "$1"));

await gerar(svg, 192, "icone-192.png");
await gerar(svg, 512, "icone-512.png");
await gerar(cheio, 512, "icone-maskable-512.png");
await gerar(cheio, 180, "apple-180.png");
console.log("Ícones gerados em public/icones.");
