# PitWall · Front-end

Interface web do **PitWall**, uma plataforma para **construtoras de F1 acompanharem o desempenho dos
seus pilotos**. Cada equipe (no cenário atual: Mercedes, Haas e Audi, com dois pilotos cada) vê como
cada piloto rendeu em cada corrida: melhor volta, volta ideal, ritmo, consistência, desgaste de pneu e
o duelo com o companheiro de equipe.

O front-end consome a [PitWall API](https://github.com/m4nuk-png/PitWall) (Java / Spring Boot). Nenhum
dado fica fixo no front: equipes, pilotos, corridas e análises vêm todos da API. O acesso usa login com
JWT e permissões por perfil (ADMIN e ENGENHEIRO).

![Painel](docs/telas/02-painel.png)

## Sumário

1. [Relação com as entregas da disciplina](#1-relação-com-as-entregas-da-disciplina)
2. [Como rodar](#2-como-rodar)
3. [Arquitetura do front-end](#3-arquitetura-do-front-end)
4. [Autenticação e perfis](#4-autenticação-e-perfis)
5. [Consumo da API Java](#5-consumo-da-api-java)
6. [Telas](#6-telas)
7. [Estrutura de pastas](#7-estrutura-de-pastas)
8. [Tecnologias](#8-tecnologias)

---

## 1. Relação com as entregas da disciplina

O PitWall é dividido em dois repositórios:

| Repositório | Conteúdo | Entregas |
| --- | --- | --- |
| [m4nuk-png/PitWall](https://github.com/m4nuk-png/PitWall) | banco de dados (MER, DDL, DML, índices, segurança, transações) e API REST em Java | **Banco de Dados · Semanas 15 e 16** e **APIs · Semana 8** |
| **m4nuk-png/PitWall_front-end** (este) | interface web que consome a API | **complemento da entrega de APIs · Semana 8** |

Este repositório **complementa a entrega da API REST (APIs · Semana 8)**. A API já é a entrega
principal e pode ser usada sozinha pelo Swagger (`/docs`) ou pelo Postman. O front-end mostra as
mesmas regras funcionando em uma interface de verdade:

| Requisito da API (Semana 8) | Onde aparece no front-end |
| --- | --- |
| Autenticação JWT (cadastro, login, rota protegida `/me`) | telas de [login e cadastro](#61-login-e-cadastro) e a sessão do usuário |
| Perfis ADMIN e ENGENHEIRO (401 e 403) | botões escondidos por perfil, logout automático em 401 e mensagens de 403 |
| CRUD com paginação, filtros e ordenação | telas de [cadastros](#64-cadastros-pilotos-equipes-circuitos) e de [corridas](#62-corridas) |
| Regras de negócio e validação (400, 404, 409) | erros da API exibidos nos formulários e nos avisos |
| Operação transacional (pit stop e inscrição no grid) | aba [Estratégia e pneus](#633-estratégia-e-pneus) e aba [Grid](#634-grid) |
| Consulta analítica (volta ideal, ritmo, degradação) | aba [Análise](#631-análise), [desempenho do piloto](#65-desempenho-do-piloto) e painel |

O front-end roda **apenas localmente**, na porta **3001**, ao lado da API na porta **8080**.

## 2. Como rodar

| Serviço | Porta | Endereço |
| --- | --- | --- |
| PitWall API (Java / Spring Boot) | 8080 | <http://localhost:8080> (Swagger em `/docs`) |
| Front-end (este projeto) | 3001 | <http://localhost:3001> |

**Pré-requisitos:** Node.js 20 ou mais novo e a PitWall API rodando na porta 8080 com o Postgres do
Docker (veja o README do repositório da API).

```bash
npm install
cp .env.example .env.local   # já vem com NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev                  # sobe o front em http://localhost:3001
```

Abra <http://localhost:3001> e entre com o usuário ADMIN definido no `.env` da API
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`), ou crie uma conta de engenheiro na tela de cadastro.
O rodapé da tela de login mostra qual URL de API o front está usando.

> **Mudou o `.env.local`?** Pare o `npm run dev` (Ctrl+C) e rode de novo. O Next.js só lê as
> variáveis `NEXT_PUBLIC_*` ao iniciar.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | modo de desenvolvimento na porta 3001 |
| `npm run build` | gera a versão otimizada |
| `npm start` | serve a versão gerada pelo build, também na porta 3001 |
| `npm run lint` | verifica o código com ESLint |

**Variável de ambiente**

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL base da PitWall API |

## 3. Arquitetura do front-end

```
Navegador (localhost:3001)
 ├─ Next.js (App Router) ─ páginas e layouts
 │    ├─ (auth)    login e cadastro           → rotas públicas
 │    └─ (painel)  área logada                → protegida pelo PainelShell
 ├─ Providers
 │    ├─ AuthProvider   guarda o token JWT e o usuário logado
 │    └─ QueryProvider  cache das consultas (TanStack Query)
 ├─ hooks/use-dados.ts  uma consulta por recurso da API
 └─ lib/api.ts          cliente HTTP: URL base, token, erros
        │  fetch + Authorization: Bearer <token>
        ▼
PitWall API (localhost:8080) ─ Spring Boot ─ PostgreSQL
```

- **Renderização:** as páginas são componentes de cliente. Os dados vêm da API direto do navegador,
  porque o token fica no navegador.
- **Cache:** o TanStack Query guarda cada consulta por chave (`equipes`, `corrida/1/voltas`...). Depois
  de uma alteração (POST, PUT ou DELETE), só as chaves afetadas são recarregadas.
- **Componentes:** a interface segue o padrão shadcn/ui (Radix UI + Tailwind). Os gráficos usam
  Recharts e as animações usam Motion.

## 4. Autenticação e perfis

1. O **login** envia `POST /api/auth/login` com e-mail e senha. A API devolve o token JWT e os dados do
   usuário.
2. O token fica no `localStorage` e vai em todas as chamadas no cabeçalho `Authorization: Bearer`.
3. Ao abrir o site, o `AuthProvider` chama `GET /api/auth/me` para restaurar a sessão.
4. Se qualquer chamada responder **401** (token expirado ou inválido), o front encerra a sessão e
   volta para o login com um aviso.
5. O **cadastro** (`POST /api/auth/cadastro`) sempre cria um ENGENHEIRO e já faz o login em seguida.

| Ação | ADMIN | ENGENHEIRO |
| --- | :---: | :---: |
| Consultar painel, corridas, telemetria, análise e cadastros | ✓ | ✓ |
| Registrar voltas e pit stops (corrida em andamento) | ✓ | ✓ |
| Criar, editar e excluir pilotos, equipes, circuitos e corridas | ✓ | |
| Inscrever pilotos no grid | ✓ | |

O front esconde os botões que o perfil não pode usar. A API continua validando tudo e responde
**403** se alguém tentar mesmo assim.

## 5. Consumo da API Java

Todo acesso passa por [`src/lib/api.ts`](src/lib/api.ts), que monta a URL a partir de
`NEXT_PUBLIC_API_URL`, envia o token, converte o JSON e transforma as respostas de erro da API
(`status`, `mensagem`, `detalhes`) em mensagens para o usuário.

| Endpoint da API | Usado em |
| --- | --- |
| `POST /api/auth/login` · `POST /api/auth/cadastro` · `GET /api/auth/me` | login, cadastro e sessão |
| `GET/POST/PUT/DELETE /api/equipes`, `/api/pilotos`, `/api/circuitos`, `/api/corridas` | cadastros e calendário (com `pagina`, `tamanho`, `ordenarPor`, `direcao` e filtros) |
| `GET /api/compostos` | seleção de composto de pneu |
| `GET/POST /api/corridas/{id}/participacoes` | aba Grid |
| `GET/POST /api/corridas/{id}/voltas` | aba Telemetria |
| `GET /api/corridas/{id}/pneus` · `POST /api/corridas/{id}/pit-stops` | aba Estratégia e pneus |
| `GET /api/corridas/{id}/analise` | aba Análise e painel |

**CORS:** a API Java já libera `http://localhost` e `http://127.0.0.1` em qualquer porta
(`SecurityConfig.corsConfigurationSource`), então o front na 3001 funciona sem nenhum ajuste.

## 6. Telas

### 6.1 Login e cadastro

Telas públicas com o traçado animado de um circuito. O formulário mostra as mensagens de validação
da API (e-mail inválido, senha curta, e-mail já cadastrado).

![Login](docs/telas/01-login.png)

O **painel** (imagem no topo) é a primeira tela após o login. Ele mostra o total de corridas, pilotos,
equipes e circuitos e o **desempenho das equipes**: um cartão por construtora com os dois pilotos dela
na corrida mais recente (posição, melhor volta, ritmo e gap para a volta mais rápida). Abaixo ficam o
gap de todos os pilotos na última corrida e o calendário.

### 6.2 Corridas

Calendário da temporada com status (agendada, ao vivo, finalizada), filtros por status e circuito,
ordenação por coluna e paginação feita pela API. O ADMIN cria, edita e exclui corridas.

![Corridas](docs/telas/03-corridas.png)

### 6.3 Página da corrida

Cabeçalho com circuito, data, extensão e progresso de voltas, e quatro abas.

#### 6.3.1 Análise

Usa `GET /api/corridas/{id}/analise`. Mostra a volta mais rápida, a **volta ideal** (soma dos melhores
setores), o piloto mais consistente e a menor degradação. A tabela traz melhor volta, gap, setores
(roxo = melhor da corrida), volta ideal de cada piloto, tempo perdido, ritmo médio e desvio. Abaixo
ficam os gráficos de gap, ritmo x consistência e degradação por composto.

![Análise](docs/telas/04-corrida-analise.png)

#### 6.3.2 Telemetria

Gráfico do tempo de cada volta por piloto, com a volta ideal como referência, e tabela volta a volta
com setores coloridos (roxo = melhor da corrida, verde = melhor pessoal). Em corrida **em andamento**,
ADMIN e ENGENHEIRO registram voltas informando os três setores.

![Telemetria](docs/telas/05-corrida-telemetria.png)

#### 6.3.3 Estratégia e pneus

Gráfico de stints (quantas voltas cada piloto fez com cada composto) e estoque de pneus por piloto.
O **pit stop** chama a operação transacional da API: marca a volta como parada e dá baixa em um jogo
do composto escolhido. Sem pneu disponível, a API responde 409 e nada é gravado.

![Estratégia](docs/telas/06-corrida-estrategia.png)

![Pit stop](docs/telas/09-pit-stop.png)

#### 6.3.4 Grid

Grid de largada ou resultado final, com posições ganhas e perdidas e status (classificado, DNF, DSQ).
O ADMIN inscreve pilotos; a API cria a participação e o estoque de pneus na mesma transação.

![Grid](docs/telas/07-corrida-grid.png)

### 6.4 Cadastros (pilotos, equipes, circuitos)

As três telas usam o mesmo componente de tabela ([`TabelaCrud`](src/components/crud/tabela-crud.tsx)):
busca, filtros, ordenação, paginação e, para ADMIN, formulário de criação e edição e confirmação de
exclusão. Excluir um registro em uso (por exemplo, uma equipe com pilotos) mostra o erro 409 da API.

![Pilotos](docs/telas/08-pilotos.png)

### 6.5 Desempenho do piloto

Abre ao clicar em um piloto (no painel ou na lista de pilotos). Junta as análises de todas as corridas
disputadas e mostra:

- **KPIs:** corridas disputadas, melhor resultado, melhor volta e tempo médio perdido para a volta ideal.
- **Desempenho por corrida:** largada e resultado, posição pela melhor volta, gap para a P1, volta ideal,
  tempo perdido, ritmo médio, consistência e degradação de cada composto.
- **Duelo com o companheiro de equipe:** placar (ritmo médio, melhor volta, quem terminou na frente) e
  gráfico com a diferença para o companheiro em cada corrida (verde = mais rápido).

![Desempenho do piloto](docs/telas/10-piloto.png)

## 7. Estrutura de pastas

```
src/
├── app/
│   ├── (auth)/              login e cadastro
│   └── (painel)/            área logada
│       ├── painel/          visão geral
│       ├── corridas/        calendário e página da corrida ([id] com as 4 abas)
│       ├── pilotos/         lista e desempenho do piloto ([id])
│       ├── equipes/  circuitos/
│       └── layout.tsx       proteção de rota
├── components/
│   ├── ui/                  componentes base (shadcn/ui)
│   ├── crud/                tabela paginada e formulários genéricos
│   ├── graficos/            gráficos Recharts e estratégia de pneus
│   ├── layout/              sidebar, topbar e PainelShell
│   ├── pitwall/             KPIs, pneu, status e estados vazios
│   ├── construtoras/        desempenho das equipes no painel
│   ├── brand/               logo e traçado animado
│   └── auth/                campos e redirecionamento do login
├── hooks/use-dados.ts       consultas à API (TanStack Query)
├── lib/
│   ├── api.ts               cliente HTTP da API
│   ├── types.ts             tipos das respostas da API
│   ├── format.ts            formatação de tempos (1:23.456) e datas
│   └── compostos.ts         cores dos compostos de pneu
└── providers/               sessão (JWT), React Query e avisos
docs/telas/                  capturas das telas usadas neste README
```

## 8. Tecnologias

| Camada | Biblioteca |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com), tema escuro com as cores de cronometragem da F1 |
| Componentes | padrão [shadcn/ui](https://ui.shadcn.com) sobre [Radix UI](https://www.radix-ui.com) |
| Gráficos | [Recharts](https://recharts.org) |
| Animações | [Motion](https://motion.dev) (antigo framer-motion) |
| Dados | [TanStack Query](https://tanstack.com/query) |
| Ícones e avisos | [lucide-react](https://lucide.dev) e [Sonner](https://sonner.emilkowal.ski) |
