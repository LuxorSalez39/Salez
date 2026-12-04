# SALEZ Setup Notes

## Local development

```bash
npm install
npm run dev
```

## Environment variables

Create `.env.local` (already gitignored):

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If Supabase is not configured, the frontend falls back to local mock data.

## Supabase SQL

Run in Supabase SQL Editor (after your schema exists):

1. `supabase/indexes.sql` — performance indexes
2. `supabase/seed.sql` — mock-data migration seed (idempotent, no deletes)

The seed preserves existing sample content and relationships (locations, categories, stores, store_categories, deals, promotions).

## Auth (admin foundation)

- Route: `/admin/login`
- Protected route foundation: `/admin` (requires authenticated admin profile)
- No customer registration/login.
- Admin role is verified from `public.profiles.role = 'admin'`.

## Notes

- Promotions require anon `SELECT` RLS policy if you want them loaded from Supabase.
- If your DB column names differ from the frontend service mapping, update `src/services/*` and `src/services/catalogService.js`.
