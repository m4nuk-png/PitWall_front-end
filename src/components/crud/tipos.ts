import type { ReactNode } from "react";

export type Recurso = "equipes" | "pilotos" | "circuitos" | "corridas";

export interface Opcao {
  valor: string;
  rotulo: string;
}

export interface CampoFormulario {
  nome: string;
  rotulo: string;
  tipo: "texto" | "numero" | "data" | "select";
  opcoes?: Opcao[];
  obrigatorio?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
  placeholder?: string;
  maiusculas?: boolean;
  padrao?: string | number;
  dica?: string;
  /** Ocupa a linha inteira no formulário. */
  largo?: boolean;
}

export interface Coluna<T> {
  cabecalho: string;
  celula: (item: T) => ReactNode;
  /** Campo aceito pela API em ?ordenarPor= */
  ordenarPor?: string;
  className?: string;
}

export interface Filtro {
  param: string;
  rotulo: string;
  tipo: "busca" | "select";
  opcoes?: Opcao[];
}

export interface ConfigCrud<T extends { id: number }> {
  recurso: Recurso;
  singular: string;
  plural: string;
  genero?: "o" | "a";
  colunas: Coluna<T>[];
  campos: CampoFormulario[];
  filtros?: Filtro[];
  ordenacaoPadrao: string;
  detalhe?: (item: T) => string;
  descricaoExclusao?: (item: T) => string;
}
