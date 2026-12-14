"use client";

import { Cabecalho } from "@/components/pitwall/cabecalho";
import { TabelaCrud } from "@/components/crud/tabela-crud";
import type { ConfigCrud } from "@/components/crud/tipos";
import type { Equipe } from "@/lib/types";

const config: ConfigCrud<Equipe> = {
  recurso: "equipes",
  singular: "Equipe",
  plural: "Equipes",
  genero: "a",
  ordenacaoPadrao: "nome",
  filtros: [
    { param: "nome", rotulo: "Buscar por nome", tipo: "busca" },
    { param: "paisSede", rotulo: "País-sede", tipo: "busca" },
  ],
  colunas: [
    {
      cabecalho: "Equipe",
      ordenarPor: "nome",
      celula: (e) => (
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-md bg-gradient-to-br from-primary/80 to-primary/30 text-xs font-black">
            {e.nome.slice(0, 2).toUpperCase()}
          </span>
          <span className="font-bold">{e.nome}</span>
        </div>
      ),
    },
    { cabecalho: "Sede", ordenarPor: "paisSede", celula: (e) => e.paisSede },
    { cabecalho: "Chefe de equipe", ordenarPor: "chefeEquipe", celula: (e) => e.chefeEquipe },
    {
      cabecalho: "Unidade de potência",
      ordenarPor: "unidadePotencia",
      celula: (e) => <span className="text-muted-foreground">{e.unidadePotencia}</span>,
    },
  ],
  campos: [
    { nome: "nome", rotulo: "Nome", tipo: "texto", maxLength: 80, largo: true },
    { nome: "paisSede", rotulo: "País-sede", tipo: "texto", maxLength: 60 },
    { nome: "chefeEquipe", rotulo: "Chefe de equipe", tipo: "texto", maxLength: 80 },
    { nome: "unidadePotencia", rotulo: "Unidade de potência", tipo: "texto", maxLength: 60, largo: true },
  ],
  descricaoExclusao: (e) =>
    `A equipe ${e.nome} será removida. Se ela ainda tiver pilotos, a API bloqueia a exclusão.`,
};

export function Equipes() {
  return (
    <>
      <Cabecalho sobretitulo="Construtoras" titulo="Equipes" descricao="Construtoras acompanhadas na plataforma e os dados de cada equipe." />
      <TabelaCrud config={config} />
    </>
  );
}
