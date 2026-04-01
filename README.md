# Financial Operations Dashboard

> Plataforma full stack para gestão de operações financeiras internas — receitas, despesas, fluxo de caixa e indicadores em tempo real.

---

## Visão Geral

O **FinOps Dashboard** é uma aplicação corporativa para controle financeiro interno. Permite que equipes financeiras registrem lançamentos, acompanhem o fluxo de caixa, monitorem despesas por centro de custo e categoria, e recebam alertas sobre vencimentos e valores críticos.

Não é um CRUD genérico. É uma ferramenta com domínio de negócio real, regras de transição de status, controle de acesso por perfil e dashboard com métricas consolidadas.

---

## Problema que Resolve

Empresas de médio porte frequentemente gerenciam operações financeiras em planilhas ou sistemas desconexos. O FinOps centraliza lançamentos, categorização, centros de custo e visibilidade financeira em uma única interface, com rastreabilidade e controle de acesso.

---

## Stack

### Backend
- **NestJS** + TypeScript — arquitetura modular, decorators, DI nativa
- **Prisma ORM** — migrations, type-safety, seeds
- **PostgreSQL** — banco relacional robusto
- **JWT** + Passport — autenticação stateless
- **Swagger/OpenAPI** — documentação automática
- **class-validator** — validação de entrada

### Frontend
- **React 18** + TypeScript + Vite
- **TanStack Query** — cache, sincronização de estado servidor
- **React Router v6** — roteamento com guards
- **Tailwind CSS** — estilização utilitária
- **Recharts** — gráficos de fluxo de caixa
- **React Hook Form** + Zod — formulários com validação
- **Zustand** — estado global de autenticação

### Infra
- **Docker** + docker-compose
- **Nginx** (frontend em produção)

---

## Arquitetura

```
backend/
├── src/
│   ├── auth/           # JWT, estratégia Passport, login
│   ├── users/          # Gestão de usuários e perfis
│   ├── accounts/       # Contas financeiras
│   ├── categories/     # Categorias por tipo (receita/despesa)
│   ├── cost-centers/   # Centros de custo
│   ├── transactions/   # Lançamentos financeiros (core)
│   ├── dashboard/      # Agregações e métricas
│   ├── common/         # Guards, decorators, filtros, DTOs base
│   └── prisma/         # PrismaService global
└── prisma/
    ├── schema.prisma
    └── seed.ts

frontend/
├── src/
│   ├── components/     # Layout, MetricCard, TransactionModal
│   ├── hooks/          # useAuth, useDashboard, useTransactions
│   ├── lib/            # api (axios), utils
│   ├── pages/          # LoginPage, DashboardPage, TransactionsPage
│   └── store/          # auth.store (Zustand)
```

---

## Funcionalidades

- Autenticação JWT com perfis: ADMIN, MANAGER, ANALYST, VIEWER
- Cadastro de contas financeiras, categorias e centros de custo
- Lançamento de receitas e despesas com validação de tipo/categoria
- Transições de status: PENDING → PAID / CANCELLED, OVERDUE → PAID
- Dashboard com: total de receitas, despesas, saldo, pendentes
- Gráfico de fluxo de caixa mensal (últimos 6 meses)
- Alertas de lançamentos vencidos e despesas de alto valor
- Listagem paginada com filtros por tipo, status e busca textual
- Resumo por categoria
- Controle de acesso por perfil em cada endpoint

---

## Regras de Negócio

- Não é possível lançar com valor negativo ou zero
- A categoria deve corresponder ao tipo do lançamento (INCOME/EXPENSE)
- Transações PAID não podem ser deletadas
- Transições de status seguem máquina de estados definida
- Operações administrativas requerem perfil ADMIN ou MANAGER
- Conta e categoria devem estar ativas para uso

---

## Rodando Localmente

### Pré-requisitos
- Node.js 20+
- Docker e Docker Compose

### Com Docker (recomendado)

```bash
cd 01-financial-operations-dashboard
docker-compose up -d
```

Aguarde os containers subirem, depois execute o seed:

```bash
docker exec finops_backend npx prisma db seed
```

Acesse:
- Frontend: http://localhost:5173
- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs

### Sem Docker

**Backend:**
```bash
cd backend
cp .env.example .env
# Edite .env com sua DATABASE_URL
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## Variáveis de Ambiente (backend)

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | Connection string PostgreSQL | — |
| `JWT_SECRET` | Chave secreta JWT | — |
| `JWT_EXPIRES_IN` | Expiração do token | `7d` |
| `PORT` | Porta do servidor | `3000` |
| `FRONTEND_URL` | URL do frontend (CORS) | `http://localhost:5173` |

---

## Endpoints Principais

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/v1/auth/login` | Autenticação |
| GET | `/api/v1/auth/me` | Usuário autenticado |
| GET | `/api/v1/dashboard/overview` | Métricas financeiras |
| GET | `/api/v1/dashboard/cash-flow` | Fluxo de caixa mensal |
| GET | `/api/v1/dashboard/alerts` | Alertas financeiros |
| GET | `/api/v1/transactions` | Listagem paginada com filtros |
| POST | `/api/v1/transactions` | Criar lançamento |
| PATCH | `/api/v1/transactions/:id/status` | Atualizar status |
| GET | `/api/v1/categories` | Listar categorias |
| GET | `/api/v1/accounts` | Listar contas |
| GET | `/api/v1/cost-centers` | Listar centros de custo |

Documentação completa: `http://localhost:3000/api/docs`

---

## Credenciais de Teste

| Perfil | Email | Senha |
|---|---|---|
| Admin | admin@finops.com | Admin@123 |
| Manager | manager@finops.com | Manager@123 |
| Analyst | analyst@finops.com | Analyst@123 |

---

## Testes

```bash
cd backend
npm test              # unit tests
npm run test:cov      # com cobertura
```

Testes cobrem: regras de negócio de transações, transições de status, validações de domínio.

---

## Decisões Técnicas

- **NestJS** escolhido pela arquitetura modular e DI nativa, adequada para APIs corporativas
- **Prisma** pelo type-safety end-to-end e migrations declarativas
- **TanStack Query** para cache inteligente e sincronização de estado servidor sem Redux
- **Zustand** para estado de auth — simples, sem boilerplate
- **Soft delete** em contas/categorias para preservar integridade referencial
- **Máquina de estados** explícita para transições de status de transações

---

## Melhorias Futuras

- Exportação de relatórios em PDF/Excel
- Notificações de vencimento por email
- Conciliação bancária via OFX
- Multi-empresa (multi-tenant)
- Aprovação de lançamentos acima de limite
- Integração com ERP via webhooks
