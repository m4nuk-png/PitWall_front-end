"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { chaves, usePilotos } from "@/hooks/use-dados";
import { api, mensagensDeValidacao } from "@/lib/api";
import type { Corrida, Participacao } from "@/lib/types";

export function NovaParticipacao({ corrida, participacoes }: { corrida: Corrida; participacoes: Participacao[] }) {
  const queryClient = useQueryClient();
  const pilotos = usePilotos();
  const [aberto, setAberto] = useState(false);
  const [pilotoId, setPilotoId] = useState("");
  const [posicao, setPosicao] = useState("");
  const [erros, setErros] = useState<string[]>([]);

  const inscritos = new Set(participacoes.map((p) => p.pilotoId));
  const disponiveis = (pilotos.data ?? []).filter((p) => !inscritos.has(p.id));

  const inscrever = useMutation({
    mutationFn: () =>
      api(`/api/corridas/${corrida.id}/participacoes`, {
        method: "POST",
        body: { pilotoId: Number(pilotoId), posicaoLargada: Number(posicao) },
      }),
    onSuccess: () => {
      toast.success("Piloto inscrito com estoque padrão de pneus");
      queryClient.invalidateQueries({ queryKey: chaves.participacoes(corrida.id) });
      queryClient.invalidateQueries({ queryKey: chaves.pneus(corrida.id) });
      setAberto(false);
      setPilotoId("");
    },
    onError: (e) => {
      const detalhes = mensagensDeValidacao(e);
      setErros(detalhes.length ? detalhes : [(e as Error).message]);
    },
  });

  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v);
        setErros([]);
        if (v) setPosicao(String(participacoes.length + 1));
      }}
    >
      <DialogTrigger asChild>
        <Button disabled={!disponiveis.length && pilotos.isSuccess}>
          <UserPlus /> Inscrever piloto
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inscrever piloto no grid</DialogTitle>
          <DialogDescription>
            A API cria a participação e o estoque de pneus (2 jogos de cada composto e 1 de chuva) na mesma transação.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErros([]);
            inscrever.mutate();
          }}
        >
          <div className="grid grid-cols-[1fr_8rem] gap-3">
            <div className="space-y-2">
              <Label>Piloto</Label>
              <Select value={pilotoId} onValueChange={setPilotoId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {disponiveis.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      <span className="font-black">#{p.numero} {p.sigla}</span> {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="largada">Largada</Label>
              <Input id="largada" type="number" min={1} required className="tabular" value={posicao}
                onChange={(e) => setPosicao(e.target.value)} />
            </div>
          </div>
          {erros.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erros.map((m) => <li key={m}>{m}</li>)}
            </ul>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            <Button type="submit" disabled={inscrever.isPending || !pilotoId}>
              {inscrever.isPending && <Loader2 className="animate-spin" />}
              Inscrever
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
