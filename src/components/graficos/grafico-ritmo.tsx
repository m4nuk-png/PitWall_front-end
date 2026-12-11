"use client";

import { CartesianGrid, LabelList, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";

import { CaixaTooltip, eixo, grade } from "./base";
import { formatarTempo } from "@/lib/format";
import type { AnalisePiloto } from "@/lib/types";

/**
 * Ritmo médio x consistência: quanto mais para baixo e para a esquerda,
 * mais rápido e mais constante é o piloto.
 */
export function GraficoRitmo({ pilotos }: { pilotos: AnalisePiloto[] }) {
  const dados = pilotos
    .filter((p) => p.consistenciaDesvioMs !== null)
    .map((p) => ({ sigla: p.sigla, ritmo: p.ritmoMedioMs, desvio: p.consistenciaDesvioMs, voltas: p.voltasRepresentativas }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart margin={{ left: 8, right: 24, top: 12, bottom: 8 }}>
        <CartesianGrid {...grade} />
        <XAxis
          type="number"
          dataKey="desvio"
          name="Desvio"
          {...eixo}
          domain={["dataMin - 20", "dataMax + 20"]}
          tickFormatter={(v) => `${v}ms`}
          label={{ value: "Consistência (desvio padrão)", fill: "oklch(0.6 0 0)", fontSize: 11, position: "insideBottom", offset: -4 }}
        />
        <YAxis
          type="number"
          dataKey="ritmo"
          name="Ritmo"
          {...eixo}
          width={64}
          domain={["dataMin - 100", "dataMax + 100"]}
          tickFormatter={(v) => formatarTempo(v)}
        />
        <ZAxis dataKey="voltas" range={[80, 260]} />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={
            <CaixaTooltip
              formatarRotulo={(_, itens) => String(itens[0]?.payload?.sigla ?? "")}
              formatarValor={(v, item) =>
                item.dataKey === "ritmo" ? formatarTempo(v) : item.dataKey === "desvio" ? `${v} ms` : `${v} voltas`
              }
            />
          }
        />
        <Scatter data={dados} fill="var(--chart-2)" fillOpacity={0.85} stroke="var(--chart-2)">
          <LabelList dataKey="sigla" position="top" style={{ fill: "oklch(0.9 0 0)", fontSize: 11, fontWeight: 700 }} />
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
