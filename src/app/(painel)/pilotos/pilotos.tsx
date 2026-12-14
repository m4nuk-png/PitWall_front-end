"use client";

import { useMemo } from "react";

import { Cabecalho } from "@/components/pitwall/cabecalho";
import { TabelaCrud } from "@/components/crud/tabela-crud";
import type { ConfigCrud } from "@/components/crud/tipos";
import { useEquipes } from "@/hooks/use-dados";
import { formatarData } from "@/lib/format";
import type { Piloto } from "@/lib/types";

function idade(dataNascimento: string) {
  const nasc = new Date(`${dataNascimento.slice(0, 10)}T00:00:00`);
  const hoje = new Date();
  let anos = hoje.getFullYear() - nasc.getFullYear();
  if (hoje < new Date(hoje.getFullYear(), nasc.getMonth(), nasc.getDate())) anos--;
  return anos;
}

export function Pilotos() {
  const equipes = useEquipes();

  const config = useMemo<ConfigCrud<Piloto>>(() => {
    const opcoesEquipes = (equipes.data ?? []).map((e) => ({ valor: String(e.id), rotulo: e.nome }));
    const nomeEquipe = (id: number) => equipes.data?.find((e) => e.id === id)?.nome ?? `#${id}`;
    return {
      recurso: "pilotos",
      singular: "Piloto",
      plural: "Pilotos",
      ordenacaoPadrao: "numero",
      detalhe: (p) => `/pilotos/${p.id}`,
      filtros: [
        { param: "nome", rotulo: "Buscar piloto", tipo: "busca" },
        { param: "equipeId", rotulo: "Equipe", tipo: "select", opcoes: opcoesEquipes },
      ],
      colunas: [
        {
          cabecalho: "Nº",
          ordenarPor: "numero",
          celula: (p) => (
            <span className="inline-grid h-8 w-10 place-items-center rounded-md border-l-4 border-primary bg-muted text-base font-black italic tabular">
              {p.numero}
            </span>
          ),
        },
        {
          cabecalho: "Piloto",
          ordenarPor: "nome",
          celula: (p) => (
            <div className="flex items-center gap-2">
              <span className="font-black tracking-wider text-primary">{p.sigla}</span>
              <span className="font-semibold">{p.nome}</span>
            </div>
          ),
        },
        { cabecalho: "Equipe", ordenarPor: "equipeId", celula: (p) => nomeEquipe(p.equipeId) },
        { cabecalho: "Nacionalidade", ordenarPor: "nacionalidade", celula: (p) => p.nacionalidade },
        {
          cabecalho: "Nascimento",
          ordenarPor: "dataNascimento",
          celula: (p) => (
            <span className="text-muted-foreground">
              {formatarData(p.dataNascimento)} · {idade(p.dataNascimento)} anos
            </span>
          ),
        },
      ],
      campos: [
        { nome: "nome", rotulo: "Nome", tipo: "texto", maxLength: 80, largo: true },
        { nome: "sigla", rotulo: "Sigla", tipo: "texto", maxLength: 3, maiusculas: true, placeholder: "LIM", dica: "3 letras maiúsculas" },
        { nome: "numero", rotulo: "Número do carro", tipo: "numero", min: 1, max: 99 },
        { nome: "equipeId", rotulo: "Equipe", tipo: "select", opcoes: opcoesEquipes },
        { nome: "nacionalidade", rotulo: "Nacionalidade", tipo: "texto", maxLength: 60 },
        { nome: "dataNascimento", rotulo: "Data de nascimento", tipo: "data", largo: true },
      ],
      descricaoExclusao: (p) =>
        `${p.nome} (#${p.numero}) será removido. Pilotos inscritos em corridas não podem ser excluídos.`,
    };
  }, [equipes.data]);

  return (
    <>
      <Cabecalho sobretitulo="Construtoras" titulo="Pilotos" descricao="Pilotos de cada equipe. Abra um piloto para ver o desempenho dele em cada corrida." />
      <TabelaCrud config={config} />
    </>
  );
}
