"use client";

import { useMemo } from "react";
import { motion } from "motion/react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { infoComposto } from "@/lib/compostos";
import { formatarTempo } from "@/lib/format";
import type { Volta } from "@/lib/types";

interface Stint {
  composto: string;
  inicio: number;
  fim: number;
  melhorMs: number;
}

/** Agrupa as voltas de cada piloto em stints (sequência no mesmo composto). */
export function calcularStints(voltas: Volta[]) {
  const porPiloto = new Map<string, Volta[]>();
  for (const v of voltas) porPiloto.set(v.sigla, [...(porPiloto.get(v.sigla) ?? []), v]);
  const resultado = new Map<string, Stint[]>();
  for (const [sigla, lista] of porPiloto) {
    const ordenadas = [...lista].sort((a, b) => a.numero - b.numero);
    const stints: Stint[] = [];
    for (const v of ordenadas) {
      const atual = stints.at(-1);
      if (atual && atual.composto === v.composto && v.numero === atual.fim + 1) {
        atual.fim = v.numero;
        atual.melhorMs = Math.min(atual.melhorMs, v.tempoVoltaMs);
      } else {
        stints.push({ composto: v.composto, inicio: v.numero, fim: v.numero, melhorMs: v.tempoVoltaMs });
      }
    }
    resultado.set(sigla, stints);
  }
  return resultado;
}

/** Gráfico de estratégia de pneus no estilo das transmissões de F1. */
export function Estrategia({ voltas, totalVoltas, ordem }: { voltas: Volta[]; totalVoltas: number; ordem?: string[] }) {
  const stints = useMemo(() => calcularStints(voltas), [voltas]);
  const siglas = ordem?.filter((s) => stints.has(s)) ?? [...stints.keys()].sort();
  const marcas = Array.from({ length: Math.floor(totalVoltas / 10) + 1 }, (_, i) => i * 10).filter((m) => m > 0);

  return (
    <div className="space-y-2">
      <div className="relative ml-12 h-4 text-[10px] text-muted-foreground tabular">
        {marcas.map((m) => (
          <span key={m} className="absolute -translate-x-1/2" style={{ left: `${(m / totalVoltas) * 100}%` }}>
            {m}
          </span>
        ))}
      </div>
      {siglas.map((sigla, linha) => (
        <div key={sigla} className="flex items-center gap-3">
          <span className="w-9 text-right text-xs font-black">{sigla}</span>
          <div className="relative h-6 flex-1 rounded bg-muted/40">
            {stints.get(sigla)!.map((s, i) => {
              const info = infoComposto(s.composto);
              const largura = ((s.fim - s.inicio + 1) / totalVoltas) * 100;
              return (
                <Tooltip key={`${s.inicio}-${s.composto}`}>
                  <TooltipTrigger asChild>
                    <motion.div
                      className="absolute inset-y-0 flex cursor-default items-center justify-center overflow-hidden rounded-sm border-r-2 border-background text-[10px] font-black text-neutral-900"
                      style={{ left: `${((s.inicio - 1) / totalVoltas) * 100}%`, background: info.cor }}
                      initial={{ width: 0 }}
                      animate={{ width: `${largura}%` }}
                      transition={{ duration: 0.7, delay: linha * 0.04 + i * 0.15, ease: "easeOut" }}
                    >
                      {largura > 6 && `${s.fim - s.inicio + 1}`}
                    </motion.div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="font-bold">
                      {sigla} · {info.rotulo}
                    </div>
                    <div className="tabular">
                      Voltas {s.inicio}–{s.fim} ({s.fim - s.inicio + 1}) · melhor {formatarTempo(s.melhorMs)}
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
