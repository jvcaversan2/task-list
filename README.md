# TODO API (NestJS + Prisma + PostgreSQL)

API REST para gerenciar **tarefas** e **categorias** com autenticação via **Bearer JWT**.  
Documentação via **Swagger** em `/docs`.

## Requisitos

- Node.js >= 18
- npm ou yarn
- Docker e Docker Compose

## Passos

1. **Instalar deps**

   ```bash
   npm install
   # ou
   yarn
   ```

2. **Configurar `.env`**
   - Copie `.env.example` para `.env` e ajuste `DATABASE_URL` e `JWT_SECRET`.

3. **Subir Postgres (Docker)**

   ```bash
   docker compose up -d
   ```

4. **Prisma**

   ```bash
   npx prisma generate
   npx prisma migrate dev
   # opcional: npx prisma studio
   ```

5. **Rodar API**

   ```bash
   npm run start:dev
   ```

   Acesse: `http://localhost:3000`

6. **Swagger**
   - `http://localhost:3000/docs`
   - Clique em **Authorize** e cole o JWT (apenas o token).

## Autenticação

- `POST /auth/signin` → retorna JWT (payload: `email`, `password`).
- Use o token nas rotas: `Authorization: Bearer <TOKEN>`

## Endpoints

### Categories

- `POST /categories` · `GET /categories` · `GET /categories/:id` · `PATCH /categories/:id` · `DELETE /categories/:id`

### Tasks

- `POST /tasks` — `name`, `description`, `status: pendente|concluida`, `categoryId`
- `GET /tasks` — inclui categoria; filtros: `status`, `categoryId`
- `GET /tasks/:id` · `PATCH /tasks/:id` · `DELETE /tasks/:id`

## Scripts

```bash
npm run start:dev
npm run build
npx prisma generate
npx prisma migrate dev
```
