// Formatação de tempos no padrão de cronometragem da F1.

/** 83456 -> "1:23.456" */
export function formatarTempo(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return "—";
  const negativo = ms < 0;
  const total = Math.abs(Math.round(ms));
  const minutos = Math.floor(total / 60000);
  const segundos = Math.floor((total % 60000) / 1000);
  const milis = total % 1000;
  const base = minutos > 0
    ? `${minutos}:${String(segundos).padStart(2, "0")}.${String(milis).padStart(3, "0")}`
    : `${segundos}.${String(milis).padStart(3, "0")}`;
  return negativo ? `-${base}` : base;
}

/** 19042 -> "19.042" (setores) */
export function formatarSetor(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "—";
  return (ms / 1000).toFixed(3);
}

/** Gap para o líder: 0 -> "LÍDER", 248 -> "+0.248" */
export function formatarGap(ms: number | null | undefined, lider = "LÍDER"): string {
  if (ms === null || ms === undefined) return "—";
  if (ms === 0) return lider;
  return `${ms > 0 ? "+" : "-"}${(Math.abs(ms) / 1000).toFixed(3)}`;
}

export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split("-").map(Number);
  return new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatarNumero(n: number, casas = 0): string {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export const rotuloStatus = {
  AGENDADA: "Agendada",
  EM_ANDAMENTO: "Ao vivo",
  FINALIZADA: "Finalizada",
} as const;

export const rotuloPerfil = {
  ADMIN: "Administrador",
  ENGENHEIRO: "Engenheiro de pista",
} as const;
