import type { NomeComposto } from "./types";

// Cores e rótulos dos compostos, iguais aos da sinalização oficial de pneus.
export const COMPOSTOS: Record<NomeComposto, { rotulo: string; letra: string; cor: string }> = {
  SOFT: { rotulo: "Macio", letra: "S", cor: "var(--tyre-soft)" },
  MEDIUM: { rotulo: "Médio", letra: "M", cor: "var(--tyre-medium)" },
  HARD: { rotulo: "Duro", letra: "H", cor: "var(--tyre-hard)" },
  INTERMEDIATE: { rotulo: "Intermediário", letra: "I", cor: "var(--tyre-inter)" },
  WET: { rotulo: "Chuva", letra: "W", cor: "var(--tyre-wet)" },
};

export function infoComposto(nome: string) {
  return COMPOSTOS[nome as NomeComposto] ?? { rotulo: nome, letra: nome[0] ?? "?", cor: "var(--muted-foreground)" };
}

// Paleta para diferenciar pilotos nos gráficos de telemetria.
export const CORES_PILOTOS = [
  "oklch(0.68 0.22 27)",
  "oklch(0.8 0.14 200)",
  "oklch(0.86 0.16 92)",
  "oklch(0.68 0.22 305)",
  "oklch(0.78 0.18 150)",
  "oklch(0.75 0.16 55)",
  "oklch(0.72 0.15 250)",
  "oklch(0.78 0.12 340)",
  "oklch(0.85 0.05 270)",
  "oklch(0.7 0.14 175)",
];

export function corPiloto(indice: number) {
  return CORES_PILOTOS[indice % CORES_PILOTOS.length];
}
