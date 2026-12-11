"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { motion } from "motion/react";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Erro, Vazio } from "@/components/pitwall/estados";
import { Pneu } from "@/components/pitwall/pneu";
import { Estrategia } from "@/components/graficos/estrategia";
import { usePneus } from "@/hooks/use-dados";
import { useAuth } from "@/providers/auth-provider";
import { COMPOSTOS } from "@/lib/compostos";
import type { Corrida, NomeComposto, Participacao, Volta } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PitStop } from "./pit-stop";

export function AbaEstrategia({
  corrida,
  voltas,
  participacoes,
}: {
  corrida: Corrida;
  voltas: UseQueryResult<Volta[]>;
  participacoes: Participacao[];
}) {
  const { podeOperarPista } = useAuth();
  const pneus = usePneus(corrida.id);
  const ordem = participacoes.map((p) => p.sigla);
  const estoque = pneus.data ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Estratégia de pneus</CardTitle>
          <CardDescription>Stints de cada piloto ao longo da corrida. Passe o mouse para ver detalhes.</CardDescription>
          <CardAction className="hidden flex-wrap gap-3 sm:flex">
            {(Object.keys(COMPOSTOS) as NomeComposto[]).map((c) => (
              <span key={c} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Pneu composto={c} tamanho="sm" /> {COMPOSTOS[c].rotulo}
              </span>
            ))}
          </CardAction>
        </CardHeader>
        <CardContent>
          {voltas.isError ? (
            <Erro erro={voltas.error} />
          ) : voltas.isPending ? (
            <Skeleton className="h-64" />
          ) : voltas.data.length ? (
            <Estrategia voltas={voltas.data} totalVoltas={corrida.totalVoltas} ordem={ordem} />
          ) : (
            <Vazio titulo="Sem stints ainda" descricao="A estratégia aparece assim que houver voltas registradas." />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estoque de pneus</CardTitle>
          <CardDescription>Jogos disponíveis por piloto. Cada pit stop dá baixa em 1 jogo.</CardDescription>
          {podeOperarPista && participacoes.length > 0 && (
            <CardAction>
              <PitStop corrida={corrida} participacoes={participacoes} voltas={voltas.data ?? []} estoque={estoque} />
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {pneus.isError ? (
            <Erro erro={pneus.error} tentarDeNovo={() => pneus.refetch()} />
          ) : pneus.isPending ? (
            <Skeleton className="h-48" />
          ) : !estoque.length ? (
            <Vazio titulo="Nenhum piloto inscrito" descricao="Inscreva pilotos na aba Grid para criar o estoque." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ordem
                .filter((s) => estoque.some((e) => e.sigla === s))
                .map((sigla, i) => (
                  <motion.div
                    key={sigla}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded-lg border bg-background/40 p-3"
                  >
                    <div className="mb-2 font-black tracking-wide">{sigla}</div>
                    <div className="flex gap-3">
                      {estoque
                        .filter((e) => e.sigla === sigla)
                        .map((e) => (
                          <div key={e.compostoId} className={cn("flex flex-col items-center gap-1", e.jogosDisponiveis === 0 && "opacity-30")}>
                            <Pneu composto={e.composto} />
                            <span className="text-xs font-black tabular">{e.jogosDisponiveis}</span>
                          </div>
                        ))}
                    </div>
                  </motion.div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
