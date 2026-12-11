"use client";

import { Cabecalho } from "@/components/pitwall/cabecalho";
import { TabelaCrud } from "@/components/crud/tabela-crud";
import type { ConfigCrud } from "@/components/crud/tipos";
import { formatarNumero } from "@/lib/format";
import type { Circuito } from "@/lib/types";

const config: ConfigCrud<Circuito> = {
  recurso: "circuitos",
  singular: "Circuito",
  plural: "Circuitos",
  ordenacaoPadrao: "nome",
  filtros: [{ param: "pais", rotulo: "Filtrar por país", tipo: "busca" }],
  colunas: [
    { cabecalho: "Circuito", ordenarPor: "nome", celula: (c) => <span className="font-bold">{c.nome}</span> },
    {
      cabecalho: "Local",
      ordenarPor: "pais",
      celula: (c) => (
        <span>
          {c.cidade} <span className="text-muted-foreground">· {c.pais}</span>
        </span>
      ),
    },
    {
      cabecalho: "Extensão",
      ordenarPor: "extensaoM",
      className: "text-right",
      celula: (c) => <span className="tabular">{formatarNumero(c.extensaoM / 1000, 3)} km</span>,
    },
    {
      cabecalho: "Curvas",
      ordenarPor: "numeroCurvas",
      className: "text-right",
      celula: (c) => <span className="tabular">{c.numeroCurvas}</span>,
    },
  ],
  campos: [
    { nome: "nome", rotulo: "Nome", tipo: "texto", maxLength: 80, largo: true },
    { nome: "cidade", rotulo: "Cidade", tipo: "texto", maxLength: 60 },
    { nome: "pais", rotulo: "País", tipo: "texto", maxLength: 60 },
    { nome: "extensaoM", rotulo: "Extensão (metros)", tipo: "numero", min: 1, placeholder: "4309" },
    { nome: "numeroCurvas", rotulo: "Número de curvas", tipo: "numero", min: 1 },
  ],
  descricaoExclusao: (c) => `O circuito ${c.nome} será removido. Circuitos com corridas não podem ser excluídos.`,
};

export function Circuitos() {
  return (
    <>
      <Cabecalho sobretitulo="Cadastros" titulo="Circuitos" descricao="Pistas do calendário, com extensão e número de curvas." />
      <TabelaCrud config={config} />
    </>
  );
}
