# Project memory

## Product intent & audience

- App "taqlach-bblach" (Arabic-language site) originally built on Bolt Database; user is migrating exclusively to an existing external Supabase project (`lovhtmyqihboizjgchjq.supabase.co`). No data loss or feature changes allowed during migration.
- Site display name is «التقلاش ببلاش» across title, header, footer, meta description, and social share title — sourced from a single constants location. Old name literals had crept back into some files (including a share file) and were re-corrected; build passes after the fix.
- Includes an admin functionality, a `listing-images` storage bucket, and 12 seed categories; 6 tables total were present in Bolt Database.

## Brand personality & voice

- Arabic-language UI; site name is «التقلاش ببلاش». User expects honest, status-accurate communication (never claim success before verifying real connectivity).

## Visual design & UX direction

- No distinctive visual direction inferred yet beyond the `.bolt/prompt` baseline (JSX + Tailwind + lucide-react).

## Decisions, constraints & rationale

- Migration targets the user's external Supabase project only; forbidden to create a new Supabase project or use any project belonging to "Doparim".
- Frontend must use the publishable/anon key only; service_role/secret keys must never appear in frontend code or memory. Credentials read from env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`); `.env.example` documents required vars; actual keys kept out of code and memory.
- Deployment is wired to **GitHub Pages** (auto workflow on push to `main`), NOT Netlify as previously assumed. Public anon key passed as a build-time env var only; no secrets in the workflow or code. Updates reach the live site automatically on GitHub push.
- A full idempotent schema setup script was prepared at `supabase/external_schema_setup.sql` (tables, RLS policies, grants, storage bucket, category seeds) for the user to run manually in the Supabase SQL Editor.
- Code changes kept minimal to preserve existing site behavior; site name centralized in one constants file to avoid scattered literals (watch for regressions on file replacements).

## Open questions & assumptions

- Awaiting from user: execution of `external_schema_setup.sql` in their Supabase project and provision of the anon/publishable key (via `.env` or chat) before connectivity can be verified.
- Real connection test (reading categories/tables) is pending; migration success is NOT yet confirmed.
- The admin function currently calls a Bolt-hosted server function; undecided whether to reimplement it as a Supabase Edge Function or as RPC functions in the external database — to be decided after basic connectivity works.
- Netlify configuration files were observed in the project despite GitHub Pages being the active deploy path; relationship between the two (legacy config vs. intended switch) is unclear.