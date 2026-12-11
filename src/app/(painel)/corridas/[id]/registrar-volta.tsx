"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Timer } from "lucide-react";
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
import { PneuRotulo } from "@/components/pitwall/pneu";
import { chaves, useCompostos } from "@/hooks/use-dados";
import { api, mensagensDeValidacao } from "@/lib/api";
import { formatarTempo } from "@/lib/format";
import type { Corrida, Participacao, Volta } from "@/lib/types";

/** Converte "19.042" (segundos) ou "19042" (ms) em milissegundos. */
function paraMs(valor: string) {
  const n = Number(valor.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return NaN;
  return n < 1000 ? Math.round(n * 1000) : Math.round(n);
}

export function RegistrarVolta({
  corrida,
  participacoes,
  voltas,
}: {
  corrida: Corrida;
  participacoes: Participacao[];
  voltas: Volta[];
}) {
  const queryClient = useQueryClient();
  const compostos = useCompostos();
  const [aberto, setAberto] = useState(false);
  const [pilotoId, setPilotoId] = useState("");
  const [setores, setSetores] = useState(["", "", ""]);
  const [compostoId, setCompostoId] = useState("");
  const [idadePneu, setIdadePneu] = useState("");
  const [numero, setNumero] = useState("");
  const [erros, setErros] = useState<string[]>([]);

  // Sugere a próxima volta, o composto e a idade do pneu a partir da última volta do piloto.
  function escolherPiloto(id: string) {
    setPilotoId(id);
    const doPiloto = voltas.filter((v) => v.pilotoId === Number(id)).sort((a, b) => b.numero - a.numero);
    const ultima = doPiloto[0];
    setNumero(String((ultima?.numero ?? 0) + 1));
    if (ultima) {
      const composto = compostos.data?.find((c) => c.nome === ultima.composto);
      if (composto) setCompostoId(String(composto.id));
      setIdadePneu(String(ultima.pitStop ? 0 : ultima.idadePneu + 1));
    } else {
      setIdadePneu("0");
    }
  }

  const ms = setores.map(paraMs);
  const total = ms.every((x) => !Number.isNaN(x)) ? ms.reduce((a, b) => a + b, 0) : null;

  const registrar = useMutation({
    mutationFn: () =>
      api<Volta>(`/api/corridas/${corrida.id}/voltas`, {
        method: "POST",
        body: {
          pilotoId: Number(pilotoId),
          numero: Number(numero),
          setor1Ms: ms[0],
          setor2Ms: ms[1],
          setor3Ms: ms[2],
          compostoId: Number(compostoId),
          idadePneu: Number(idadePneu || 0),
        },
      }),
    onSuccess: (v) => {
      toast.success(`Volta ${v.numero} registrada: ${formatarTempo(v.tempoVoltaMs)}`);
      queryClient.invalidateQueries({ queryKey: chaves.voltas(corrida.id) });
      queryClient.invalidateQueries({ queryKey: chaves.analise(corrida.id) });
      setSetores(["", "", ""]);
      setNumero(String(v.numero + 1));
      setIdadePneu(String(v.idadePneu + 1));
      setErros([]);
    },
    onError: (erro) => {
      const detalhes = mensagensDeValidacao(erro);
      setErros(detalhes.length ? detalhes : [(erro as Error).message]);
    },
  });

  const aoVivo = corrida.status === "EM_ANDAMENTO";

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button disabled={!aoVivo} title={aoVivo ? undefined : "Só é possível registrar voltas em corridas em andamento"}>
          <Plus /> Registrar volta
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Timer className="size-5 text-primary" /> Registrar volta
          </DialogTitle>
          <DialogDescription>
            Informe os três setores em segundos (ex.: 19.042). O tempo total é a soma dos setores.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErros([]);
            registrar.mutate();
          }}
        >
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <div className="space-y-2">
              <Label>Piloto</Label>
              <Select value={pilotoId} onValueChange={escolherPiloto} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {participacoes.map((p) => (
                    <SelectItem key={p.pilotoId} value={String(p.pilotoId)}>
                      <span className="font-black">{p.sigla}</span> {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="numero">Volta</Label>
              <Input id="numero" type="number" min={1} max={corrida.totalVoltas} required className="tabular"
                value={numero} onChange={(e) => setNumero(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <Label htmlFor={`s${i + 1}`}>Setor {i + 1}</Label>
                <Input id={`s${i + 1}`} inputMode="decimal" required placeholder="00.000" className="tabular"
                  value={setores[i]}
                  onChange={(e) => setSetores((s) => s.map((x, j) => (j === i ? e.target.value : x)))} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <div className="space-y-2">
              <Label>Composto</Label>
              <Select value={compostoId} onValueChange={setCompostoId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {compostos.data?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      <PneuRotulo composto={c.nome} />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="idade">Idade do pneu</Label>
              <Input id="idade" type="number" min={0} className="tabular" value={idadePneu}
                onChange={(e) => setIdadePneu(e.target.value)} />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border bg-background/50 px-4 py-3">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Tempo da volta</span>
            <span className="text-2xl font-black tabular">{formatarTempo(total)}</span>
          </div>
          {erros.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erros.map((m) => <li key={m}>{m}</li>)}
            </ul>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>Fechar</Button>
            <Button type="submit" disabled={registrar.isPending || !pilotoId || !compostoId || total === null}>
              {registrar.isPending && <Loader2 className="animate-spin" />}
              Registrar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
