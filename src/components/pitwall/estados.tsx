import { AlertTriangle, Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function Vazio({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
      <Inbox className="size-8 text-muted-foreground" />
      <div>
        <p className="font-bold">{titulo}</p>
        {descricao && <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>}
      </div>
      {acao}
    </div>
  );
}

export function Erro({ erro, tentarDeNovo }: { erro: unknown; tentarDeNovo?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-6 py-12 text-center">
      <AlertTriangle className="size-8 text-destructive" />
      <div>
        <p className="font-bold">Box, box: algo deu errado</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">{(erro as Error)?.message ?? "Erro desconhecido"}</p>
      </div>
      {tentarDeNovo && (
        <Button variant="outline" size="sm" onClick={tentarDeNovo}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}

export function CarregandoTabela({ linhas = 6 }: { linhas?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: linhas }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}
