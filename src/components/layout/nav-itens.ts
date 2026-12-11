import { Building2, Flag, Gauge, MapPinned, UsersRound } from "lucide-react";

export const NAV_ITENS = [
  { href: "/painel", rotulo: "Painel", icone: Gauge },
  { href: "/corridas", rotulo: "Corridas", icone: Flag },
  { href: "/pilotos", rotulo: "Pilotos", icone: UsersRound },
  { href: "/equipes", rotulo: "Equipes", icone: Building2 },
  { href: "/circuitos", rotulo: "Circuitos", icone: MapPinned },
] as const;
