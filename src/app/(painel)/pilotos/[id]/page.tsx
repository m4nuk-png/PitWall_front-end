import { Suspense } from "react";
import type { Metadata } from "next";

import { CarregandoTabela } from "@/components/pitwall/estados";
import { DesempenhoPiloto } from "./desempenho-piloto";

export const metadata: Metadata = { title: "Desempenho do piloto" };

export default function PilotoPage({ params }: PageProps<"/pilotos/[id]">) {
  return (
    <Suspense fallback={<CarregandoTabela linhas={8} />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/pilotos/[id]">["params"] }) {
  const { id } = await params;
  return <DesempenhoPiloto id={Number(id)} />;
}
