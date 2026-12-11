"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CaixaTooltip, eixo } from "./base";
import { formatarGap, formatarTempo } from "@/lib/format";
import type { AnalisePiloto } from "@/lib/types";

/** Diferença da melhor volta de cada piloto para a volta mais rápida da corrida. */
export function GraficoGap({ pilotos, altura }: { pilotos: AnalisePiloto[]; altura?: number }) {
  const dados = pilotos.map((p) => ({ sigla: p.sigla, gap: p.gapParaMelhorMs / 1000, melhor: p.melhorVoltaMs }));
  return (
    <ResponsiveContainer width="100%" height={altura ?? Math.max(220, dados.length * 30)}>
      <BarChart data={dados} layout="vertical" margin={{ left: 0, right: 56, top: 4, bottom: 4 }}>
        <XAxis type="number" {...eixo} tickFormatter={(v) => `+${v.toFixed(1)}s`} domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey="sigla" {...eixo} width={44} tick={{ ...eixo.tick, fontWeight: 700, fill: "oklch(0.92 0 0)" }} />
        <Tooltip
          cursor={{ fill: "oklch(1 0 0 / 4%)" }}
          content={
            <CaixaTooltip
              formatarValor={(v, item) =>
                `${formatarGap(Math.round(v * 1000))} · ${formatarTempo(item.payload?.melhor as number)}`
              }
            />
          }
        />
        <Bar dataKey="gap" name="Gap" radius={[0, 4, 4, 0]} minPointSize={3} isAnimationActive animationDuration={900}>
          {dados.map((d, i) => (
            <Cell key={d.sigla} fill={i === 0 ? "var(--timing-purple)" : "var(--chart-1)"} fillOpacity={i === 0 ? 1 : 0.85 - i * 0.03} />
          ))}
          <LabelList
            dataKey="gap"
            position="right"
            formatter={(v) => (Number(v) === 0 ? "P1" : `+${Number(v).toFixed(3)}`)}
            style={{ fill: "oklch(0.8 0 0)", fontSize: 11, fontFamily: "var(--font-geist-mono)" }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
