import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { exigirUsuario } from "@/lib/auth/dal";
import { carregarTudo } from "@/lib/dados";
import { dataCurta } from "@/lib/formato";
import { nivelDoPonto, situacaoDoPonto, ultimaColetaDe } from "@/lib/manejo";
import Pagina from "../components/pagina";
import { cartao, COR_DA_SITUACAO } from "../components/ui";

export default async function Pontos() {
  const usuario = await exigirUsuario();
  const { catalogo, pontos } = await carregarTudo(usuario.id);
  const peso = { ruim: 0, atencao: 1, ok: 2 };
  const lista = pontos
    .map((p) => ({ ponto: p, situacao: situacaoDoPonto(catalogo, p), ultima: ultimaColetaDe(p), nivel: nivelDoPonto(catalogo, p) }))
    .sort((a, b) => a.nivel - b.nivel || peso[a.situacao] - peso[b.situacao] || a.ponto.nome.localeCompare(b.ponto.nome, "pt-BR"));

  return (
    <Pagina titulo="Pontos">
      {pontos.length === 0 && (
        <p className="text-[14px] text-zinc-500">
          Nenhum ponto ainda. Cadastre pelo botão + no{" "}
          <Link href="/" className="font-medium text-zinc-900 underline">
            mapa
          </Link>
          .
        </p>
      )}
      <ul className="grid gap-2 sm:gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {lista.map(({ ponto, situacao, ultima, nivel }) => (
          <li key={ponto.id}>
            <Link href={`/?ponto=${ponto.id}`} className={`${cartao} flex items-center gap-3 p-3.5 transition-colors hover:bg-superficie-forte active:bg-superficie-forte sm:p-4`}>
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-[15px] font-semibold ${COR_DA_SITUACAO[situacao].selo}`}
                title={`Nível ${nivel} de 10 · ${COR_DA_SITUACAO[situacao].nome}`}
              >
                {nivel}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{ponto.nome}</span>
                <span className="block break-words text-[13px] text-zinc-500">{ponto.especies.join(", ")}</span>
                <span className="block truncate text-[13px] text-zinc-400">{ultima ? `Coleta em ${dataCurta(ultima)}` : "Sem coleta"}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Pagina>
  );
}
