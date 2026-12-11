import { infoComposto } from "@/lib/compostos";
import { cn } from "@/lib/utils";

/** Pneu estilizado com a cor do composto, como nos gráficos de estratégia da TV. */
export function Pneu({
  composto,
  tamanho = "md",
  className,
}: {
  composto: string;
  tamanho?: "sm" | "md" | "lg";
  className?: string;
}) {
  const info = infoComposto(composto);
  const dim = { sm: "size-5 text-[9px] border-[3px]", md: "size-7 text-[11px] border-4", lg: "size-10 text-sm border-[5px]" }[tamanho];
  return (
    <span
      title={`${composto} · ${info.rotulo}`}
      className={cn("inline-grid shrink-0 place-items-center rounded-full bg-neutral-900 font-black text-white", dim, className)}
      style={{ borderColor: info.cor }}
    >
      {info.letra}
    </span>
  );
}

export function PneuRotulo({ composto }: { composto: string }) {
  const info = infoComposto(composto);
  return (
    <span className="inline-flex items-center gap-2">
      <Pneu composto={composto} tamanho="sm" />
      <span className="text-sm font-semibold">{info.rotulo}</span>
    </span>
  );
}
