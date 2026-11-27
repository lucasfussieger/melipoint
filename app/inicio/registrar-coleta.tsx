"use client";

// Quanto rendeu: o tipo, a quantidade e o dia.
import { useState, useTransition } from "react";
import type { Tipo } from "@/lib/catalogo";
import type { TarefaId } from "@/lib/entidades";
import { hoje, quantia } from "@/lib/formato";
import { registrarColeta } from "../acoes";
import SeletorData from "../components/seletor-data";
import { botao, campoTexto, rotuloSecao } from "../components/ui";

const MEDIDA = { ml: "mililitros (ml)", g: "gramas (g)", colonias: "colônias novas" };

export default function RegistrarColeta({
  pontoId,
  tipos,
  inicial,
  aoSalvar,
}: {
  pontoId: string;
  tipos: Tipo[];
  inicial: TarefaId;
  aoSalvar: (registroId: number, texto: string) => void;
}) {
  const [tipoId, setTipoId] = useState(inicial);
  const [valor, setValor] = useState("");
  const [data, setData] = useState(hoje);
  const [erro, setErro] = useState("");
  const [gravando, iniciar] = useTransition();

  const tipo = tipos.find((t) => t.id === tipoId) ?? tipos[0];
  const unidade = tipo.unidade ?? "g";
  // Aceita vírgula, como se digita aqui.
  const quantidade = Number(valor.replace(",", "."));
  const valida = valor.trim() !== "" && Number.isFinite(quantidade) && quantidade > 0;

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!valida) return;
    setErro("");
    iniciar(async () => {
      try {
        const r = await registrarColeta({ pontoId, tipoId: tipo.id, quantidade, data });
        if (r.ok) aoSalvar(r.valor, `${tipo.nome}, ${quantia(quantidade, unidade)}`);
        else setErro(r.erro);
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
    });
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      <fieldset>
        <legend className={`${rotuloSecao} mb-2`}>O que foi coletado</legend>
        <div className="flex flex-wrap gap-2">
          {tipos.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tipo.id}
              onClick={() => setTipoId(t.id)}
              className={`h-11 rounded-xl px-4 text-[14px] font-medium ${t.id === tipo.id ? "bg-zinc-900 text-white" : "bg-controle text-zinc-700"}`}
            >
              {t.nome}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className={`${rotuloSecao} mb-2 block`}>Quanto rendeu, em {MEDIDA[unidade]}</span>
        <input autoFocus inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} maxLength={9} placeholder="0" className={`${campoTexto} h-14 text-[22px] font-semibold`} />
      </label>

      <div>
        <span className={`${rotuloSecao} mb-2 block`}>Data</span>
        <SeletorData valor={data} aoMudar={setData} />
      </div>

      {erro && <p role="alert" className="text-[13px] text-red-600">{erro}</p>}
      <button type="submit" disabled={!valida || gravando} className={botao}>
        {gravando ? "Salvando…" : "Salvar coleta"}
      </button>
    </form>
  );
}
