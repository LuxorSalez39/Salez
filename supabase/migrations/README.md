# Supabase migrations

This folder contains versioned SQL migrations for SALEZ.

## Apply

If you use Supabase CLI:
```bash
supabase db push
```

If you apply manually, run files in filename order in Supabase SQL Editor.

## Notes
- These migrations are intended to be idempotent where practical.
- `../reset_and_seed.sql` is a destructive local/dev reset script (drops/recreates `public` schema). Do not use it as a production migration.
- After schema changes on Supabase, reload PostgREST schema cache:
  ```sql
  notify pgrst, 'reload schema';
  notify pgrst, 'reload config';
  ```
