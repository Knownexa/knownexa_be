# Knownexa Backend (`knownexa_BE`)

Backend API service for **Knownexa Management Private Limited**, built with **NestJS**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

## Quick Start

```bash
npm install
npm run prisma:push
npm run prisma:seed
npm run start:dev
```

- **API Base URL:** `http://localhost:4100/api/v1`
- **Health Check:** `http://localhost:4100/api/v1/health`
- **Swagger Docs:** `http://localhost:4100/api/docs`

## Scripts

- `npm run start:dev` (or `npm run dev`) — Start hot-reloading NestJS dev server (`PORT=4100`)
- `npm run build` — Compile NestJS project into `dist/`
- `npm run start:prod` — Run compiled production server (`node dist/main.js`)
- `npm run lint` — Run `oxlint`
- `npm test` — Run Vitest + Supertest API integration suite
- `npm run prisma:push` — Sync Prisma schema with PostgreSQL
- `npm run prisma:seed` — Seed initial Knownexa catalog, team, jobs, settings, and admin user (`admin@knownexa.com`)
