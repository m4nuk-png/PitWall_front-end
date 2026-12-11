import type { Metadata } from "next";

import { Circuitos } from "./circuitos";

export const metadata: Metadata = { title: "Circuitos" };

export default function CircuitosPage() {
  return <Circuitos />;
}
