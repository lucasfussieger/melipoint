// A lista de tarefas: o que há para fazer em todos os pontos.
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { exigirUsuario } from "@/lib/auth/dal";
import { carregarTudo } from "@/lib/dados";
import { prazosDe } from "@/lib/manejo";
import Pagina from "../components/pagina";
import { cartao, COR_DA_SITUACAO, rotuloSecao, textoAjuda } from "../components/ui";

export default async function Tarefas() {
  const usuario = await exigirUsuario();
  const { catalogo, pontos } = await carregarTudo(usuario.id);
  const todas = pontos
    .flatMap((ponto) => prazosDe(catalogo, ponto).map((prazo) => ({ ponto, prazo })))
    .filter((t) => t.prazo.naEpoca)
    .sort((a, b) => a.prazo.restam - b.prazo.restam);

  const grupos = [
    { titulo: "Urgentes", itens: todas.filter((t) => t.prazo.situacao === "ruim") },
    { titulo: "Perto do prazo", itens: todas.filter((t) => t.prazo.situacao === "atencao") },
    { titulo: "Na época", itens: todas.filter((t) => t.prazo.situacao === "ok" && t.prazo.pendente) },
    { titulo: "Mais para frente", itens: todas.filter((t) => t.prazo.situacao === "ok" && !t.prazo.pendente && t.prazo.tipo.intervaloDias) },
  ].filter((g) => g.itens.length);

  return (
    <Pagina titulo="Tarefas">
      {grupos.length === 0 && <p className={textoAjuda}>Nada para fazer por agora.</p>}
      {grupos.map((grupo) => (
        <section key={grupo.titulo} className="mb-5 sm:mb-7">
          <h2 className={`${rotuloSecao} mb-2`}>
            {grupo.titulo} ({grupo.itens.length})
          </h2>
          <ul className="grid gap-2 sm:gap-3 lg:grid-cols-2 2xl:grid-cols-3">
            {grupo.itens.map(({ ponto, prazo }) => (
              <li key={`${ponto.id}:${prazo.id}`}>
                <Link href={`/?ponto=${ponto.id}`} className={`${cartao} flex items-center gap-3 p-3.5 transition-colors hover:bg-superficie-forte active:bg-superficie-forte`}>
                  <span className={`size-2.5 shrink-0 rounded-full ${COR_DA_SITUACAO[prazo.situacao].ponto}`} title={COR_DA_SITUACAO[prazo.situacao].nome} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{prazo.tipo.tarefa}</span>
                    <span className="block truncate text-[13px] text-zinc-500">
                      {ponto.nome} · {prazo.texto}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Pagina>
  );
}
