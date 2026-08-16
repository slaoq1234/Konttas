# API de Vendas Escolares

API REST em **Node.js + Express + Prisma + PostgreSQL** para o sistema de
salas/empresas/produtos/vendas usado pelo frontend React (substitui a API
simulada em memória do protótipo).

> **Importante:** o banco de dados PostgreSQL (Supabase) já existe e foi
> criado manualmente com o script SQL fornecido. Esta API **não cria banco,
> não cria tabelas e não roda migrations** — ela apenas se conecta ao banco
> existente através do Prisma.

---

## 1. Tecnologias

| Camada         | Tecnologia   |
|----------------|--------------|
| Runtime        | Node.js      |
| Framework HTTP | Express.js   |
| Banco          | PostgreSQL (Supabase) |
| ORM            | Prisma       |
| Autenticação   | JWT          |
| Senhas         | bcrypt       |
| Variáveis de ambiente | dotenv |

## 2. Estrutura de pastas

```
src/
  app.js                  # configuração do Express (middlewares, rotas)
  server.js               # ponto de entrada (testa conexão e sobe o servidor)
  config/
    database.js           # instância única do Prisma Client + teste de conexão
  controllers/             # recebem req/res, chamam os services
  services/                 # regras de negócio + acesso ao Prisma
  routes/                    # definição das rotas Express
  middlewares/
    auth.middleware.js      # valida o JWT e popula req.user
    role.middleware.js      # restringe rotas por tipo de usuário
    error.middleware.js     # tratamento global de erros
  utils/
    jwt.js, password.js, generateRoomCode.js, period.js
    serializers.js          # converte BigInt/Decimal do Prisma em number
    AppError.js, asyncHandler.js
prisma/
  schema.prisma            # espelha as tabelas já existentes no Postgres
.env.example
```

**Fluxo de uma requisição:** rota → controller (valida entrada básica) →
service (regra de negócio + Prisma) → controller devolve JSON.

## 3. Instalação

```bash
npm install
```

## 4. Configuração do `.env`

Copie o exemplo e preencha com os dados reais do seu banco Supabase:

```bash
cp .env.example .env
```

```env
DATABASE_URL=postgresql://usuario:senha@host:5432/nome_do_banco?schema=public
JWT_SECRET=uma-chave-bem-grande-e-aleatoria
JWT_EXPIRES_IN=7d
PORT=3000
```

A `DATABASE_URL` é o que o Prisma realmente usa para conectar. No Supabase
você encontra essa string em *Project Settings → Database → Connection string*.

**Nunca** faça commit do arquivo `.env` (já está no `.gitignore`).

## 5. Prisma

O `prisma/schema.prisma` já está escrito para bater exatamente com as
tabelas/colunas do script SQL que você rodou no Supabase (`salas`,
`empresas`, `usuarios`, `produtos`, `vendas`).

Gere o Prisma Client (necessário sempre que o schema mudar ou após o
`npm install`):

```bash
npx prisma generate
```

**Não rode** `npx prisma migrate` nem `npx prisma db push` — as tabelas já
existem e essa API não deve alterá-las.

## 6. Rodando a API

```bash
npm run dev     # desenvolvimento, com nodemon
npm start       # produção
```

Ao iniciar, o servidor testa a conexão com o Postgres e mostra uma mensagem
clara no terminal caso a `DATABASE_URL` esteja incorreta.

Teste rápido:

```bash
curl http://localhost:3000/api/health
```

## 7. Autenticação (JWT)

1. `POST /api/auth/login` (aluno) ou `POST /api/auth/login/professora`
   (professora) retornam um `token`.
2. Envie esse token nas rotas protegidas via header:
   ```
   Authorization: Bearer SEU_TOKEN_AQUI
   ```
3. O payload do JWT contém `{ id, tipo, empresaId }`, usado pelos
   middlewares `auth.middleware.js` e `role.middleware.js` para autorizar
   cada requisição.

## 8. Endpoints

Todas as respostas seguem o formato:

```json
{ "sucesso": true, "dados": { ... } }
```

Em caso de erro:

```json
{ "sucesso": false, "mensagem": "Descrição do erro" }
```

Códigos HTTP usados: `400` (dados inválidos), `401` (não autenticado),
`403` (sem permissão), `404` (não encontrado), `409` (conflito, ex.: código
ou nome duplicado), `500` (erro interno).

### Autenticação

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | Público | Login do aluno/líder (nome + senha + código da sala) |
| POST | `/api/auth/login/professora` | Público | Login da professora (email + senha) |

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"nome":"Maria Silva","senha":"123456","codigoSala":"SALA-8842"}'
```

### Usuários

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/usuarios` | Público | Cadastra aluno/líder + empresa (transação) |
| GET | `/api/usuarios` | TEACHER | Lista todos os usuários (sem senha) |
| GET | `/api/usuarios/:id` | TEACHER ou o próprio | Busca um usuário |

### Salas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/salas` | TEACHER | Cria sala (gera código `SALA-XXXX`) |
| GET | `/api/salas` | TEACHER | Lista salas com contagem de empresas |
| GET | `/api/salas/:id` | TEACHER | Detalhe da sala |
| GET | `/api/salas/:id/empresas` | TEACHER | Empresas da sala |
| GET | `/api/salas/:id/vendas` | TEACHER | Vendas de todas as empresas da sala (`?dataInicio=&dataFim=`) |
| GET | `/api/salas/:id/dashboard` | TEACHER | Dashboard agregado da sala |
| DELETE | `/api/salas/:id` | TEACHER | Exclui a sala (cascade no banco) |

### Empresas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/empresas` | TEACHER | Lista empresas |
| GET | `/api/empresas/:id` | TEACHER ou STUDENT da própria empresa | Detalhe da empresa |
| POST | `/api/empresas` | TEACHER | Cria empresa (`{ nome, salaId }`) |
| DELETE | `/api/empresas/:id` | TEACHER | Exclui empresa (cascade no banco) |

### Produtos (estoque da empresa)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/empresas/:empresaId/produtos` | STUDENT da própria empresa | Cadastra produto |
| GET | `/api/empresas/:empresaId/produtos` | STUDENT da própria empresa ou TEACHER | Lista produtos da empresa |
| GET | `/api/produtos/:id` | STUDENT da própria empresa ou TEACHER | Detalhe do produto |
| DELETE | `/api/produtos/:id` | STUDENT da própria empresa | Remove produto do estoque |

### Vendas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/vendas` | STUDENT da própria empresa | Registra venda |
| GET | `/api/empresas/:empresaId/vendas` | STUDENT da própria empresa ou TEACHER | Lista vendas (`?dataInicio=&dataFim=&formaPagamento=`) |
| GET | `/api/empresas/:empresaId/dashboard` | STUDENT da própria empresa ou TEACHER | Dashboard da empresa |

```bash
curl -X POST http://localhost:3000/api/vendas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"empresaId":5,"produtoId":12,"quantidade":2,"valor":36.0,"formaPagamento":"Pix"}'
```

Resposta de exemplo do dashboard de empresa:

```json
{
  "sucesso": true,
  "dados": {
    "faturamentoHoje": 350.5,
    "faturamentoSemana": 1250.8,
    "faturamentoMes": 4890.2,
    "pedidos": 143,
    "ticketMedio": 24.5,
    "produtosAtivos": 8,
    "vendasPorHora": [{ "hora": 9, "valor": 120.0 }],
    "pagamentos": { "pix": 1500.0, "dinheiro": 800.0, "credito": 1200.0, "debito": 900.0 }
  }
}
```

## 9. Regras de segurança implementadas

- Senhas nunca são armazenadas em texto puro (bcrypt) nem retornadas nas respostas.
- Todas as rotas privadas exigem `Authorization: Bearer TOKEN` válido.
- `empresaId` do usuário **nunca** é confiado a partir do corpo da
  requisição — sempre comparado com o `empresaId` do JWT (`req.user`).
- STUDENT não pode criar/excluir salas, nem excluir empresas, nem acessar
  dados de outra empresa.
- IDs BigInt do Postgres são convertidos para `number` na resposta JSON
  (ver `BigInt.prototype.toJSON` em `src/app.js`).
- Erros do Prisma (`P2002` duplicado, `P2025` não encontrado, `P2003`
  chave estrangeira inválida) são traduzidos para respostas HTTP amigáveis
  em `error.middleware.js`.

## 10. Integração com o frontend existente

O arquivo `app.js` do frontend usa hoje um objeto `api` com dados em
memória (`dbState`) simulando o backend. Para integrar com esta API real,
troque cada método do objeto `api` por uma chamada `fetch` equivalente
para os endpoints acima, guardando o `token` retornado no login (ex.: em
uma variável de sessão) e enviando-o no header `Authorization` das
próximas chamadas.
