"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function Kpi({
  rotulo,
  valor,
  detalhe,
  icone: Icone,
  destaque,
  carregando,
  indice = 0,
}: {
  rotulo: string;
  valor: React.ReactNode;
  detalhe?: React.ReactNode;
  icone?: LucideIcon;
  destaque?: "purple" | "green" | "yellow" | "primary";
  carregando?: boolean;
  indice?: number;
}) {
  const cor = {
    purple: "text-timing-purple",
    green: "text-timing-green",
    yellow: "text-timing-yellow",
    primary: "text-primary",
  }[destaque ?? "primary"];
  const barra = {
    purple: "bg-timing-purple",
    green: "bg-timing-green",
    yellow: "bg-timing-yellow",
    primary: "bg-primary",
  }[destaque ?? "primary"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: indice * 0.06 }}
      className="relative overflow-hidden rounded-xl border bg-card/80 p-5 backdrop-blur-sm"
    >
      <div className={cn("absolute inset-y-0 left-0 w-1", barra)} />
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{rotulo}</p>
        {Icone && <Icone className={cn("size-4", cor)} />}
      </div>
      {carregando ? (
        <Skeleton className="mt-3 h-8 w-28" />
      ) : (
        <div className={cn("mt-2 text-3xl font-black tracking-tight tabular", destaque && cor)}>{valor}</div>
      )}
      {detalhe && <div className="mt-1 text-xs text-muted-foreground">{detalhe}</div>}
    </motion.div>
  );
}
