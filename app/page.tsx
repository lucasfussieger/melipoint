import { exigirUsuario } from "@/lib/auth/dal";
import { carregarTudo } from "@/lib/dados";
import Tela from "./inicio/tela";

export default async function Pagina({ searchParams }: { searchParams: Promise<{ ponto?: string }> }) {
  const usuario = await exigirUsuario();
  const [{ ponto }, dados] = await Promise.all([searchParams, carregarTudo(usuario.id)]);
  const inicial = typeof ponto === "string" ? ponto : null;
  return <Tela key={inicial ?? ""} {...dados} pontoInicial={inicial} />;
}
