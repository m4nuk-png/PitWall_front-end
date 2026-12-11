"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CaixaTooltip, eixo, grade } from "./base";
import { COMPOSTOS } from "@/lib/compostos";
import type { AnalisePiloto, NomeComposto } from "@/lib/types";

/** Degradação (ms perdidos por volta de uso do pneu) por piloto e composto. */
export function GraficoDegradacao({ pilotos }: { pilotos: AnalisePiloto[] }) {
  const compostos = new Set<NomeComposto>();
  const dados = pilotos.map((p) => {
    const linha: Record<string, string | number> = { sigla: p.sigla };
    for (const r of p.ritmoPorComposto) {
      if (r.degradacaoMsPorVolta === null) continue;
      compostos.add(r.composto);
      linha[r.composto] = Number(r.degradacaoMsPorVolta);
    }
    return linha;
  });
  const ordem = (Object.keys(COMPOSTOS) as NomeComposto[]).filter((c) => compostos.has(c));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={dados} margin={{ left: 0, right: 8, top: 8, bottom: 4 }} barGap={2}>
        <CartesianGrid {...grade} vertical={false} />
        <XAxis dataKey="sigla" {...eixo} tick={{ ...eixo.tick, fontWeight: 700 }} />
        <YAxis {...eixo} width={48} tickFormatter={(v) => `${v}ms`} />
        <Tooltip
          cursor={{ fill: "oklch(1 0 0 / 4%)" }}
          content={<CaixaTooltip formatarValor={(v) => `${v.toFixed(1)} ms/volta`} />}
        />
        <Legend
          iconType="circle"
          wrapperStyle={{ fontSize: 12 }}
          formatter={(v: string) => COMPOSTOS[v as NomeComposto]?.rotulo ?? v}
        />
        {ordem.map((c) => (
          <Bar key={c} dataKey={c} name={c} fill={COMPOSTOS[c].cor} radius={[3, 3, 0, 0]} maxBarSize={18} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
