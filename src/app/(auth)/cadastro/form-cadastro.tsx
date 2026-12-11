"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Campo } from "@/components/auth/campo";
import { RedirecionarSeLogado } from "@/components/auth/redirecionar-se-logado";
import { useAuth } from "@/providers/auth-provider";
import { mensagensDeValidacao } from "@/lib/api";

export function FormCadastro() {
  const { cadastrar } = useAuth();
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erros, setErros] = useState<string[]>([]);

  async function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const senha = String(dados.get("senha"));
    if (senha !== String(dados.get("confirmacao"))) {
      setErros(["As senhas não conferem"]);
      return;
    }
    setEnviando(true);
    setErros([]);
    try {
      await cadastrar(String(dados.get("nome")), String(dados.get("email")), senha);
      toast.success("Conta criada. Você entrou como engenheiro de pista.");
      router.replace("/painel");
    } catch (err) {
      const detalhes = mensagensDeValidacao(err);
      setErros(detalhes.length ? detalhes : [(err as Error).message]);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <RedirecionarSeLogado />
      <div className="mb-8 space-y-2">
        <p className="text-xs font-bold tracking-[0.25em] text-primary uppercase">Nova credencial</p>
        <h1 className="text-3xl font-black tracking-tight">Criar conta</h1>
        <p className="text-sm text-muted-foreground">
          Toda conta nova entra com o perfil <strong>Engenheiro</strong>: consulta tudo e registra
          voltas e pit stops.
        </p>
      </div>
      <form onSubmit={aoEnviar} className="space-y-4">
        <Campo id="nome" rotulo="Nome" required minLength={2} maxLength={80} autoComplete="name" />
        <Campo id="email" rotulo="E-mail" type="email" required autoComplete="email" />
        <Campo id="senha" rotulo="Senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="mínimo 8 caracteres" />
        <Campo id="confirmacao" rotulo="Confirmar senha" type="password" required minLength={8} autoComplete="new-password" />
        {erros.length > 0 && (
          <ul role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {erros.map((m) => <li key={m}>{m}</li>)}
          </ul>
        )}
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>
          {enviando ? <Loader2 className="animate-spin" /> : <UserPlus />}
          Criar conta e entrar
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </motion.div>
  );
}
