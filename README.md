# PitWall · Front-end

Painel web de engenharia de performance de F1 que consome a [PitWall API](https://github.com/m4nuk-png/PitWall).
Mostra telemetria volta a volta, estratégia e estoque de pneus, volta ideal, consistência e degradação,
com login por JWT e permissões por perfil (ADMIN e ENGENHEIRO).

## Stack

| Camada | Biblioteca |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com) com tema escuro próprio |
| Componentes | padrão [shadcn/ui](https://ui.shadcn.com) sobre [Radix UI](https://www.radix-ui.com) |
| Gráficos | [Recharts](https://recharts.org) |
| Animações | [Motion](https://motion.dev) (antigo framer-motion) |
| Dados | [TanStack Query](https://tanstack.com/query) |
| Ícones e avisos | [lucide-react](https://lucide.dev) e [Sonner](https://sonner.emilkowal.ski) |

## Como rodar

| Serviço | Porta | Endereço |
| --- | --- | --- |
| PitWall API (Java / Spring Boot) | 8080 | <http://localhost:8080> (Swagger em `/docs`) |
| Front-end (este projeto) | 3001 | <http://localhost:3001> |

Pré-requisito: a [PitWall API](https://github.com/m4nuk-png/PitWall) rodando na porta 8080, com o Postgres do Docker.

```bash
npm install
cp .env.example .env.local   # já vem com NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev                  # sobe o front em http://localhost:3001
```

Abra <http://localhost:3001>. Entre com o usuário ADMIN definido no `.env` da API
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`) ou crie uma conta de engenheiro pela tela de cadastro.
A tela de login mostra, no rodapé, qual URL de API o front está usando.

> **Mudou o `.env.local`?** Pare o `npm run dev` (Ctrl+C) e rode de novo. O Next.js só lê
> as variáveis `NEXT_PUBLIC_*` ao iniciar e as embute no código enviado ao navegador.

Para a versão de produção: `npm run build && npm start` (também na porta 3001).

### Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL base da PitWall API |

### CORS

A API Java já libera `http://localhost` e `http://127.0.0.1` em qualquer porta
(`SecurityConfig.corsConfigurationSource`), então o front na 3001 funciona sem ajuste.
Para um front publicado em outro domínio, informe a URL em `CORS_ORIGINS` no `.env` da API.
O token vai no cabeçalho `Authorization: Bearer`, sem cookies.

## Telas

| Rota | O que mostra |
| --- | --- |
| `/login` e `/cadastro` | acesso com JWT; o cadastro público cria sempre um ENGENHEIRO |
| `/painel` | KPIs da temporada, corrida ao vivo, calendário e gap da última corrida com telemetria |
| `/corridas` | calendário com filtros por status e circuito |
| `/corridas/[id]` | **Análise** (volta mais rápida, volta ideal, setores, ritmo x consistência, degradação), **Telemetria** (gráfico e tabela volta a volta, registro de voltas), **Estratégia e pneus** (stints, estoque, pit stop) e **Grid** (largada, resultado, inscrição) |
| `/pilotos`, `/equipes`, `/circuitos` | cadastros com busca, filtros, ordenação e paginação no servidor |

### Permissões

| Ação | ADMIN | ENGENHEIRO |
| --- | :---: | :---: |
| Consultar tudo | ✓ | ✓ |
| Registrar voltas e pit stops (corrida em andamento) | ✓ | ✓ |
| Criar, editar e excluir cadastros | ✓ | |
| Inscrever pilotos no grid | ✓ | |

O front esconde as ações que o perfil não pode fazer, e a API continua validando tudo (403).

## Estrutura

```
src/
├── app/
│   ├── (auth)/           login e cadastro
│   └── (painel)/         área logada: painel, corridas, cadastros
├── components/
│   ├── ui/               componentes base (shadcn/ui)
│   ├── crud/             tabela paginada e formulários genéricos
│   ├── graficos/         gráficos Recharts e estratégia de pneus
│   ├── layout/           sidebar, topbar e proteção de rota
│   └── pitwall/          KPIs, pneu, status e estados vazios
├── hooks/use-dados.ts    consultas TanStack Query
├── lib/                  cliente da API, tipos e formatação de tempos
└── providers/            sessão (JWT), React Query, toasts
```
