import { cn } from "@/lib/utils";

export function Logo({ className, compacto = false }: { className?: string; compacto?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div className="relative grid size-9 place-items-center overflow-hidden rounded-lg bg-primary shadow-[0_0_20px_-4px_var(--primary)]">
        <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden>
          <path
            d="M3 17h6l3-10h3l-2 6h4l-6 8 2-6H8l-1 2H3z"
            fill="currentColor"
            opacity="0.95"
          />
        </svg>
        <div className="kerb absolute inset-x-0 bottom-0 h-[3px] opacity-70" />
      </div>
      {!compacto && (
        <div className="leading-none">
          <div className="text-lg font-black tracking-tight italic">
            PIT<span className="text-primary">WALL</span>
          </div>
          <div className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Performance Engineering
          </div>
        </div>
      )}
    </div>
  );
}
