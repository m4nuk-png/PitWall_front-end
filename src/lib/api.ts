// Cliente HTTP da PitWall API.
// A URL base vem de NEXT_PUBLIC_API_URL (padrão: http://localhost:8080).
// O token JWT fica no localStorage e vai no cabeçalho Authorization: Bearer <token>.
import type { ErroApi, Pagina } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(
  /\/+$/,
  "",
);

const CHAVE_TOKEN = "pitwall.token";
export const EVENTO_SESSAO_EXPIRADA = "pitwall:sessao-expirada";

export const tokenStorage = {
  ler(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(CHAVE_TOKEN);
  },
  salvar(token: string) {
    window.localStorage.setItem(CHAVE_TOKEN, token);
  },
  limpar() {
    window.localStorage.removeItem(CHAVE_TOKEN);
  },
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public detalhes?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface Opcoes {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
  /** Rotas públicas (login, cadastro) não enviam token. */
  publica?: boolean;
}

export function montarUrl(caminho: string, query?: Query) {
  const url = new URL(`${API_URL}${caminho}`);
  for (const [chave, valor] of Object.entries(query ?? {})) {
    if (valor !== undefined && valor !== null && valor !== "") {
      url.searchParams.set(chave, String(valor));
    }
  }
  return url.toString();
}

export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { method = "GET", body, query, signal, publica } = opcoes;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = publica ? null : tokenStorage.ler();
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta: Response;
  try {
    resposta = await fetch(montarUrl(caminho, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(
      0,
      `Não foi possível conectar à API em ${API_URL}. Confira se ela está rodando (API Java: ./mvnw spring-boot:run, porta 8080).`,
    );
  }

  if (resposta.status === 204) return undefined as T;

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = dados as Partial<ErroApi> | null;
    if (resposta.status === 401 && !publica && typeof window !== "undefined") {
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }
    throw new ApiError(
      resposta.status,
      erro?.mensagem ?? `Erro ${resposta.status} ao chamar ${caminho}`,
      erro?.detalhes,
    );
  }
  return dados as T;
}

/** Busca todas as páginas de um recurso paginado (máx. 100 itens por página na API). */
export async function buscarTodas<T>(caminho: string, query: Query = {}, signal?: AbortSignal) {
  const tamanho = 100;
  const primeira = await api<Pagina<T>>(caminho, { query: { ...query, tamanho, pagina: 1 }, signal });
  if (primeira.totalPaginas <= 1) return primeira.conteudo;
  const demais = await Promise.all(
    Array.from({ length: primeira.totalPaginas - 1 }, (_, i) =>
      api<Pagina<T>>(caminho, { query: { ...query, tamanho, pagina: i + 2 }, signal }),
    ),
  );
  return [primeira, ...demais].flatMap((p) => p.conteudo);
}

/** Transforma os detalhes de validação do Zod (back-end) em mensagens legíveis. */
export function mensagensDeValidacao(erro: unknown): string[] {
  if (!(erro instanceof ApiError) || !Array.isArray(erro.detalhes)) return [];
  return erro.detalhes
    .map((d) => {
      if (typeof d === "string") return d;
      if (d && typeof d === "object") {
        const item = d as { campo?: string; mensagem?: string; message?: string; path?: unknown };
        const campo = item.campo ?? (Array.isArray(item.path) ? item.path.join(".") : undefined);
        const msg = item.mensagem ?? item.message;
        return campo && msg ? `${campo}: ${msg}` : msg;
      }
      return undefined;
    })
    .filter((m): m is string => Boolean(m));
}
