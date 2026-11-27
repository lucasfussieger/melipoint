// Relatórios: quanto foi coletado em cada mês.
import { exigirUsuario } from "@/lib/auth/dal";
import { carregarCatalogo, carregarNomesDosPontos, carregarRendimentos } from "@/lib/dados";
import { hoje } from "@/lib/formato";
import Pagina from "../components/pagina";
import Grafico from "./grafico";

/** Os 12 meses até o atual, em AAAA-MM. */
function ultimosMeses(): string[] {
  const [ano, mes] = hoje().split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(ano, mes - 12 + i, 1)).toISOString().slice(0, 7));
}

export default async function Relatorios() {
  const usuario = await exigirUsuario();
  const [catalogo, rendimentos, pontos] = await Promise.all([
    carregarCatalogo(usuario.id),
    carregarRendimentos(usuario.id),
    carregarNomesDosPontos(usuario.id),
  ]);
  const meses = ultimosMeses();
  const noPeriodo = rendimentos.filter((r) => meses.includes(r.mes));
  const tipos = catalogo.tipos.filter((t) => t.unidade && noPeriodo.some((r) => r.tipoId === t.id));

  return (
    <Pagina titulo="Relatórios">
      <Grafico meses={meses} pontos={pontos} tipos={tipos.map((t) => ({ id: t.id, nome: t.nome, unidade: t.unidade! }))} rendimentos={noPeriodo} />
    </Pagina>
  );
}
