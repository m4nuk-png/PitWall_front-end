import type { Metadata } from "next";

import { Pilotos } from "./pilotos";

export const metadata: Metadata = { title: "Pilotos" };

export default function PilotosPage() {
  return <Pilotos />;
}
