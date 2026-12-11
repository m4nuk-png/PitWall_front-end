import { Suspense } from "react";

import { PainelShell, TelaCarregando } from "@/components/layout/painel-shell";

export default function PainelLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<TelaCarregando />}>
      <PainelShell>{children}</PainelShell>
    </Suspense>
  );
}
