"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Building2, Flag, MapPinned, Sparkles, Timer, UsersRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Cabecalho } from "@/components/pitwall/cabecalho";
import { Kpi } from "@/components/pitwall/kpi";
import { StatusCorridaBadge } from "@/components/pitwall/status-corrida";
import { Erro } from "@/components/pitwall/estados";
import { GraficoGap } from "@/components/graficos/grafico-gap";
import { DesempenhoEquipes } from "@/components/construtoras/desempenho-equipes";
import { useQueries } from "@tanstack/react-query";

import { chaves, useCircuitos, useCorridas, useTotal } from "@/hooks/use-dados";
import { api } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { formatarData, formatarGap, formatarTempo } from "@/lib/format";
import type { Analise, Corrida } from "@/lib/types";

export function Painel() {
  const { usuario } = useAuth();
  const corridas = useCorridas();
  const circuitos = useCircuitos();
  const pilotos = useTotal("pilotos");
  const equipes = useTotal("equipes");

  const lista = corridas.data ?? [];
  const aoVivo = lista.find((c) => c.status === "EM_ANDAMENTO");
  const finalizadas = lista.filter((c) => c.status === "FINALIZADA");
  const proxima = lista.find((c) => c.status === "AGENDADA");
  // Última corrida finalizada que tem telemetria registrada.
  const analises = useQueries({
    queries: finalizadas.map((c) => ({
      queryKey: chaves.analise(c.id),
      queryFn: ({ signal }: { signal: AbortSignal }) => api<Analise>(`/api/corridas/${c.id}/analise`, { signal }),
    })),
  });
  const indiceUltima = analises.findLastIndex((q) => q.data && q.data.pilotos.length > 0);
  const ultima = indiceUltima >= 0 ? finalizadas[indiceUltima] : undefined;
  const analise = {
    isPending: corridas.isPending || analises.some((q) => q.isPending),
    data: indiceUltima >= 0 ? analises[indiceUltima].data : undefined,
  };
  const nomeCircuito = (id: number) => circuitos.data?.find((c) => c.id === id);

  return (
    <>
      <Cabecalho
        sobretitulo="Visão da construtora"
        titulo={<>Bom te ver, {usuario?.nome.split(" ")[0]}.</>}
        descricao="Como as equipes e os pilotos estão rendendo: resumo da temporada, desempenho por equipe e a leitura de performance da última corrida."
      />

      {corridas.isError ? (
        <Erro erro={corridas.error} tentarDeNovo={() => corridas.refetch()} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi indice={0} rotulo="Corridas" icone={Flag} carregando={corridas.isPending}
              valor={lista.length} detalhe={`${finalizadas.length} finalizadas`} />
            <Kpi indice={1} rotulo="Pilotos" icone={UsersRound} destaque="green" carregando={pilotos.isPending}
              valor={pilotos.data} detalhe="no grid da temporada" />
            <Kpi indice={2} rotulo="Equipes" icone={Building2} destaque="yellow" carregando={equipes.isPending}
              valor={equipes.data} detalhe="construtores inscritos" />
            <Kpi indice={3} rotulo="Circuitos" icone={MapPinned} destaque="purple" carregando={circuitos.isPending}
              valor={circuitos.data?.length} detalhe="no calendário" />
          </div>

          <DesempenhoEquipes />

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="size-4 text-primary" /> Última corrida: {ultima?.nome ?? "—"}
                </CardTitle>
                <CardDescription>
                  Gap da melhor volta de cada piloto para a volta mais rápida (voltas representativas).
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analise.isPending ? (
                  <Skeleton className="h-72 w-full" />
                ) : analise.data?.pilotos.length ? (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <MiniDado rotulo="Volta mais rápida" cor="text-timing-purple"
                        valor={formatarTempo(analise.data.voltaMaisRapida?.tempoMs)}
                        detalhe={`${analise.data.voltaMaisRapida?.sigla} · volta ${analise.data.voltaMaisRapida?.volta}`} />
                      <MiniDado rotulo="Volta ideal da corrida" cor="text-timing-green"
                        valor={formatarTempo(analise.data.voltaIdealDaCorridaMs)}
                        detalhe="soma dos melhores setores" />
                      <MiniDado rotulo="Margem para o ideal" cor="text-timing-yellow"
                        valor={formatarGap((analise.data.voltaMaisRapida?.tempoMs ?? 0) - (analise.data.voltaIdealDaCorridaMs ?? 0))}
                        detalhe="tempo ainda na mesa" />
                    </div>
                    <GraficoGap pilotos={analise.data.pilotos} />
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/corridas/${ultima!.id}`}>
                        Abrir análise completa <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhuma corrida finalizada com telemetria.</p>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              {aoVivo && <CartaoAoVivo corrida={aoVivo} circuito={nomeCircuito(aoVivo.circuitoId)?.nome} />}
              <Card>
                <CardHeader>
                  <CardTitle>Calendário</CardTitle>
                  <CardDescription>
                    {proxima ? `Próxima: ${proxima.nome} em ${formatarData(proxima.dataCorrida)}` : "Temporada"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-1">
                  {corridas.isPending
                    ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)
                    : lista.map((c, i) => (
                        <motion.div key={c.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                          <Link
                            href={`/corridas/${c.id}`}
                            className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent/60"
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-xs font-black tabular">
                              R{c.rodada}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-bold">{c.nome}</div>
                              <div className="truncate text-xs text-muted-foreground">
                                {nomeCircuito(c.circuitoId)?.cidade ?? "—"} · {formatarData(c.dataCorrida)}
                              </div>
                            </div>
                            <StatusCorridaBadge status={c.status} />
                          </Link>
                        </motion.div>
                      ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MiniDado({ rotulo, valor, detalhe, cor }: { rotulo: string; valor: string; detalhe?: string; cor: string }) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{rotulo}</div>
      <div className={`mt-1 text-2xl font-black tabular ${cor}`}>{valor}</div>
      {detalhe && <div className="text-xs text-muted-foreground">{detalhe}</div>}
    </div>
  );
}

function CartaoAoVivo({ corrida, circuito }: { corrida: Corrida; circuito?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-xl border border-primary/40 bg-gradient-to-br from-primary/20 via-card to-card p-5"
    >
      <div className="kerb absolute inset-x-0 top-0 h-1" />
      <div className="flex items-center justify-between">
        <Badge variant="live">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" /> AO VIVO
        </Badge>
        <Sparkles className="size-4 text-primary" />
      </div>
      <h3 className="mt-3 text-xl font-black">{corrida.nome}</h3>
      <p className="text-sm text-muted-foreground">
        {circuito} · {corrida.totalVoltas} voltas
      </p>
      <Button asChild className="mt-4 w-full">
        <Link href={`/corridas/${corrida.id}`}>
          Acompanhar ao vivo <ArrowRight />
        </Link>
      </Button>
    </motion.div>
  );
}
