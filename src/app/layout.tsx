import type { Metadata } from "next";
import { Geist, Geist_Mono, Titillium_Web } from "next/font/google";

import { Providers } from "@/providers/providers";
import "./globals.css";

const titillium = Titillium_Web({
  variable: "--font-titillium",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PitWall · Engenharia de Performance",
    template: "%s · PitWall",
  },
  description:
    "Painel de engenharia de F1: telemetria por volta, estratégia de pneus, volta ideal e análise de ritmo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${titillium.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
