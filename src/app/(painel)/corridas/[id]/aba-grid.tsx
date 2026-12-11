"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CarregandoTabela, Erro, Vazio } from "@/components/pitwall/estados";
import { useAuth } from "@/providers/auth-provider";
import type { Corrida, Participacao } from "@/lib/types";
import { NovaParticipacao } from "./nova-participacao";

export function AbaGrid({ corrida, participacoes }: { corrida: Corrida; participacoes: UseQueryResult<Participacao[]> }) {
  const { isAdmin } = useAuth();
  const lista = participacoes.data ?? [];
  const temResultado = lista.some((p) => p.posicaoFinal !== null);

  return (
    <Card className="gap-0 overflow-hidden pb-0">
      <CardHeader className="pb-4">
        <CardTitle>{temResultado ? "Resultado" : "Grid de largada"}</CardTitle>
        <CardDescription>
          {lista.length} piloto(s) inscrito(s). {temResultado ? "Ordenado pela posição final." : "Ordenado pela posição de largada."}
        </CardDescription>
        {isAdmin && (
          <CardAction>
            <NovaParticipacao corrida={corrida} participacoes={lista} />
          </CardAction>
        )}
      </CardHeader>
      {participacoes.isError ? (
        <div className="p-6"><Erro erro={participacoes.error} tentarDeNovo={() => participacoes.refetch()} /></div>
      ) : participacoes.isPending ? (
        <div className="p-6"><CarregandoTabela /></div>
      ) : !lista.length ? (
        <div className="p-6"><Vazio titulo="Grid vazio" descricao={isAdmin ? "Inscreva pilotos para montar o grid." : undefined} /></div>
      ) : (
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16">{temResultado ? "Final" : "Pos"}</TableHead>
              <TableHead>Piloto</TableHead>
              <TableHead>Equipe</TableHead>
              <TableHead className="text-right">Largada</TableHead>
              {temResultado && <TableHead className="text-right">Ganho</TableHead>}
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lista.map((p, i) => {
              const ganho = p.posicaoFinal !== null ? p.posicaoLargada - p.posicaoFinal : null;
              return (
                <motion.tr
                  key={p.pilotoId}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-muted/40"
                >
                  <TableCell>
                    <span className="inline-grid h-7 w-9 place-items-center rounded bg-muted font-black italic tabular">
                      {p.posicaoFinal ?? p.posicaoLargada}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-black tracking-wide text-primary">{p.sigla}</span>{" "}
                    <span className="font-semibold">{p.nome}</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.equipe}</TableCell>
                  <TableCell className="text-right tabular">P{p.posicaoLargada}</TableCell>
                  {temResultado && (
                    <TableCell className="text-right">
                      {ganho === null ? "—" : ganho > 0 ? (
                        <span className="inline-flex items-center gap-0.5 font-bold text-timing-green tabular"><ArrowUp className="size-3" />{ganho}</span>
                      ) : ganho < 0 ? (
                        <span className="inline-flex items-center gap-0.5 font-bold text-primary tabular"><ArrowDown className="size-3" />{-ganho}</span>
                      ) : (
                        <Minus className="ml-auto size-3 text-muted-foreground" />
                      )}
                    </TableCell>
                  )}
                  <TableCell>
                    {p.statusFinal ? (
                      <Badge variant={p.statusFinal === "CLASSIFICADO" ? "success" : "warning"}>{p.statusFinal}</Badge>
                    ) : (
                      <Badge variant="secondary">{corrida.status === "FINALIZADA" ? "—" : "Na pista"}</Badge>
                    )}
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
