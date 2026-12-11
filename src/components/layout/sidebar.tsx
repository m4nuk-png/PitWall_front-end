"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { Logo } from "@/components/brand/logo";
import { NAV_ITENS } from "./nav-itens";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur lg:flex">
      <div className="px-5 py-5">
        <Logo />
      </div>
      <div className="kerb mx-5 h-1 rounded-full opacity-60" />
      <nav className="mt-6 flex flex-1 flex-col gap-1 px-3">
        {NAV_ITENS.map(({ href, rotulo, icone: Icone }) => {
          const ativo = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-sidebar-foreground/70 transition-colors hover:bg-accent/60 hover:text-foreground",
                ativo && "text-foreground",
              )}
            >
              {ativo && (
                <motion.span
                  layoutId="nav-ativo"
                  className="absolute inset-0 rounded-md bg-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              {ativo && (
                <motion.span
                  layoutId="nav-ativo-barra"
                  className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary"
                />
              )}
              <Icone className={cn("relative size-4", ativo && "text-primary")} />
              <span className="relative">{rotulo}</span>
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-lg border bg-background/40 p-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-timing-green opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-timing-green" />
          </span>
          Rádio com a API
        </div>
        <div className="mt-1 truncate tabular">{API_URL}</div>
      </div>
    </aside>
  );
}

export function NavMobile() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto border-b px-4 py-2 lg:hidden">
      {NAV_ITENS.map(({ href, rotulo, icone: Icone }) => {
        const ativo = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-muted-foreground",
              ativo && "bg-accent text-foreground",
            )}
          >
            <Icone className={cn("size-4", ativo && "text-primary")} />
            {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
