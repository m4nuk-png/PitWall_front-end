"use client";

import { useQuery } from "@tanstack/react-query";

import { api, buscarTodas } from "@/lib/api";
import type {
  Analise,
  Circuito,
  Composto,
  Corrida,
  Equipe,
  EstoquePneu,
  Pagina,
  Participacao,
  Piloto,
  Volta,
} from "@/lib/types";

// Chaves de cache centralizadas para invalidar depois de cada mutação.
export const chaves = {
  equipes: ["equipes"] as const,
  pilotos: ["pilotos"] as const,
  circuitos: ["circuitos"] as const,
  corridas: ["corridas"] as const,
  compostos: ["compostos"] as const,
  corrida: (id: number) => ["corrida", id] as const,
  participacoes: (id: number) => ["corrida", id, "participacoes"] as const,
  voltas: (id: number) => ["corrida", id, "voltas"] as const,
  pneus: (id: number) => ["corrida", id, "pneus"] as const,
  analise: (id: number) => ["corrida", id, "analise"] as const,
};

/** Listas completas (cadastros pequenos): usadas em selects, mapas id → nome e gráficos. */
export const useEquipes = () =>
  useQuery({ queryKey: chaves.equipes, queryFn: ({ signal }) => buscarTodas<Equipe>("/api/equipes", {}, signal) });

export const usePilotos = () =>
  useQuery({ queryKey: chaves.pilotos, queryFn: ({ signal }) => buscarTodas<Piloto>("/api/pilotos", {}, signal) });

export const useCircuitos = () =>
  useQuery({ queryKey: chaves.circuitos, queryFn: ({ signal }) => buscarTodas<Circuito>("/api/circuitos", {}, signal) });

export const useCorridas = () =>
  useQuery({ queryKey: chaves.corridas, queryFn: ({ signal }) => buscarTodas<Corrida>("/api/corridas", {}, signal) });

export const useCompostos = () =>
  useQuery({
    queryKey: chaves.compostos,
    queryFn: ({ signal }) => api<Composto[]>("/api/compostos", { signal }),
    staleTime: Infinity,
  });

export const useTotal = (recurso: string) =>
  useQuery({
    queryKey: [recurso, "total"],
    queryFn: ({ signal }) => api<Pagina<unknown>>(`/api/${recurso}`, { query: { tamanho: 1 }, signal }),
    select: (p) => p.totalElementos,
  });

export const useCorrida = (id: number) =>
  useQuery({ queryKey: chaves.corrida(id), queryFn: ({ signal }) => api<Corrida>(`/api/corridas/${id}`, { signal }) });

export const useParticipacoes = (id: number, enabled = true) =>
  useQuery({
    queryKey: chaves.participacoes(id),
    queryFn: ({ signal }) => api<Participacao[]>(`/api/corridas/${id}/participacoes`, { signal }),
    enabled,
  });

export const useVoltas = (id: number, enabled = true) =>
  useQuery({
    queryKey: chaves.voltas(id),
    queryFn: ({ signal }) => buscarTodas<Volta>(`/api/corridas/${id}/voltas`, {}, signal),
    enabled,
  });

export const usePneus = (id: number, enabled = true) =>
  useQuery({
    queryKey: chaves.pneus(id),
    queryFn: ({ signal }) => api<EstoquePneu[]>(`/api/corridas/${id}/pneus`, { signal }),
    enabled,
  });

export const useAnalise = (id: number | undefined) =>
  useQuery({
    queryKey: chaves.analise(id ?? 0),
    queryFn: ({ signal }) => api<Analise>(`/api/corridas/${id}/analise`, { signal }),
    enabled: Boolean(id),
  });
