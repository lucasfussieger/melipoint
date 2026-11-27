// Os módulos: a barra lateral (computador) e a gavetinha do topo (celular).
import { ChartColumn, ListChecks, Map, MapPin } from "lucide-react";

export const ITENS = [
  { href: "/", rotulo: "Mapa", Icone: Map },
  { href: "/pontos", rotulo: "Pontos", Icone: MapPin },
  { href: "/tarefas", rotulo: "Tarefas", Icone: ListChecks },
  { href: "/relatorios", rotulo: "Relatórios", Icone: ChartColumn },
];
