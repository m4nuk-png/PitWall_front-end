"use client";

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CaixaTooltip, eixo, grade } from "@/components/graficos/base";

export interface LinhaDuelo {
  corrida: string;
  /** Diferença em ms (piloto - companheiro): negativo = piloto mais rápido. */
  ritmo: number;
  melhorVolta: number;
}

const segundos = (ms: number) => `${ms > 0 ? "+" : ""}${(ms / 1000).toFixed(3)}s`;

/**
 * Diferença para o companheiro de equipe em cada corrida.
 * Abaixo de zero (verde) o piloto foi mais rápido; acima (vermelho), mais lento.
 */
export function GraficoDuelo({ dados }: { dados: LinhaDuelo[] }) {
  const cor = (v: number) => (v <= 0 ? "var(--timing-green)" : "var(--primary)");
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={dados} margin={{ left: 8, right: 8, top: 20, bottom: 4 }} barGap={8}>
        <CartesianGrid {...grade} vertical={false} />
        <XAxis dataKey="corrida" {...eixo} tick={{ ...eixo.tick, fontWeight: 700 }} />
        <YAxis
          {...eixo}
          width={64}
          tickFormatter={(v) => segundos(v)}
          domain={[(min: number) => Math.min(0, min) * 1.15, (max: number) => Math.max(0, max) * 1.15]}
        />
        <ReferenceLine y={0} stroke="oklch(1 0 0 / 30%)" />
        <Tooltip cursor={{ fill: "oklch(1 0 0 / 4%)" }} content={<CaixaTooltip formatarValor={(v) => segundos(v)} />} />
        <Bar dataKey="ritmo" name="Ritmo médio" radius={4} maxBarSize={56}>
          {dados.map((d) => <Cell key={d.corrida} fill={cor(d.ritmo)} />)}
          <LabelList dataKey="ritmo" position="top" formatter={(v) => segundos(Number(v))}
            style={{ fill: "oklch(0.85 0 0)", fontSize: 11, fontFamily: "var(--font-geist-mono)" }} />
        </Bar>
        <Bar dataKey="melhorVolta" name="Melhor volta" radius={4} maxBarSize={56}>
          {dados.map((d) => <Cell key={d.corrida} fill={cor(d.melhorVolta)} fillOpacity={0.45} />)}
          <LabelList dataKey="melhorVolta" position="top" formatter={(v) => segundos(Number(v))}
            style={{ fill: "oklch(0.7 0 0)", fontSize: 11, fontFamily: "var(--font-geist-mono)" }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
