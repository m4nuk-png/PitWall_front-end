"use client";

import { LogOut, ShieldCheck, Wrench } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/providers/auth-provider";
import { rotuloPerfil } from "@/lib/format";

export function Topbar() {
  const { usuario, sair, isAdmin } = useAuth();
  if (!usuario) return null;
  const iniciais = usuario.nome
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background/70 px-4 backdrop-blur-md sm:px-6">
      <Logo className="lg:hidden" compacto />
      <div className="hidden text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase lg:block">
        Central de performance da equipe · Temporada {new Date().getFullYear()}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-3 px-2">
            <div className="hidden text-right leading-tight sm:block">
              <div className="text-sm font-bold">{usuario.nome}</div>
              <div className="text-[11px] text-muted-foreground">{rotuloPerfil[usuario.perfil]}</div>
            </div>
            <div className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/50 text-xs font-black text-white">
              {iniciais}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="space-y-1">
            <div className="truncate">{usuario.email}</div>
            <Badge variant={isAdmin ? "live" : "secondary"}>
              {isAdmin ? <ShieldCheck /> : <Wrench />}
              {usuario.perfil}
            </Badge>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={sair}>
            <LogOut />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
