"use client";

// A escolha das abelhas de um ponto, uma ou mais. A mesma no cadastro e na edição.
import { Check, Plus } from "lucide-react";
import { juntarEspecies, type Catalogo } from "@/lib/catalogo";
import { botaoSecundario, campoTexto, opcao, textoAjuda } from "./ui";

export default function EscolhaEspecies({
  catalogo,
  especies,
  outra,
  aoMudar,
}: {
  catalogo: Catalogo;
  especies: string[];
  /** O que está digitado e ainda não foi adicionado: também conta ao salvar. */
  outra: string;
  aoMudar: (especies: string[], outra: string) => void;
}) {
  const doCatalogo = catalogo.especies.map((e) => e.nome);
  // As digitadas agora aparecem na lista, já marcadas.
  const nomes = [...doCatalogo, ...especies.filter((nome) => !doCatalogo.includes(nome))];
  const adicionar = () => aoMudar(juntarEspecies(catalogo, especies, outra), "");

  return (
    <div className="flex flex-col gap-2">
      <p className={textoAjuda}>Marque uma ou mais.</p>
      {nomes.map((nome) => {
        const ativa = especies.includes(nome);
        const cientifico = catalogo.especies.find((e) => e.nome === nome)?.cientifico;
        return (
          <button
            key={nome}
            type="button"
            aria-pressed={ativa}
            onClick={() => aoMudar(ativa ? especies.filter((n) => n !== nome) : [...especies, nome], outra)}
            className={opcao(ativa)}
          >
            <span className="min-w-0 flex-1">
              <span className="block break-words text-[15px] font-medium">{nome}</span>
              <span className={`block truncate text-[12.5px] italic ${ativa ? "text-zinc-300" : "text-zinc-500"}`}>{cientifico}</span>
            </span>
            {ativa && <Check className="size-5 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
      <div className="flex gap-2">
        <input
          value={outra}
          onChange={(e) => aoMudar(especies, e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            adicionar();
          }}
          maxLength={40}
          placeholder="Outra espécie"
          aria-label="Outra espécie"
          className={`${campoTexto} min-w-0`}
        />
        <button type="button" onClick={adicionar} disabled={!outra.trim()} className={botaoSecundario}>
          <Plus className="size-4" aria-hidden="true" />
          Adicionar
        </button>
      </div>
    </div>
  );
}
