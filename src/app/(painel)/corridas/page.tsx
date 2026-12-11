import type { Metadata } from "next";

import { Corridas } from "./corridas";

export const metadata: Metadata = { title: "Corridas" };

export default function CorridasPage() {
  return <Corridas />;
}
