"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, BarChart3, CalendarDays, Activity, Flag, Layers, MapPin, Repeat } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Erro } from "@/components/pitwall/estados";
import { StatusCorridaBadge } from "@/components/pitwall/status-corrida";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalise, useCircuitos, useCorrida, useParticipacoes, useVoltas } from "@/hooks/use-dados";
import { corPiloto } from "@/lib/compostos";
import { formatarData, formatarNumero } from "@/lib/format";
import { AbaAnalise } from "./aba-analise";
import { AbaTelemetria } from "./aba-telemetria";
import { AbaEstrategia } from "./aba-estrategia";
import { AbaGrid } from "./aba-grid";

export function DetalheCorrida({ id }: { id: number }) {
  const corrida = useCorrida(id);
  const circuitos = useCircuitos();
  const participacoes = useParticipacoes(id, corrida.isSuccess);
  const voltas = useVoltas(id, corrida.isSuccess);
  const analise = useAnalise(corrida.isSuccess ? id : undefined);

  // Uma cor fixa por piloto, usada em todas as abas.
  const cores = useMemo(() => {
    const siglas = [...(participacoes.data ?? [])].sort((a, b) => a.pilotoId - b.pilotoId).map((p) => p.sigla);
    return Object.fromEntries(siglas.map((s, i) => [s, corPiloto(i)]));
  }, [participacoes.data]);

  if (corrida.isError) {
    return (
      <div className="space-y-4">
        <Voltar />
        <Erro erro={corrida.error} tentarDeNovo={() => corrida.refetch()} />
      </div>
    );
  }
  if (corrida.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const c = corrida.data;
  const circuito = circuitos.data?.find((x) => x.id === c.circuitoId);
  const voltasRegistradas = voltas.data?.length
    ? Math.max(...voltas.data.map((v) => v.numero))
    : 0;
  const progresso = Math.min(100, (voltasRegistradas / c.totalVoltas) * 100);

  return (
    <div className="space-y-6">
      <Voltar />
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-card via-card to-primary/10 p-6"
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-primary px-2 py-0.5 text-xs font-black text-white italic">
                R{String(c.rodada).padStart(2, "0")}
              </span>
              <span className="text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
                Temporada {c.temporada}
              </span>
              <StatusCorridaBadge status={c.status} />
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{c.nome}</h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {circuito ? `${circuito.nome}, ${circuito.cidade}` : "—"}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" /> {formatarData(c.dataCorrida)}
              </span>
              {circuito && (
                <span className="flex items-center gap-1.5">
                  <Repeat className="size-4" /> {formatarNumero(circuito.extensaoM / 1000, 3)} km · {circuito.numeroCurvas} curvas
                </span>
              )}
            </div>
          </div>
          <div className="w-full max-w-xs space-y-2">
            <div className="flex items-end justify-between">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Voltas</span>
              <span className="text-2xl font-black tabular">
                {voltasRegistradas}
                <span className="text-base text-muted-foreground">/{c.totalVoltas}</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="kerb h-full"
                initial={{ width: 0 }}
                animate={{ width: `${progresso}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </motion.section>

      <Tabs defaultValue="analise">
        <TabsList>
          <TabsTrigger value="analise">
            <BarChart3 /> Análise
          </TabsTrigger>
          <TabsTrigger value="telemetria">
            <Activity /> Telemetria
          </TabsTrigger>
          <TabsTrigger value="estrategia">
            <Layers /> Estratégia e pneus
          </TabsTrigger>
          <TabsTrigger value="grid">
            <Flag /> Grid
          </TabsTrigger>
        </TabsList>
        <TabsContent value="analise">
          <AbaAnalise analise={analise} cores={cores} />
        </TabsContent>
        <TabsContent value="telemetria">
          <AbaTelemetria corrida={c} voltas={voltas} participacoes={participacoes.data ?? []} cores={cores} voltaIdealMs={analise.data?.voltaIdealDaCorridaMs} />
        </TabsContent>
        <TabsContent value="estrategia">
          <AbaEstrategia corrida={c} voltas={voltas} participacoes={participacoes.data ?? []} />
        </TabsContent>
        <TabsContent value="grid">
          <AbaGrid corrida={c} participacoes={participacoes} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Voltar() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
      <Link href="/corridas">
        <ArrowLeft /> Corridas
      </Link>
    </Button>
  );
}
