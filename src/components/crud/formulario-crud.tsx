"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, mensagensDeValidacao } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { CampoFormulario, ConfigCrud } from "./tipos";

type Valores = Record<string, string>;

function valoresIniciais(campos: CampoFormulario[], item?: Record<string, unknown>): Valores {
  return Object.fromEntries(
    campos.map((c) => [c.nome, item?.[c.nome] !== undefined ? String(item[c.nome]) : c.padrao !== undefined ? String(c.padrao) : ""]),
  );
}

function converter(campos: CampoFormulario[], valores: Valores) {
  return Object.fromEntries(
    campos.map((c) => {
      const v = valores[c.nome]?.trim() ?? "";
      if (c.tipo === "numero" || (c.tipo === "select" && /^\d+$/.test(v) && c.nome.endsWith("Id"))) {
        return [c.nome, v === "" ? undefined : Number(v)];
      }
      return [c.nome, c.maiusculas ? v.toUpperCase() : v];
    }),
  );
}

export function FormularioCrud<T extends { id: number }>({
  config,
  item,
  aberto,
  aoMudar,
}: {
  config: ConfigCrud<T>;
  item?: T;
  aberto: boolean;
  aoMudar: (aberto: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [valores, setValores] = useState<Valores>(() =>
    valoresIniciais(config.campos, item as unknown as Record<string, unknown>),
  );
  const [erros, setErros] = useState<string[]>([]);
  const editando = Boolean(item);

  const salvar = useMutation({
    mutationFn: (corpo: Record<string, unknown>) =>
      api<T>(editando ? `/api/${config.recurso}/${item!.id}` : `/api/${config.recurso}`, {
        method: editando ? "PUT" : "POST",
        body: corpo,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [config.recurso] });
      toast.success(`${config.singular} ${editando ? "atualizad" : "criad"}${config.genero ?? "o"} com sucesso`);
      aoMudar(false);
    },
    onError: (erro) => {
      const detalhes = mensagensDeValidacao(erro);
      setErros(detalhes.length ? detalhes : [(erro as Error).message]);
    },
  });

  function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErros([]);
    salvar.mutate(converter(config.campos, valores));
  }

  const definir = (nome: string, valor: string) => setValores((v) => ({ ...v, [nome]: valor }));

  return (
    <Dialog open={aberto} onOpenChange={aoMudar}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar" : "Nov" + (config.genero ?? "o")} {config.singular.toLowerCase()}
          </DialogTitle>
          <DialogDescription>
            {editando ? "Altere os dados e salve. Todos os campos são enviados (PUT)." : "Preencha os dados do cadastro."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={aoEnviar} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {config.campos.map((c) => (
              <div key={c.nome} className={cn("space-y-2", c.largo && "sm:col-span-2")}>
                <Label htmlFor={`campo-${c.nome}`}>
                  {c.rotulo}
                  {c.obrigatorio !== false && <span className="text-primary">*</span>}
                </Label>
                {c.tipo === "select" ? (
                  <Select value={valores[c.nome]} onValueChange={(v) => definir(c.nome, v)} required={c.obrigatorio !== false}>
                    <SelectTrigger id={`campo-${c.nome}`}>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {c.opcoes?.map((o) => (
                        <SelectItem key={o.valor} value={o.valor}>
                          {o.rotulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={`campo-${c.nome}`}
                    type={c.tipo === "numero" ? "number" : c.tipo === "data" ? "date" : "text"}
                    value={valores[c.nome]}
                    onChange={(e) => definir(c.nome, c.maiusculas ? e.target.value.toUpperCase() : e.target.value)}
                    required={c.obrigatorio !== false}
                    min={c.min}
                    max={c.max}
                    maxLength={c.maxLength}
                    placeholder={c.placeholder}
                    className={cn(c.tipo === "numero" && "tabular")}
                  />
                )}
                {c.dica && <p className="text-xs text-muted-foreground">{c.dica}</p>}
              </div>
            ))}
          </div>
          {erros.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erros.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => aoMudar(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvar.isPending}>
              {salvar.isPending ? <Loader2 className="animate-spin" /> : <Save />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
