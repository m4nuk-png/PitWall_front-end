"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ApiError } from "@/lib/api";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [cliente] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Não insiste em erros de regra (4xx); tenta de novo só em falhas de rede/servidor.
            retry: (tentativas, erro) =>
              !(erro instanceof ApiError && erro.status >= 400 && erro.status < 500) &&
              tentativas < 2,
          },
        },
      }),
  );
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
