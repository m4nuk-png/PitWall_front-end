"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Crosshair, Flag, Gauge, Swords, Timer, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Kpi } from "@/components/pitwall/kpi";
import { Erro, Vazio } from "@/components/pitwall/estados";
import { Pneu } from "@/components/pitwall/pneu";
import { StatusCorridaBadge } from "@/components/pitwall/status-corrida";
import { useEquipes, usePiloto, usePilotos, useTemporada } from "@/hooks/use-dados";
import { formatarGap, formatarSetor, formatarTempo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { GraficoDuelo } from "./grafico-duelo";

export function DesempenhoPiloto({ id }: { id: number }) {
  const piloto = usePiloto(id);
  const pilotos = usePilotos();
  const equipes = useEquipes();
  const temporada = useTemporada();

  if (piloto.isError) {
    return (
      <div className="space-y-4">
        <Voltar />
        <Erro erro={piloto.error} tentarDeNovo={() => piloto.refetch()} />
      </div>
    );
  }
  if (piloto.isPending || temporada.carregando) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const p = piloto.data;
  const equipe = equipes.data?.find((e) => e.id === p.equipeId);
  const companheiro = pilotos.data?.find((x) => x.equipeId === p.equipeId && x.id !== p.id);

  // Uma linha por corrida em que o piloto está inscrito.
  const corridas = temporada.corridas
    .map(({ corrida, participacoes, analise }) => {
      const participacao = participacoes.find((x) => x.pilotoId === p.id);
      if (!participacao) return null;
      const indice = analise?.pilotos.findIndex((x) => x.pilotoId === p.id) ?? -1;
      const desempenho = indice >= 0 ? analise!.pilotos[indice] : undefined;
      const doCompanheiro = companheiro ? analise?.pilotos.find((x) => x.pilotoId === companheiro.id) : undefined;
      const participacaoCompanheiro = companheiro ? participacoes.find((x) => x.pilotoId === companheiro.id) : undefined;
      return {
        corrida,
        participacao,
        desempenho,
        posicaoMelhorVolta: indice >= 0 ? indice + 1 : null,
        totalPilotos: analise?.pilotos.length ?? 0,
        doCompanheiro,
        participacaoCompanheiro,
      };
    })
    .filter((x) => x !== null);

  const comDados = corridas.filter((c) => c.desempenho);
  const resultados = corridas.map((c) => c.participacao.posicaoFinal).filter((x): x is number => x !== null);
  const melhorVolta = comDados.reduce<(typeof comDados)[number] | null>(
    (m, c) => (!m || c.desempenho!.melhorVoltaMs < m.desempenho!.melhorVoltaMs ? c : m),
    null,
  );
  const mediaPerdido = comDados.length
    ? Math.round(comDados.reduce((s, c) => s + c.desempenho!.tempoPerdidoVsIdealMs, 0) / comDados.length)
    : null;

  // Duelo interno: em quantas corridas o piloto teve ritmo médio melhor que o companheiro.
  const duelos = comDados.filter((c) => c.doCompanheiro);
  const vitoriasRitmo = duelos.filter((c) => c.desempenho!.ritmoMedioMs < c.doCompanheiro!.ritmoMedioMs).length;

  return (
    <div className="space-y-6">
      <Voltar />
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-card via-card to-primary/10 p-6"
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid size-24 shrink-0 place-items-center rounded-2xl border-l-8 border-primary bg-muted text-5xl font-black italic tabular">
            {p.numero}
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.25em] text-primary uppercase">{equipe?.nome ?? "Equipe"}</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              <span className="text-primary">{p.sigla}</span> {p.nome}
            </h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span>{p.nacionalidade}</span>
              {equipe && <span>Motor {equipe.unidadePotencia}</span>}
              {companheiro && (
                <Link href={`/pilotos/${companheiro.id}`} className="hover:text-foreground">
                  Companheiro de equipe: <strong className="text-foreground">{companheiro.sigla}</strong> {companheiro.nome}
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {temporada.erro ? (
        <Erro erro={temporada.erro} />
      ) : !corridas.length ? (
        <Vazio titulo="Sem corridas disputadas" descricao="Este piloto ainda não foi inscrito em nenhuma corrida iniciada." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi indice={0} rotulo="Corridas" icone={Flag} valor={corridas.length}
              detalhe={`${comDados.length} com telemetria`} />
            <Kpi indice={1} rotulo="Melhor resultado" icone={Trophy} destaque="yellow"
              valor={resultados.length ? `P${Math.min(...resultados)}` : "—"}
              detalhe={resultados.length ? "posição final" : "nenhuma corrida finalizada"} />
            <Kpi indice={2} rotulo="Melhor volta" icone={Timer} destaque="purple"
              valor={formatarTempo(melhorVolta?.desempenho?.melhorVoltaMs)}
              detalhe={melhorVolta ? melhorVolta.corrida.nome : undefined} />
            <Kpi indice={3} rotulo="Perdido vs. volta ideal" icone={Crosshair} destaque="green"
              valor={mediaPerdido !== null ? `+${formatarSetor(mediaPerdido)}` : "—"}
              detalhe="média por corrida (s)" />
          </div>

          <Card className="gap-0 overflow-hidden pb-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Gauge className="size-4 text-primary" /> Desempenho por corrida
              </CardTitle>
              <CardDescription>
                Voltas representativas (sem a volta 1 e sem voltas de pit stop). “Rank” é a posição pela melhor volta.
              </CardDescription>
            </CardHeader>
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent">
                  <TableHead>Corrida</TableHead>
                  <TableHead className="text-right">Largada</TableHead>
                  <TableHead className="text-right">Final</TableHead>
                  <TableHead className="text-right">Rank</TableHead>
                  <TableHead className="text-right">Melhor volta</TableHead>
                  <TableHead className="text-right">Gap P1</TableHead>
                  <TableHead className="text-right">Volta ideal</TableHead>
                  <TableHead className="text-right">Perdido</TableHead>
                  <TableHead className="text-right">Ritmo médio</TableHead>
                  <TableHead className="text-right">Desvio</TableHead>
                  <TableHead>Degradação</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {corridas.map(({ corrida, participacao, desempenho: d, posicaoMelhorVolta, totalPilotos }) => (
                  <TableRow key={corrida.id}>
                    <TableCell>
                      <div className="font-bold">{corrida.nome}</div>
                      <div className="mt-0.5"><StatusCorridaBadge status={corrida.status} /></div>
                    </TableCell>
                    <TableCell className="text-right tabular">P{participacao.posicaoLargada}</TableCell>
                    <TableCell className="text-right tabular">
                      {participacao.posicaoFinal ? `P${participacao.posicaoFinal}` : participacao.statusFinal ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular">
                      {posicaoMelhorVolta ? `${posicaoMelhorVolta}/${totalPilotos}` : "—"}
                    </TableCell>
                    <TableCell className={cn("text-right font-bold tabular", d?.gapParaMelhorMs === 0 && "text-timing-purple")}>
                      {formatarTempo(d?.melhorVoltaMs)}
                    </TableCell>
                    <TableCell className="text-right tabular text-muted-foreground">
                      {d ? formatarGap(d.gapParaMelhorMs, "P1") : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular">{formatarTempo(d?.voltaIdealMs)}</TableCell>
                    <TableCell className="text-right tabular text-timing-yellow">
                      {d ? `+${formatarSetor(d.tempoPerdidoVsIdealMs)}` : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular">{formatarTempo(d?.ritmoMedioMs)}</TableCell>
                    <TableCell className="text-right tabular">{d?.consistenciaDesvioMs ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex gap-3">
                        {d?.ritmoPorComposto.map((r) => (
                          <span key={r.composto} className="flex items-center gap-1 text-xs tabular">
                            <Pneu composto={r.composto} tamanho="sm" />
                            {r.degradacaoMsPorVolta !== null ? `${Number(r.degradacaoMsPorVolta).toFixed(1)}ms` : "—"}
                          </span>
                        )) ?? "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button asChild variant="ghost" size="icon-sm" title="Abrir corrida">
                        <Link href={`/corridas/${corrida.id}`}><ArrowRight /></Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {companheiro && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Swords className="size-4 text-primary" /> Duelo com {companheiro.sigla}
                </CardTitle>
                <CardDescription>
                  Diferença de {p.sigla} para {companheiro.sigla} em cada corrida (barra forte: ritmo médio; clara: melhor volta).
                  Abaixo de zero, em verde, {p.sigla} foi mais rápido.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Placar rotulo="Ritmo médio melhor" valor={`${vitoriasRitmo} x ${duelos.length - vitoriasRitmo}`} />
                  <Placar
                    rotulo="Melhor volta mais rápida"
                    valor={`${duelos.filter((c) => c.desempenho!.melhorVoltaMs < c.doCompanheiro!.melhorVoltaMs).length} x ${duelos.filter((c) => c.desempenho!.melhorVoltaMs > c.doCompanheiro!.melhorVoltaMs).length}`}
                  />
                  <Placar
                    rotulo="Terminou na frente"
                    valor={`${corridas.filter((c) => c.participacao.posicaoFinal && c.participacaoCompanheiro?.posicaoFinal && c.participacao.posicaoFinal < c.participacaoCompanheiro.posicaoFinal).length} x ${corridas.filter((c) => c.participacao.posicaoFinal && c.participacaoCompanheiro?.posicaoFinal && c.participacao.posicaoFinal > c.participacaoCompanheiro.posicaoFinal).length}`}
                  />
                </div>
                {duelos.length ? (
                  <GraficoDuelo
                    dados={duelos.map((c) => ({
                      corrida: c.corrida.nome.replace(/^GP (de |da |do |dos |das )?/, ""),
                      ritmo: c.desempenho!.ritmoMedioMs - c.doCompanheiro!.ritmoMedioMs,
                      melhorVolta: c.desempenho!.melhorVoltaMs - c.doCompanheiro!.melhorVoltaMs,
                    }))}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">Ainda não há corridas com telemetria dos dois pilotos.</p>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Placar({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{rotulo}</div>
      <div className="mt-1 text-2xl font-black tabular">{valor}</div>
    </div>
  );
}

function Voltar() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
      <Link href="/pilotos">
        <ArrowLeft /> Pilotos
      </Link>
    </Button>
  );
}

