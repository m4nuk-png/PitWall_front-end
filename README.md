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

Pré-requisito: a PitWall API rodando localmente (por padrão em `http://localhost:3000`, com o Postgres do Docker).

```bash
npm install
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se a API não estiver na porta 3000
npm run dev -- -p 3001       # a porta 3000 já é usada pela API
```

Abra <http://localhost:3001>. Entre com o usuário ADMIN definido no `.env` da API
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`) ou crie uma conta de engenheiro pela tela de cadastro.

Para gerar a versão de produção: `npm run build && npm start -- -p 3001`.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | URL base da PitWall API |

### CORS

A API já habilita CORS para qualquer origem (`app.use(cors())` em `src/app.js`),
então o front em outra porta funciona sem ajuste. O token vai no cabeçalho
`Authorization: Bearer`, sem cookies, por isso não é preciso `credentials`.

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
