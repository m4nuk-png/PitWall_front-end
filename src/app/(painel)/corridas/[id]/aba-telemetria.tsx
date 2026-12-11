"use client";

import { useMemo, useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Erro, Vazio } from "@/components/pitwall/estados";
import { Pneu } from "@/components/pitwall/pneu";
import { GraficoVoltas } from "@/components/graficos/grafico-voltas";
import { useAuth } from "@/providers/auth-provider";
import { formatarSetor, formatarTempo } from "@/lib/format";
import type { Corrida, Participacao, Volta } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RegistrarVolta } from "./registrar-volta";

export function AbaTelemetria({
  corrida,
  voltas,
  participacoes,
  cores,
  voltaIdealMs,
}: {
  corrida: Corrida;
  voltas: UseQueryResult<Volta[]>;
  participacoes: Participacao[];
  cores: Record<string, string>;
  voltaIdealMs?: number | null;
}) {
  const { podeOperarPista } = useAuth();
  const siglas = participacoes.map((p) => p.sigla);
  const [escolhidos, setEscolhidos] = useState<string[] | null>(null);
  const selecionados = escolhidos ?? siglas.slice(0, 4);
  const [atipicas, setAtipicas] = useState(false);
  const [pilotoTabela, setPilotoTabela] = useState<string | null>(null);
  const siglaTabela = pilotoTabela ?? siglas[0];

  const lista = useMemo(() => voltas.data ?? [], [voltas.data]);

  // Recordes de setor: roxo = melhor da corrida, verde = melhor pessoal.
  const recordes = useMemo(() => {
    const validas = lista.filter((v) => !v.pitStop && v.numero > 1);
    const geral = [1, 2, 3].map((n) => Math.min(...validas.map((v) => v[`setor${n}Ms` as "setor1Ms"])));
    const geralVolta = Math.min(...validas.map((v) => v.tempoVoltaMs));
    return { geral, geralVolta, validas };
  }, [lista]);

  const voltasPiloto = lista.filter((v) => v.sigla === siglaTabela).sort((a, b) => a.numero - b.numero);
  const validasPiloto = voltasPiloto.filter((v) => !v.pitStop && v.numero > 1);
  const pessoal = {
    setores: [1, 2, 3].map((n) => Math.min(...validasPiloto.map((v) => v[`setor${n}Ms` as "setor1Ms"]))),
    volta: Math.min(...validasPiloto.map((v) => v.tempoVoltaMs)),
  };

  function corTempo(valor: number, geral: number, pessoalMelhor: number) {
    if (valor === geral) return "text-timing-purple font-bold";
    if (valor === pessoalMelhor) return "text-timing-green font-semibold";
    return "";
  }

  function alternar(sigla: string) {
    setEscolhidos((atual) => {
      const base = atual ?? selecionados;
      return base.includes(sigla) ? base.filter((s) => s !== sigla) : [...base, sigla];
    });
  }

  if (voltas.isError) return <Erro erro={voltas.error} tentarDeNovo={() => voltas.refetch()} />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tempos de volta</CardTitle>
          <CardDescription>
            Compare o ritmo dos pilotos volta a volta. A linha roxa tracejada é a volta ideal da corrida.
          </CardDescription>
          {podeOperarPista && (
            <CardAction>
              <RegistrarVolta corrida={corrida} participacoes={participacoes} voltas={lista} />
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {siglas.map((s) => {
              const ativo = selecionados.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => alternar(s)}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black tracking-wide transition-all",
                    ativo ? "bg-accent" : "opacity-50 hover:opacity-80",
                  )}
                  style={{ borderColor: ativo ? cores[s] : undefined }}
                >
                  <span className="size-2 rounded-full" style={{ background: cores[s] }} />
                  {s}
                </button>
              );
            })}
            <span className="mx-1 h-5 w-px bg-border" />
            <Button variant="ghost" size="sm" onClick={() => setEscolhidos(siglas)}>Todos</Button>
            <Button variant="ghost" size="sm" onClick={() => setEscolhidos([])}>Limpar</Button>
            <Button variant={atipicas ? "secondary" : "ghost"} size="sm" onClick={() => setAtipicas((a) => !a)}>
              {atipicas && <Check />} Volta 1 e pit stops
            </Button>
          </div>
          {voltas.isPending ? (
            <Skeleton className="h-[360px] w-full" />
          ) : lista.length ? (
            <GraficoVoltas voltas={lista} pilotos={selecionados} cores={cores} incluirAtipicas={atipicas} voltaIdealMs={voltaIdealMs} />
          ) : (
            <Vazio
              titulo="Nenhuma volta registrada"
              descricao={corrida.status === "EM_ANDAMENTO" ? "Use “Registrar volta” para começar a telemetria." : undefined}
            />
          )}
        </CardContent>
      </Card>

      {lista.length > 0 && (
        <Card className="gap-0 overflow-hidden pb-0">
          <CardHeader className="pb-4">
            <CardTitle>Volta a volta</CardTitle>
            <CardDescription>
              <span className="text-timing-purple">Roxo</span>: melhor da corrida ·{" "}
              <span className="text-timing-green">verde</span>: melhor pessoal
            </CardDescription>
            <CardAction>
              <Select value={siglaTabela} onValueChange={setPilotoTabela}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {participacoes.map((p) => (
                    <SelectItem key={p.sigla} value={p.sigla}>
                      <span className="font-black">{p.sigla}</span> {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardAction>
          </CardHeader>
          <div className="max-h-[480px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow className="hover:bg-transparent">
                  <TableHead>Volta</TableHead>
                  <TableHead className="text-right">S1</TableHead>
                  <TableHead className="text-right">S2</TableHead>
                  <TableHead className="text-right">S3</TableHead>
                  <TableHead className="text-right">Tempo</TableHead>
                  <TableHead>Pneu</TableHead>
                  <TableHead className="text-right">Idade</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {voltasPiloto.map((v) => {
                  const atipica = v.pitStop || v.numero === 1;
                  return (
                    <TableRow key={v.id} className={cn(atipica && "text-muted-foreground")}>
                      <TableCell className="font-bold tabular">{v.numero}</TableCell>
                      {[v.setor1Ms, v.setor2Ms, v.setor3Ms].map((s, n) => (
                        <TableCell key={n} className={cn("text-right tabular", !atipica && corTempo(s, recordes.geral[n], pessoal.setores[n]))}>
                          {formatarSetor(s)}
                        </TableCell>
                      ))}
                      <TableCell className={cn("text-right tabular", !atipica && corTempo(v.tempoVoltaMs, recordes.geralVolta, pessoal.volta))}>
                        {formatarTempo(v.tempoVoltaMs)}
                      </TableCell>
                      <TableCell><Pneu composto={v.composto} tamanho="sm" /></TableCell>
                      <TableCell className="text-right tabular">{v.idadePneu}</TableCell>
                      <TableCell>
                        {v.pitStop && <Badge variant="warning">PIT</Badge>}
                        {v.numero === 1 && <Badge variant="secondary">LARGADA</Badge>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
