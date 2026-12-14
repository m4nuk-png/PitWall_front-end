"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Campo } from "@/components/auth/campo";
import { RedirecionarSeLogado } from "@/components/auth/redirecionar-se-logado";
import { useAuth } from "@/providers/auth-provider";
import { API_URL } from "@/lib/api";

export function FormLogin() {
  const { entrar } = useAuth();
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setEnviando(true);
    setErro(null);
    try {
      const usuario = await entrar(String(dados.get("email")), String(dados.get("senha")));
      toast.success(`Bem-vindo à central da equipe, ${usuario.nome.split(" ")[0]}!`);
      router.replace("/painel");
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <RedirecionarSeLogado />
      <div className="mb-8 space-y-2">
        <p className="text-xs font-bold tracking-[0.25em] text-primary uppercase">Central da equipe</p>
        <h1 className="text-3xl font-black tracking-tight">Entrar no PitWall</h1>
        <p className="text-sm text-muted-foreground">
          Entre para acompanhar a performance dos pilotos da sua construtora.
        </p>
      </div>
      <form onSubmit={aoEnviar} className="space-y-4">
        <Campo id="email" rotulo="E-mail" type="email" autoComplete="email" required placeholder="voce@equipe.com" />
        <Campo id="senha" rotulo="Senha" type="password" autoComplete="current-password" required />
        {erro && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {erro}
          </p>
        )}
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>
          {enviando ? <Loader2 className="animate-spin" /> : <LogIn />}
          Entrar
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-primary hover:underline">
          Cadastre-se como engenheiro
        </Link>
      </p>
      <p className="mt-10 text-center text-[11px] text-muted-foreground/70">
        API: <span className="tabular">{API_URL}</span>
      </p>
    </motion.div>
  );
}
