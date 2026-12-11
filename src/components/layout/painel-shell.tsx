"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/providers/auth-provider";
import { NavMobile, Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** Área logada: exige sessão e monta a navegação. */
export function PainelShell({ children }: { children: React.ReactNode }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!carregando && !usuario) router.replace("/login");
  }, [carregando, usuario, router]);

  if (carregando || !usuario) return <TelaCarregando />;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <NavMobile />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function TelaCarregando() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-6">
        <Logo />
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="size-3 animate-pulse rounded-full bg-primary"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
