# SIGEC — Gestão Comercial (UI + Integração API)

Sistema Integrado de Gestão Comercial para controle de estoque, PDV (ponto de
venda), pedidos de compra e análise estratégica de negócios com apoio de IA
(Gemini), integrado a uma API REST.

## Stack

- React 19 + TypeScript
- Vite 6
- React Router (HashRouter)
- Recharts (gráficos)
- Tailwind CSS (via CDN)
- Google Gemini API (`@google/genai`) para insights de negócio
- Cliente HTTP REST (`src/services/api.ts`) com suporte a JWT (`Bearer`) e fallback offline em `localStorage`

## Integração UI / API

A aplicação consome uma API REST configurada via variável de ambiente `VITE_API_URL`.

### Variáveis de ambiente (`.env.local`)

```env
GEMINI_API_KEY=sua_chave_gemini
VITE_API_URL=http://localhost:8080/api
VITE_USE_MOCK_API=false
```

- **`VITE_API_URL`**: URL base do servidor backend (padrão: `http://localhost:8080/api`).
- **`VITE_USE_MOCK_API`**: se `false`, todas as operações fazem requisições HTTP para a API REST (com fallback automático para o cache local caso o servidor esteja offline). Se `true`, opera exclusivamente em modo local (`localStorage`).

### Endpoints REST esperados pela UI

| Recurso | Método | Endpoint | Descrição |
| :--- | :--- | :--- | :--- |
| Autenticação | `POST` | `/auth/login` | Autentica usuário (`{ email, password }`) e retorna `{ user, token }` |
| Produtos | `GET` | `/products` | Lista todos os produtos |
| Produtos | `POST` | `/products` | Cadastra novo produto |
| Produtos | `PUT` | `/products/:id` | Atualiza produto existente |
| Produtos | `DELETE` | `/products/:id` | Exclui produto |
| Fornecedores | `GET` | `/suppliers` | Lista fornecedores |
| Pedidos | `GET` | `/orders` | Lista pedidos de compra |
| Pedidos | `POST` | `/orders` | Cria novo pedido de compra |
| Pedidos | `PATCH` | `/orders/:id/status` | Atualiza status do pedido (`{ status }`) |
| Vendas | `GET` | `/sales` | Lista histórico de vendas |
| Vendas | `POST` | `/sales` | Registra venda e baixa estoque |
| Usuários | `GET` | `/users` | Lista usuários |
| Usuários | `DELETE` | `/users/:id` | Remove usuário |

## Como rodar localmente

**Pré-requisito:** Node.js 18+

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env.local` e configure `VITE_API_URL` e `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env.local
   ```
3. Rode o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## Estrutura do projeto

```
src/
  main.tsx           # ponto de entrada
  App.tsx            # rotas e controle de sessão/autenticação
  types.ts           # tipos e enums compartilhados
  constants.ts       # dados de seed (demo/fallback)
  index.css          # estilos base globais
  components/
    Layout.tsx       # sidebar, cabeçalho com status da API e shell
  pages/
    Dashboard.tsx    # KPIs, gráfico de vendas, alertas e insights de IA
    Inventory.tsx    # CRUD de produtos
    Orders.tsx       # pedidos de compra a fornecedores
    Sales.tsx        # PDV e histórico de vendas
    Users.tsx        # gestão de usuários (somente Administrador)
    Backup.tsx       # exportar/restaurar dados locais em JSON
    Login.tsx        # tela de autenticação
  services/
    api.ts           # cliente HTTP REST (fetch + Bearer token + ApiError)
    db.ts            # camada de dados integrada à API com fallback local
    geminiService.ts # geração de insights via Gemini
  utils/
    format.ts        # formatação de moeda/data em pt-BR
```

## Contas de demonstração (modo local/fallback)

| Papel | Email | Senha |
| :--- | :--- | :--- |
| Administrador | `admin@sigec.com` | `123` |
| Gerente | `manager@sigec.com` | `123` |
| Vendedor | `sales@sigec.com` | `123` |
