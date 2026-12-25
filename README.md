# OrionCampus

OrionCampus is a multi-discipline academic learning platform built around one shared Supabase backend, a Next.js web application, and a planned Flutter Android client.

Version 1 launches with a single flagship **Zero to Advanced Networking** course, interactive practice labs, and a searchable **Topic Library**, while keeping database and navigation space for **Cybersecurity** and future sciences (**Physics**, **Mechanics**, **Chemistry**, and **Biology**).

## Monorepo Structure

```text
OrionCampus/
├── web/        Next.js web application (App Router, TypeScript, Tailwind CSS)
├── mobile/     Placeholder for the future Flutter Android client
├── supabase/   PostgreSQL schema migrations, RLS policies, and RPC functions
└── Assets/     Brand artwork and source media assets
```

## Getting Started (Web)

1. Configure environment variables:
   - Copy `web/.env.local.example` to `web/.env.local` and fill in your Supabase project values.
2. Apply the database schema:
   - Run `supabase/migrations/001_initial_schema.sql` against your Supabase PostgreSQL database.
3. Install dependencies and verify the build:
   ```bash
   cd web
   npm install
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
