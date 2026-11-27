"use client";

// O mapa: MapLibre GL (vetorial) com o estilo e os dados do OpenFreeMap, sem
// chave de API. Só roda no navegador: importe com dynamic(..., { ssr: false }).
import * as maplibregl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

/** Outros prontos: /styles/positron (cinza) e /styles/bright. */
const ESTILO = "https://tiles.openfreemap.org/styles/liberty";

export interface Marcador {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  cor: string;
  nivel: number;
}

export interface Local {
  lat: number;
  lng: number;
}

maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const BRASIL: [number, number] = [-47.9, -15.8];

function desenhar(marcador: Marcador, aoTocar: () => void) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.title = marcador.nome;
  botao.setAttribute("aria-label", `${marcador.nome}, nível ${marcador.nivel} de 10`);
  botao.style.cursor = "pointer";
  botao.innerHTML = `<svg width="36" height="44" viewBox="0 0 36 44" style="display:block;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))"><path d="M18 43C18 43 34 28 34 17a16 16 0 1 0-32 0c0 11 16 26 16 26z" fill="${marcador.cor}" stroke="#fff" stroke-width="2"/><circle cx="18" cy="17" r="10.5" fill="#fff"/><text x="18" y="21.5" text-anchor="middle" font-size="13" font-weight="700" font-family="inherit" fill="#18181b">${marcador.nivel}</text></svg>`;
  botao.addEventListener("click", aoTocar);
  return botao;
}

export default function Mapa({
  marcadores = [],
  aoTocar,
  centro,
  aoMover,
}: {
  marcadores?: Marcador[];
  aoTocar?: (id: string) => void;
  /** Para onde levar o mapa. Troque o objeto para mover de novo. */
  centro?: Local & { zoom?: number };
  /** O centro a cada movimento: é como se escolhe um local. */
  aoMover?: (local: Local) => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const enquadrado = useRef(false);
  const retornos = useRef({ aoTocar, aoMover });
  const [semMapa, setSemMapa] = useState(false);

  useEffect(() => {
    retornos.current = { aoTocar, aoMover };
  });

  useEffect(() => {
    let m: maplibregl.Map;
    try {
      m = new maplibregl.Map({
        container: caixa.current!,
        style: ESTILO,
        center: BRASIL,
        zoom: 3,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      // Aparelho sem WebGL.
      queueMicrotask(() => setSemMapa(true));
      return;
    }
    // Embaixo à direita: o canto esquerdo é da abelhinha.
    m.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    m.touchZoomRotate.disableRotation();
    // Botões de zoom só onde há mouse; no celular é na pinça.
    if (window.matchMedia("(min-width: 640px) and (pointer: fine)").matches) {
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    }
    m.on("moveend", () => {
      const { lat, lng } = m.getCenter().wrap();
      retornos.current.aoMover?.({ lat, lng });
    });
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
      enquadrado.current = false;
    };
  }, []);

  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const postos = marcadores.map((p) =>
      new maplibregl.Marker({ element: desenhar(p, () => retornos.current.aoTocar?.(p.id)), anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(m),
    );
    // Na primeira vez que há pontos, a vista abre em todos eles.
    if (!enquadrado.current && marcadores.length && !centro) {
      const limites = new maplibregl.LngLatBounds();
      for (const p of marcadores) limites.extend([p.lng, p.lat]);
      // No computador largo a lista de pontos cobre a direita (ver inicio/painel-pontos).
      const direita = window.matchMedia("(min-width: 1024px)").matches ? 340 : 60;
      m.fitBounds(limites, { padding: { top: 100, bottom: 80, left: 60, right: direita }, maxZoom: 14, animate: false });
      enquadrado.current = true;
    }
    return () => postos.forEach((posto) => posto.remove());
  }, [marcadores, centro]);

  useEffect(() => {
    if (!centro || !mapa.current) return;
    mapa.current.jumpTo({ center: [centro.lng, centro.lat], zoom: centro.zoom ?? 16 });
    enquadrado.current = true;
  }, [centro]);

  if (semMapa) {
    return <p className="flex h-full items-center justify-center bg-superficie p-6 text-center text-[14px] text-zinc-500">Este aparelho não consegue desenhar o mapa.</p>;
  }
  return <div ref={caixa} className="isolate h-full w-full bg-superficie" />;
}
