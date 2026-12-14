"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEquipes, usePilotos, useTemporada } from "@/hooks/use-dados";
import { formatarGap, formatarTempo } from "@/lib/format";

/**
 * Cartão por construtora com os pilotos dela na corrida mais recente que tem telemetria:
 * posição final, gap da melhor volta para a P1 e ritmo médio.
 */
export function DesempenhoEquipes() {
  const equipes = useEquipes();
  const pilotos = usePilotos();
  const temporada = useTemporada();

  const referencia = [...temporada.corridas].reverse().find((c) => c.analise?.pilotos.length);
  const carregando = equipes.isPending || pilotos.isPending || temporada.carregando;

  // Ordena as equipes pela melhor volta do seu piloto mais rápido.
  const cartoes = (equipes.data ?? [])
    .map((equipe) => {
      const daEquipe = (pilotos.data ?? []).filter((p) => p.equipeId === equipe.id);
      const linhas = daEquipe.map((piloto) => ({
        piloto,
        analise: referencia?.analise?.pilotos.find((x) => x.pilotoId === piloto.id),
        participacao: referencia?.participacoes.find((x) => x.pilotoId === piloto.id),
      }));
      const melhor = Math.min(...linhas.map((l) => l.analise?.gapParaMelhorMs ?? Infinity));
      return { equipe, linhas, melhor };
    })
    .sort((a, b) => a.melhor - b.melhor);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Desempenho das equipes</CardTitle>
        <CardDescription>
          {referencia
            ? `Pilotos de cada construtora em ${referencia.corrida.nome}. Equipes ordenadas pela volta mais rápida; clique em um piloto para ver todas as corridas dele.`
            : "Os números aparecem quando houver uma corrida com telemetria."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {carregando ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cartoes.map(({ equipe, linhas }, i) => (
              <motion.div
                key={equipe.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="relative overflow-hidden rounded-xl border bg-background/40"
              >
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <div>
                    <div className="font-black">{equipe.nome}</div>
                    <div className="text-xs text-muted-foreground">
                      {equipe.paisSede} · {equipe.unidadePotencia}
                    </div>
                  </div>
                  <span className="text-2xl font-black text-muted-foreground/40 italic tabular">P{i + 1}</span>
                </div>
                <div className="divide-y">
                  {linhas.length ? (
                    linhas.map(({ piloto, analise, participacao }) => (
                      <Link
                        key={piloto.id}
                        href={`/pilotos/${piloto.id}`}
                        className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent/50"
                      >
                        <span className="grid h-8 w-10 place-items-center rounded-md border-l-4 border-primary bg-muted text-sm font-black italic tabular">
                          {piloto.numero}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold">
                            <span className="text-primary">{piloto.sigla}</span> {piloto.nome}
                          </div>
                          <div className="truncate text-xs whitespace-nowrap text-muted-foreground tabular">
                            {analise
                              ? `${formatarTempo(analise.melhorVoltaMs)} · ritmo ${formatarTempo(analise.ritmoMedioMs)}`
                              : "sem telemetria"}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black tabular">
                            {participacao?.posicaoFinal ? `P${participacao.posicaoFinal}` : participacao ? `P${participacao.posicaoLargada}` : "—"}
                          </div>
                          <div className="text-[11px] text-muted-foreground tabular">
                            {analise ? formatarGap(analise.gapParaMelhorMs, "+ rápida") : ""}
                          </div>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    ))
                  ) : (
                    <p className="px-4 py-3 text-sm text-muted-foreground">Nenhum piloto cadastrado.</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
