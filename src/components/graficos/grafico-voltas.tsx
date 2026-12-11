"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CaixaTooltip, eixo, grade } from "./base";
import { formatarTempo } from "@/lib/format";
import type { Volta } from "@/lib/types";

/**
 * Evolução do tempo de volta de cada piloto ao longo da corrida.
 * Voltas de pit stop e a volta 1 são escondidas por padrão para não achatar a escala.
 */
export function GraficoVoltas({
  voltas,
  pilotos,
  cores,
  incluirAtipicas = false,
  voltaIdealMs,
}: {
  voltas: Volta[];
  pilotos: string[];
  cores: Record<string, string>;
  incluirAtipicas?: boolean;
  voltaIdealMs?: number | null;
}) {
  const dados = useMemo(() => {
    const porVolta = new Map<number, Record<string, number>>();
    for (const v of voltas) {
      if (!pilotos.includes(v.sigla)) continue;
      if (!incluirAtipicas && (v.pitStop || v.numero === 1)) continue;
      const linha = porVolta.get(v.numero) ?? { volta: v.numero };
      linha[v.sigla] = v.tempoVoltaMs;
      porVolta.set(v.numero, linha);
    }
    return [...porVolta.values()].sort((a, b) => a.volta - b.volta);
  }, [voltas, pilotos, incluirAtipicas]);

  return (
    <ResponsiveContainer width="100%" height={360}>
      <LineChart data={dados} margin={{ left: 8, right: 16, top: 8, bottom: 4 }}>
        <CartesianGrid {...grade} />
        <XAxis dataKey="volta" {...eixo} tickFormatter={(v) => `V${v}`} minTickGap={16} />
        <YAxis
          {...eixo}
          width={64}
          domain={["dataMin - 200", "dataMax + 200"]}
          tickFormatter={(v) => formatarTempo(v)}
        />
        <Tooltip
          content={
            <CaixaTooltip
              formatarRotulo={(l) => `Volta ${l}`}
              formatarValor={(v) => formatarTempo(v)}
            />
          }
        />
        {voltaIdealMs ? (
          <ReferenceLine
            y={voltaIdealMs}
            stroke="var(--timing-purple)"
            strokeDasharray="6 4"
            label={{ value: "Volta ideal", fill: "var(--timing-purple)", fontSize: 11, position: "insideTopRight" }}
          />
        ) : null}
        {pilotos.map((sigla) => (
          <Line
            key={sigla}
            type="monotone"
            dataKey={sigla}
            name={sigla}
            stroke={cores[sigla]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
            connectNulls
            animationDuration={900}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
