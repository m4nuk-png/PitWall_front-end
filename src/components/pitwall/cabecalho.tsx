"use client";

import { motion } from "motion/react";

export function Cabecalho({
  sobretitulo,
  titulo,
  descricao,
  acoes,
}: {
  sobretitulo?: string;
  titulo: React.ReactNode;
  descricao?: React.ReactNode;
  acoes?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="space-y-1.5">
        {sobretitulo && (
          <p className="text-xs font-bold tracking-[0.25em] text-primary uppercase">{sobretitulo}</p>
        )}
        <h1 className="text-3xl font-black tracking-tight">{titulo}</h1>
        {descricao && <p className="max-w-2xl text-sm text-muted-foreground">{descricao}</p>}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </motion.div>
  );
}
