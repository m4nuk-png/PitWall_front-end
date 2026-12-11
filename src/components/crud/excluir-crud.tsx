"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { ConfigCrud } from "./tipos";

export function ExcluirCrud<T extends { id: number }>({
  config,
  item,
  aoFechar,
}: {
  config: ConfigCrud<T>;
  item: T | null;
  aoFechar: () => void;
}) {
  const queryClient = useQueryClient();
  const excluir = useMutation({
    mutationFn: (id: number) => api<void>(`/api/${config.recurso}/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [config.recurso] });
      toast.success(`${config.singular} excluíd${config.genero ?? "o"}`);
      aoFechar();
    },
    // 409 quando há registros vinculados (ex.: equipe com pilotos).
    onError: (erro) => toast.error((erro as Error).message),
  });

  return (
    <AlertDialog open={Boolean(item)} onOpenChange={(aberto) => !aberto && aoFechar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir {config.singular.toLowerCase()}?</AlertDialogTitle>
          <AlertDialogDescription>
            {item && (config.descricaoExclusao?.(item) ?? "Essa ação não pode ser desfeita.")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <Button variant="destructive" disabled={excluir.isPending} onClick={() => item && excluir.mutate(item.id)}>
            {excluir.isPending && <Loader2 className="animate-spin" />}
            Excluir
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
