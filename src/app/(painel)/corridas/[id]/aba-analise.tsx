"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Crosshair, Gauge, Timer, TrendingDown, Info } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { Kpi } from "@/components/pitwall/kpi";
import { Erro, Vazio } from "@/components/pitwall/estados";
import { Pneu } from "@/components/pitwall/pneu";
import { GraficoGap } from "@/components/graficos/grafico-gap";
import { GraficoRitmo } from "@/components/graficos/grafico-ritmo";
import { GraficoDegradacao } from "@/components/graficos/grafico-degradacao";
import { formatarGap, formatarSetor, formatarTempo } from "@/lib/format";
import type { Analise } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AbaAnalise({ analise, cores }: { analise: UseQueryResult<Analise>; cores: Record<string, string> }) {
  if (analise.isError) return <Erro erro={analise.error} tentarDeNovo={() => analise.refetch()} />;
  if (analise.isPending) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }
  const a = analise.data;
  if (!a.pilotos.length) {
    return <Vazio titulo="Sem telemetria para analisar" descricao="Registre voltas na aba Telemetria para gerar a análise de performance." />;
  }

  const p = a.pilotos;
  const melhorS = [1, 2, 3].map((n) => Math.min(...p.map((x) => x[`melhorSetor${n}Ms` as "melhorSetor1Ms"])));
  const maisConsistente = [...p].filter((x) => x.consistenciaDesvioMs !== null).sort((x, y) => x.consistenciaDesvioMs! - y.consistenciaDesvioMs!)[0];
  const degradacoes = p.flatMap((x) =>
    x.ritmoPorComposto
      .filter((r) => r.degradacaoMsPorVolta !== null && r.voltas >= 5)
      .map((r) => ({ sigla: x.sigla, composto: r.composto, valor: Number(r.degradacaoMsPorVolta) })),
  );
  const menorDegradacao = degradacoes.sort((x, y) => x.valor - y.valor)[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi indice={0} rotulo="Volta mais rápida" icone={Timer} destaque="purple"
          valor={formatarTempo(a.voltaMaisRapida?.tempoMs)}
          detalhe={`${a.voltaMaisRapida?.sigla} na volta ${a.voltaMaisRapida?.volta}`} />
        <Kpi indice={1} rotulo="Volta ideal da corrida" icone={Crosshair} destaque="green"
          valor={formatarTempo(a.voltaIdealDaCorridaMs)}
          detalhe={`S1 ${formatarSetor(melhorS[0])} · S2 ${formatarSetor(melhorS[1])} · S3 ${formatarSetor(melhorS[2])}`} />
        <Kpi indice={2} rotulo="Mais consistente" icone={Gauge} destaque="yellow"
          valor={maisConsistente?.sigla ?? "—"}
          detalhe={maisConsistente ? `desvio de ${maisConsistente.consistenciaDesvioMs} ms entre voltas` : undefined} />
        <Kpi indice={3} rotulo="Menor degradação" icone={TrendingDown}
          valor={menorDegradacao ? `${menorDegradacao.valor.toFixed(1)} ms` : "—"}
          detalhe={menorDegradacao ? `${menorDegradacao.sigla} de ${menorDegradacao.composto} (por volta de uso)` : "stints com 5+ voltas"} />
      </div>

      <Card className="gap-0 overflow-hidden pb-0">
        <CardHeader className="pb-4">
          <CardTitle>Classificação por melhor volta</CardTitle>
          <CardDescription className="flex items-center gap-1.5">
            <Info className="size-3.5" /> {a.criterio}. Roxo = melhor da corrida.
          </CardDescription>
        </CardHeader>
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12">Pos</TableHead>
              <TableHead>Piloto</TableHead>
              <TableHead className="text-right">Melhor volta</TableHead>
              <TableHead className="text-right">Gap</TableHead>
              <TableHead className="text-right">S1</TableHead>
              <TableHead className="text-right">S2</TableHead>
              <TableHead className="text-right">S3</TableHead>
              <TableHead className="text-right">
                <Dica texto="Soma dos melhores setores do piloto">Volta ideal</Dica>
              </TableHead>
              <TableHead className="text-right">
                <Dica texto="Quanto a melhor volta ficou acima da volta ideal do próprio piloto">Perdido</Dica>
              </TableHead>
              <TableHead className="text-right">Ritmo médio</TableHead>
              <TableHead className="text-right">
                <Dica texto="Desvio padrão dos tempos de volta: menor é mais constante">Desvio</Dica>
              </TableHead>
              <TableHead>Compostos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {p.map((x, i) => (
              <motion.tr
                key={x.pilotoId}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="border-b transition-colors hover:bg-muted/40"
              >
                <TableCell className="font-black tabular">{i + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span className="h-6 w-1 rounded-full" style={{ background: cores[x.sigla] }} />
                    <div>
                      <div className="font-black tracking-wide">{x.sigla}</div>
                      <div className="text-xs text-muted-foreground">{x.equipe}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className={cn("text-right font-bold tabular", i === 0 && "text-timing-purple")}>
                  {formatarTempo(x.melhorVoltaMs)}
                  <span className="ml-1 text-[10px] text-muted-foreground">V{x.melhorVoltaNumero}</span>
                </TableCell>
                <TableCell className="text-right tabular text-muted-foreground">{formatarGap(x.gapParaMelhorMs, "—")}</TableCell>
                {[x.melhorSetor1Ms, x.melhorSetor2Ms, x.melhorSetor3Ms].map((s, n) => (
                  <TableCell key={n} className={cn("text-right tabular", s === melhorS[n] ? "font-bold text-timing-purple" : "text-timing-green/90")}>
                    {formatarSetor(s)}
                  </TableCell>
                ))}
                <TableCell className="text-right tabular">{formatarTempo(x.voltaIdealMs)}</TableCell>
                <TableCell className="text-right tabular text-timing-yellow">+{formatarSetor(x.tempoPerdidoVsIdealMs)}</TableCell>
                <TableCell className="text-right tabular">{formatarTempo(x.ritmoMedioMs)}</TableCell>
                <TableCell className="text-right tabular">{x.consistenciaDesvioMs ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {x.ritmoPorComposto.map((r) => (
                      <Pneu key={r.composto} composto={r.composto} tamanho="sm" />
                    ))}
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gap para a volta mais rápida</CardTitle>
            <CardDescription>Diferença da melhor volta de cada piloto para a P1.</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoGap pilotos={p} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ritmo x consistência</CardTitle>
            <CardDescription>Mais embaixo é mais rápido; mais à esquerda é mais constante.</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoRitmo pilotos={p} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Degradação de pneu</CardTitle>
          <CardDescription>
            Inclinação da reta tempo x idade do pneu: milissegundos perdidos a cada volta de uso, por composto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GraficoDegradacao pilotos={p} />
        </CardContent>
      </Card>
    </div>
  );
}

function Dica({ texto, children }: { texto: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help underline decoration-dotted underline-offset-4">{children}</TooltipTrigger>
      <TooltipContent>{texto}</TooltipContent>
    </Tooltip>
  );
}
