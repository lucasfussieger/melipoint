// O worker do MapLibre é um módulo à parte que o empacotador não leva: o app o
// serve de public/maplibre. Roda sozinho no `npm install`.
import { copyFile, mkdir } from "node:fs/promises";

const origem = new URL("../node_modules/maplibre-gl/dist/", import.meta.url);
const destino = new URL("../public/maplibre/", import.meta.url);

await mkdir(destino, { recursive: true });
for (const arquivo of ["maplibre-gl-worker.mjs"]) {
  await copyFile(new URL(arquivo, origem), new URL(arquivo, destino));
}
