"use client";

// Estilo comum dos gráficos Recharts no tema escuro do PitWall.
export const eixo = {
  stroke: "oklch(1 0 0 / 25%)",
  tick: { fill: "oklch(0.68 0.015 270)", fontSize: 11, fontFamily: "var(--font-geist-mono)" },
  tickLine: false,
  axisLine: { stroke: "oklch(1 0 0 / 12%)" },
} as const;

export const grade = { stroke: "oklch(1 0 0 / 6%)", strokeDasharray: "3 3" } as const;

interface ItemTooltip {
  name?: string | number;
  value?: number | string | (number | string)[];
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

export function CaixaTooltip({
  active,
  payload,
  label,
  formatarValor,
  formatarRotulo,
}: {
  active?: boolean;
  payload?: ItemTooltip[];
  label?: string | number;
  formatarValor?: (v: number, item: ItemTooltip) => React.ReactNode;
  formatarRotulo?: (l: string | number | undefined, itens: ItemTooltip[]) => React.ReactNode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-36 rounded-lg border bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="mb-1.5 font-bold text-foreground">
        {formatarRotulo ? formatarRotulo(label, payload) : label}
      </div>
      <div className="space-y-1">
        {payload
          .filter((p) => p.value !== undefined && p.value !== null)
          .map((p) => (
            <div key={String(p.dataKey ?? p.name)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: p.color }} />
                {p.name}
              </span>
              <span className="font-semibold text-foreground tabular">
                {formatarValor ? formatarValor(Number(p.value), p) : String(p.value)}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
