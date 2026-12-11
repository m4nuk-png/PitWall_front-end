"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, EVENTO_SESSAO_EXPIRADA, tokenStorage } from "@/lib/api";
import type { LoginResposta, Usuario } from "@/lib/types";

interface AuthContexto {
  usuario: Usuario | null;
  carregando: boolean;
  isAdmin: boolean;
  /** ADMIN e ENGENHEIRO podem registrar voltas e pit stops. */
  podeOperarPista: boolean;
  entrar: (email: string, senha: string) => Promise<Usuario>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<Usuario>;
  sair: () => void;
}

const Contexto = createContext<AuthContexto | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Restaura a sessão a partir do token salvo.
  useEffect(() => {
    const restaurar = tokenStorage.ler()
      ? api<Usuario>("/api/auth/me").then(setUsuario)
      : Promise.resolve();
    restaurar.catch(() => tokenStorage.limpar()).finally(() => setCarregando(false));
  }, []);

  const sair = useCallback(() => {
    tokenStorage.limpar();
    setUsuario(null);
    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);

  // A API respondeu 401 em alguma chamada: token expirado ou inválido.
  useEffect(() => {
    const aoExpirar = () => {
      if (!tokenStorage.ler()) return;
      toast.warning("Sua sessão expirou. Entre novamente.");
      sair();
    };
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
  }, [sair]);

  const entrar = useCallback(async (email: string, senha: string) => {
    const resposta = await api<LoginResposta>("/api/auth/login", {
      method: "POST",
      body: { email, senha },
      publica: true,
    });
    tokenStorage.salvar(resposta.token);
    setUsuario(resposta.usuario);
    return resposta.usuario;
  }, []);

  const cadastrar = useCallback(
    async (nome: string, email: string, senha: string) => {
      await api<Usuario>("/api/auth/cadastro", {
        method: "POST",
        body: { nome, email, senha },
        publica: true,
      });
      return entrar(email, senha);
    },
    [entrar],
  );

  const valor = useMemo<AuthContexto>(
    () => ({
      usuario,
      carregando,
      isAdmin: usuario?.perfil === "ADMIN",
      podeOperarPista: usuario?.perfil === "ADMIN" || usuario?.perfil === "ENGENHEIRO",
      entrar,
      cadastrar,
      sair,
    }),
    [usuario, carregando, entrar, cadastrar, sair],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
