"use client";

// Trocar as abelhas de um ponto já cadastrado.
import { useState, useTransition } from "react";
import { juntarEspecies, type Catalogo } from "@/lib/catalogo";
import type { Ponto } from "@/lib/entidades";
import { editarEspecies } from "../acoes";
import EscolhaEspecies from "../components/escolha-especies";
import { botao } from "../components/ui";

export default function EditarEspecies({ catalogo, ponto, aoSalvar }: { catalogo: Catalogo; ponto: Ponto; aoSalvar: () => void }) {
  const [especies, setEspecies] = useState(ponto.especies);
  const [outra, setOutra] = useState("");
  const [erro, setErro] = useState("");
  const [gravando, iniciar] = useTransition();
  const todas = juntarEspecies(catalogo, especies, outra);

  function salvar() {
    setErro("");
    iniciar(async () => {
      try {
        const r = await editarEspecies(ponto.id, todas);
        if (r.ok) aoSalvar();
        else setErro(r.erro);
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <EscolhaEspecies
        catalogo={catalogo}
        especies={especies}
        outra={outra}
        aoMudar={(novas, texto) => {
          setEspecies(novas);
          setOutra(texto);
        }}
      />
      {/* Preso embaixo: a lista é comprida e o Salvar fica sempre à mão. */}
      {/* O negativo cobre a margem de baixo da folha, para a lista não aparecer sob o botão. */}
      <div className="sticky bottom-[calc(-1.25rem-env(safe-area-inset-bottom))] -mb-[calc(1.25rem+env(safe-area-inset-bottom))] bg-white pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-1">
        {erro && <p role="alert" className="mb-2 text-[13px] text-red-600">{erro}</p>}
        <button type="button" onClick={salvar} disabled={!todas.length || gravando} className={`${botao} w-full`}>
          {gravando ? "Salvando…" : "Salvar abelhas"}
        </button>
      </div>
    </div>
  );
}
