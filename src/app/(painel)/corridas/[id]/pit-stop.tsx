"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Loader2, Wrench } from "lucide-react";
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
import { Pneu } from "@/components/pitwall/pneu";
import { chaves } from "@/hooks/use-dados";
import { api } from "@/lib/api";
import { infoComposto } from "@/lib/compostos";
import type { Corrida, EstoquePneu, Participacao, PitStopResposta, Volta } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PitStop({
  corrida,
  participacoes,
  voltas,
  estoque,
}: {
  corrida: Corrida;
  participacoes: Participacao[];
  voltas: Volta[];
  estoque: EstoquePneu[];
}) {
  const queryClient = useQueryClient();
  const [aberto, setAberto] = useState(false);
  const [pilotoId, setPilotoId] = useState("");
  const [volta, setVolta] = useState("");
  const [compostoId, setCompostoId] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const estoquePiloto = estoque.filter((e) => e.pilotoId === Number(pilotoId));

  function escolherPiloto(id: string) {
    setPilotoId(id);
    setCompostoId(null);
    const ultima = voltas.filter((v) => v.pilotoId === Number(id)).reduce((m, v) => Math.max(m, v.numero), 0);
    setVolta(ultima ? String(ultima) : "");
  }

  const parar = useMutation({
    mutationFn: () =>
      api<PitStopResposta>(`/api/corridas/${corrida.id}/pit-stops`, {
        method: "POST",
        body: { pilotoId: Number(pilotoId), volta: Number(volta), compostoId },
      }),
    onSuccess: (r) => {
      const sigla = participacoes.find((p) => p.pilotoId === r.pilotoId)?.sigla;
      toast.success(`Box, box! ${sigla} trocou para ${infoComposto(r.compostoMontado).rotulo} na volta ${r.volta}`, {
        description: `Restam ${r.jogosRestantes} jogo(s) desse composto.`,
      });
      queryClient.invalidateQueries({ queryKey: chaves.pneus(corrida.id) });
      queryClient.invalidateQueries({ queryKey: chaves.voltas(corrida.id) });
      queryClient.invalidateQueries({ queryKey: chaves.analise(corrida.id) });
      setAberto(false);
    },
    // 409 quando não há jogos ou a volta já tem pit; 404 quando a volta não foi registrada.
    onError: (e) => setErro((e as Error).message),
  });

  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v);
        setErro(null);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Wrench /> Registrar pit stop
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="size-5 text-primary" /> Pit stop
          </DialogTitle>
          <DialogDescription>
            Marca a volta como parada e dá baixa em 1 jogo do composto escolhido, na mesma transação.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErro(null);
            parar.mutate();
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
              <Label htmlFor="volta-pit">Volta</Label>
              <Input id="volta-pit" type="number" min={1} max={corrida.totalVoltas} required className="tabular"
                value={volta} onChange={(e) => setVolta(e.target.value)} />
            </div>
          </div>
          {pilotoId && (
            <div className="space-y-2">
              <Label>Composto a montar</Label>
              <div className="grid grid-cols-5 gap-2">
                {estoquePiloto.map((e) => {
                  const esgotado = e.jogosDisponiveis === 0;
                  const ativo = compostoId === e.compostoId;
                  return (
                    <motion.button
                      key={e.compostoId}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      disabled={esgotado}
                      onClick={() => setCompostoId(e.compostoId)}
                      className={cn(
                        "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-2 transition-all disabled:cursor-not-allowed disabled:opacity-30",
                        ativo ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "hover:bg-accent",
                      )}
                    >
                      <Pneu composto={e.composto} />
                      <span className="text-[10px] font-semibold">{infoComposto(e.composto).rotulo}</span>
                      <span className="text-xs font-black tabular">{e.jogosDisponiveis}x</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
          {erro && (
            <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erro}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            <Button type="submit" disabled={parar.isPending || !pilotoId || !volta || compostoId === null}>
              {parar.isPending && <Loader2 className="animate-spin" />}
              Box, box
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
