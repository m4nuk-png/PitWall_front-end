import { Logo } from "@/components/brand/logo";
import { TrackLine } from "@/components/brand/track-line";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="grid-lines relative hidden overflow-hidden border-r bg-sidebar/60 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Logo />
        <div className="relative">
          <TrackLine className="w-full max-w-xl" />
        </div>
        <div className="space-y-4">
          <h2 className="max-w-md text-4xl leading-tight font-black tracking-tight">
            Cada milésimo conta.{" "}
            <span className="text-primary">Acompanhe o desempenho dos seus pilotos corrida a corrida.</span>
          </h2>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Dado valor="Por piloto" rotulo="performance em cada corrida" />
            <Dado valor="Companheiros" rotulo="duelo dentro da equipe" />
            <Dado valor="Volta ideal" rotulo="tempo ainda na mesa" />
          </div>
        </div>
        <div className="kerb absolute inset-x-0 bottom-0 h-1.5 opacity-80" />
      </section>
      <section className="flex flex-col items-center justify-center p-6 sm:p-10">
        <Logo className="mb-10 lg:hidden" />
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </main>
  );
}

function Dado({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div>
      <div className="font-bold text-foreground">{valor}</div>
      <div className="text-xs">{rotulo}</div>
    </div>
  );
}
