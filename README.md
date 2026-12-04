# Arbivo

**Buy smarter. Sell higher.**

Arbivo is a subscription resale-intelligence platform that helps resellers evaluate deals,
estimate profit and manage their reselling business. It launches with gaming consoles.

> Status: **Phase 1 (Foundation)**. Live: public site, accounts, dashboard, product catalog,
> manual profit calculator, saved analyses, plan and entitlement configuration. Deal discovery,
> automated pricing and payments come in later phases (see [docs/ROADMAP.md](docs/ROADMAP.md)).

## Quick start

```bash
npm install
```

```bash
cp .env.example .env.local
```

Add your Supabase URL and publishable key to `.env.local` (see [docs/SETUP.md](docs/SETUP.md)), then:

```bash
npm run dev
```

The public site works without Supabase; sign-in needs it.

## Scripts

| Command                       | What it does                                                    |
| ----------------------------- | --------------------------------------------------------------- |
| `npm run dev`                 | Development server at http://localhost:3000                     |
| `npm run build` / `npm start` | Production build / server                                       |
| `npm run lint`                | ESLint                                                          |
| `npm run typecheck`           | Generate route types + TypeScript check                         |
| `npm test`                    | Unit tests (Vitest)                                             |
| `npm run test:db`             | Apply migrations to a temporary Postgres and run security tests |
| `npm run test:e2e`            | Browser tests (Playwright; run `npm run build` first)           |
| `npm run check`               | Lint + types + unit tests + build                               |
| `npm run format`              | Prettier                                                        |

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui-style components on Radix ·
Lucide · Supabase (Postgres, Auth, RLS) · Zod · Vitest · Playwright · Vercel.

## Documentation

- [Setup: Supabase and Vercel](docs/SETUP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [Security](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](docs/CHANGELOG.md)
- [CLAUDE.md](CLAUDE.md): permanent engineering instructions
