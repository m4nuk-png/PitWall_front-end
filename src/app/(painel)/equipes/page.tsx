import type { Metadata } from "next";

import { Equipes } from "./equipes";

export const metadata: Metadata = { title: "Equipes" };

export default function EquipesPage() {
  return <Equipes />;
}
