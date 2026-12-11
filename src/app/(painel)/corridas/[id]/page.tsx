import { Suspense } from "react";
import type { Metadata } from "next";

import { CarregandoTabela } from "@/components/pitwall/estados";
import { DetalheCorrida } from "./detalhe-corrida";

export const metadata: Metadata = { title: "Corrida" };

export default function CorridaPage({ params }: PageProps<"/corridas/[id]">) {
  return (
    <Suspense fallback={<CarregandoTabela linhas={8} />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/corridas/[id]">["params"] }) {
  const { id } = await params;
  return <DetalheCorrida id={Number(id)} />;
}
