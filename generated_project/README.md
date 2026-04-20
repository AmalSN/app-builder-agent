# TaskerLite

TaskerLite is a lightweight, full‑stack task tracker built as a pnpm monorepo:

- **Client**: React + Vite (runs on `http://localhost:5173` in dev)
- **Server**: Node.js + Express + Prisma (runs on `http://localhost:4000` in dev)
- **Auth**: JWT-based authentication
- **DB**: Prisma with SQLite by default (via `DATABASE_URL`)

---

## Prerequisites

- **Node.js** (recommended: current LTS)
- **pnpm** (repo is pinned via `packageManager`)

---

## Setup

1. **Clone the repo**

2. **Configure environment variables**

   This repo includes an example env file at the project root.

   - Copy `.env.example` to `server/.env` (recommended):
     ```bash
     cp .env.example server/.env
     ```

   - (Alternative) You may use a root `.env` if your environment/process loads it.

   Example keys (from `.env.example`):
   - `PORT=4000`
   - `JWT_SECRET=change_me`
   - `DATABASE_URL="file:./dev.db"`

3. **Install dependencies**

   From the repo root:
   ```bash
   pnpm install
   ```

---

## Prisma (Database)

Generate the Prisma client and run migrations:

```bash
pnpm -C server prisma:generate
pnpm -C server prisma:migrate
```

Notes:
- `prisma:migrate` runs `prisma migrate dev` (intended for local development).
- Ensure `DATABASE_URL` points to the correct database for your environment.

---

## Development

Start both client and server concurrently from the repo root:

```bash
pnpm dev
```

Dev URLs:
- Client: http://localhost:5173
- Server: http://localhost:4000

(You can also run them individually: `pnpm dev:client` / `pnpm dev:server`.)

---

## Testing

Server tests (Jest):

```bash
pnpm -C server test
```

---

## Build

Build client and server:

```bash
pnpm build
```

---

## Deployment Notes

At a minimum, production deployment typically requires:

1. **Set environment variables**
   - `PORT`
   - `JWT_SECRET` (use a strong, secret value)
   - `DATABASE_URL` (production database connection string)

2. **Install dependencies and build**
   ```bash
   pnpm install
   pnpm build
   ```

3. **Run database migrations**
   - Ensure migrations are applied for the target environment before starting the server.
   - (For production, you may prefer `prisma migrate deploy`; this repo includes `prisma:migrate` for dev workflows.)

4. **Serve the client and run the server**
   - Run the API server (after build):
     ```bash
     pnpm -C server start
     ```
   - Serve the client static build output (optional, depending on your hosting):
     - Client build output is produced by Vite (typically `client/dist`).
     - You can host it on any static host (NGINX, CDN, etc.) or integrate it into your server deployment.
