"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/providers/auth-provider";

/** Quem já tem sessão não precisa ver login/cadastro. */
export function RedirecionarSeLogado() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!carregando && usuario) router.replace("/painel");
  }, [carregando, usuario, router]);
  return null;
}
