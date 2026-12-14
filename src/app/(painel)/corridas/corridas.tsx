"use client";

import { useMemo } from "react";

import { Cabecalho } from "@/components/pitwall/cabecalho";
import { StatusCorridaBadge } from "@/components/pitwall/status-corrida";
import { TabelaCrud } from "@/components/crud/tabela-crud";
import type { ConfigCrud } from "@/components/crud/tipos";
import { useCircuitos } from "@/hooks/use-dados";
import { formatarData, rotuloStatus } from "@/lib/format";
import type { Corrida } from "@/lib/types";

const opcoesStatus = Object.entries(rotuloStatus).map(([valor, rotulo]) => ({ valor, rotulo }));

export function Corridas() {
  const circuitos = useCircuitos();

  const config = useMemo<ConfigCrud<Corrida>>(() => {
    const opcoesCircuitos = (circuitos.data ?? []).map((c) => ({ valor: String(c.id), rotulo: c.nome }));
    const circuito = (id: number) => circuitos.data?.find((c) => c.id === id);
    const anoAtual = new Date().getFullYear();
    return {
      recurso: "corridas",
      singular: "Corrida",
      plural: "Corridas",
      genero: "a",
      ordenacaoPadrao: "dataCorrida",
      detalhe: (c) => `/corridas/${c.id}`,
      filtros: [
        { param: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatus },
        { param: "circuitoId", rotulo: "Circuito", tipo: "select", opcoes: opcoesCircuitos },
      ],
      colunas: [
        {
          cabecalho: "Rodada",
          ordenarPor: "rodada",
          celula: (c) => (
            <span className="text-xs font-black text-muted-foreground tabular">
              {c.temporada} · R{String(c.rodada).padStart(2, "0")}
            </span>
          ),
        },
        { cabecalho: "Grande Prêmio", ordenarPor: "nome", celula: (c) => <span className="font-bold">{c.nome}</span> },
        {
          cabecalho: "Circuito",
          ordenarPor: "circuitoId",
          celula: (c) => (
            <span className="text-muted-foreground">
              {circuito(c.circuitoId)?.nome ?? `#${c.circuitoId}`}
            </span>
          ),
        },
        { cabecalho: "Data", ordenarPor: "dataCorrida", celula: (c) => formatarData(c.dataCorrida) },
        {
          cabecalho: "Voltas",
          ordenarPor: "totalVoltas",
          className: "text-right",
          celula: (c) => <span className="tabular">{c.totalVoltas}</span>,
        },
        { cabecalho: "Status", ordenarPor: "status", celula: (c) => <StatusCorridaBadge status={c.status} /> },
      ],
      campos: [
        { nome: "nome", rotulo: "Nome do GP", tipo: "texto", maxLength: 100, largo: true },
        { nome: "circuitoId", rotulo: "Circuito", tipo: "select", opcoes: opcoesCircuitos, largo: true },
        { nome: "temporada", rotulo: "Temporada", tipo: "numero", min: 1950, max: 2100, padrao: anoAtual },
        { nome: "rodada", rotulo: "Rodada", tipo: "numero", min: 1 },
        { nome: "dataCorrida", rotulo: "Data", tipo: "data" },
        { nome: "totalVoltas", rotulo: "Total de voltas", tipo: "numero", min: 1 },
        { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatus, padrao: "AGENDADA", largo: true },
      ],
      descricaoExclusao: (c) =>
        `${c.nome} será removida junto com participações, voltas e estoque de pneus vinculados.`,
    };
  }, [circuitos.data]);

  return (
    <>
      <Cabecalho
        sobretitulo="Temporada"
        titulo="Corridas"
        descricao="Corridas da temporada. Abra uma corrida para ver a análise de performance de cada piloto, a telemetria e a estratégia de pneus."
      />
      <TabelaCrud config={config} />
    </>
  );
}
