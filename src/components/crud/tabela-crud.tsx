"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CarregandoTabela, Erro, Vazio } from "@/components/pitwall/estados";
import { useAuth } from "@/providers/auth-provider";
import { api } from "@/lib/api";
import type { Pagina } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ExcluirCrud } from "./excluir-crud";
import { FormularioCrud } from "./formulario-crud";
import type { ConfigCrud } from "./tipos";

const TODOS = "__todos__";

function useAtrasado<T>(valor: T, ms = 300) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return atrasado;
}

/** Listagem paginada no servidor, com filtros, ordenação e ações de ADMIN. */
export function TabelaCrud<T extends { id: number }>({ config }: { config: ConfigCrud<T> }) {
  const { isAdmin } = useAuth();
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState(10);
  const [ordenarPor, setOrdenarPor] = useState(config.ordenacaoPadrao);
  const [direcao, setDirecao] = useState<"asc" | "desc">("asc");
  const [filtros, setFiltros] = useState<Record<string, string>>({});
  const filtrosAtrasados = useAtrasado(filtros);
  const [formulario, setFormulario] = useState<{ aberto: boolean; item?: T }>({ aberto: false });
  const [excluindo, setExcluindo] = useState<T | null>(null);

  const consulta = useQuery({
    queryKey: [config.recurso, "pagina", { pagina, tamanho, ordenarPor, direcao, ...filtrosAtrasados }],
    queryFn: ({ signal }) =>
      api<Pagina<T>>(`/api/${config.recurso}`, {
        query: { pagina, tamanho, ordenarPor, direcao, ...filtrosAtrasados },
        signal,
      }),
    placeholderData: keepPreviousData,
  });

  function alternarOrdem(campo: string) {
    if (ordenarPor === campo) setDirecao((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setOrdenarPor(campo);
      setDirecao("asc");
    }
    setPagina(1);
  }

  function definirFiltro(param: string, valor: string) {
    setFiltros((f) => {
      const novo = { ...f };
      if (!valor || valor === TODOS) delete novo[param];
      else novo[param] = valor;
      return novo;
    });
    setPagina(1);
  }

  const dados = consulta.data;
  const temAcoes = isAdmin || Boolean(config.detalhe);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {config.filtros?.map((f) =>
            f.tipo === "busca" ? (
              <div key={f.param} className="relative w-full sm:w-64">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={f.rotulo}
                  className="pl-9"
                  value={filtros[f.param] ?? ""}
                  onChange={(e) => definirFiltro(f.param, e.target.value)}
                />
              </div>
            ) : (
              <Select key={f.param} value={filtros[f.param] ?? TODOS} onValueChange={(v) => definirFiltro(f.param, v)}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder={f.rotulo} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TODOS}>{f.rotulo}: todos</SelectItem>
                  {f.opcoes?.map((o) => (
                    <SelectItem key={o.valor} value={o.valor}>
                      {o.rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ),
          )}
        </div>
        {isAdmin && (
          <Button onClick={() => setFormulario({ aberto: true })}>
            <Plus /> Nov{config.genero ?? "o"} {config.singular.toLowerCase()}
          </Button>
        )}
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        {consulta.isError ? (
          <div className="p-6">
            <Erro erro={consulta.error} tentarDeNovo={() => consulta.refetch()} />
          </div>
        ) : consulta.isPending ? (
          <div className="p-4">
            <CarregandoTabela />
          </div>
        ) : !dados?.conteudo.length ? (
          <div className="p-6">
            <Vazio
              titulo={`Nenhum${config.genero === "a" ? "a" : ""} ${config.singular.toLowerCase()} encontrad${config.genero ?? "o"}`}
              descricao={Object.keys(filtros).length ? "Ajuste os filtros para ver mais resultados." : undefined}
            />
          </div>
        ) : (
          <Table className={cn(consulta.isPlaceholderData && "opacity-60 transition-opacity")}>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                {config.colunas.map((c) => (
                  <TableHead key={c.cabecalho} className={c.className}>
                    {c.ordenarPor ? (
                      <button
                        type="button"
                        onClick={() => alternarOrdem(c.ordenarPor!)}
                        className="inline-flex cursor-pointer items-center gap-1 uppercase hover:text-foreground"
                      >
                        {c.cabecalho}
                        {ordenarPor === c.ordenarPor ? (
                          direcao === "asc" ? <ArrowUp className="size-3 text-primary" /> : <ArrowDown className="size-3 text-primary" />
                        ) : (
                          <ArrowUpDown className="size-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      c.cabecalho
                    )}
                  </TableHead>
                ))}
                {temAcoes && <TableHead className="w-12" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {dados.conteudo.map((item, i) => (
                  <motion.tr
                    key={item.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: i * 0.02 } }}
                    exit={{ opacity: 0 }}
                    className="border-b transition-colors hover:bg-muted/40"
                  >
                    {config.colunas.map((c) => (
                      <TableCell key={c.cabecalho} className={c.className}>
                        {c.celula(item)}
                      </TableCell>
                    ))}
                    {temAcoes && (
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          {config.detalhe && (
                            <Button asChild variant="ghost" size="icon-sm" title="Abrir">
                              <Link href={config.detalhe(item)}>
                                <ExternalLink />
                              </Link>
                            </Button>
                          )}
                          {isAdmin && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon-sm" aria-label="Ações">
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => setFormulario({ aberto: true, item })}>
                                  <Pencil /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onSelect={() => setExcluindo(item)}>
                                  <Trash2 /> Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        )}
      </Card>

      {dados && dados.totalElementos > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
          <span>
            {dados.totalElementos} {dados.totalElementos === 1 ? config.singular.toLowerCase() : config.plural.toLowerCase()} · página{" "}
            {dados.pagina} de {Math.max(1, dados.totalPaginas)}
          </span>
          <div className="flex items-center gap-2">
            <Select
              value={String(tamanho)}
              onValueChange={(v) => {
                setTamanho(Number(v));
                setPagina(1);
              }}
            >
              <SelectTrigger className="h-8 w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 20, 50].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} / página
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon-sm" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} aria-label="Página anterior">
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={pagina >= dados.totalPaginas}
              onClick={() => setPagina((p) => p + 1)}
              aria-label="Próxima página"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}

      {formulario.aberto && (
        <FormularioCrud
          key={formulario.item?.id ?? "novo"}
          config={config}
          item={formulario.item}
          aberto={formulario.aberto}
          aoMudar={(aberto) => !aberto && setFormulario({ aberto: false })}
        />
      )}
      <ExcluirCrud config={config} item={excluindo} aoFechar={() => setExcluindo(null)} />
    </div>
  );
}
