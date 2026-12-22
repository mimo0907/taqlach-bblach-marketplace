# Project memory

## Product intent & audience

- App "taqlach-bblach" (Arabic-language site) originally built on Bolt Database; user is migrating exclusively to an existing external Supabase project (`lovhtmyqihboizjgchjq.supabase.co`). No data loss or feature changes allowed during migration.
- Site display name changed to «التقلاش ببلاش» (title, header, footer, meta description) — now sourced from a single constants location.
- Includes an admin functionality, a `listing-images` storage bucket, and 12 seed categories; 6 tables total were present in Bolt Database.

## Brand personality & voice

- Arabic-language UI; site name is «التقلاش ببلاش». User expects honest, status-accurate communication (never claim success before verifying real connectivity).

## Visual design & UX direction

- No distinctive visual direction inferred yet beyond the `.bolt/prompt` baseline (JSX + Tailwind + lucide-react).

## Decisions, constraints & rationale

- Migration targets the user's external Supabase project only; forbidden to create a new Supabase project or use any project belonging to "Doparim".
- Frontend must use the publishable/anon key only; service_role/secret keys must never appear in frontend code or memory.
- Database credentials/config are read from env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`); a `.env.example` documents required vars; actual keys kept out of code and memory.
- A full idempotent schema setup script was prepared at `supabase/external_schema_setup.sql` (tables, RLS policies, grants, storage bucket, category seeds) for the user to run manually in the Supabase SQL Editor.
- Code changes kept minimal to preserve existing site behavior.
- Netlify deployment is NOT wired in the project (no publish config/repo link found in this environment); user was told updates reach Netlify via GitHub push or manual `dist` upload.
- Site name centralized in one constants file to avoid scattered literals.

## Open questions & assumptions

- Awaiting from user: execution of `external_schema_setup.sql` in their Supabase project and provision of the anon/publishable key (via `.env` or chat) before connectivity can be verified.
- Real connection test (reading categories/tables) is pending; migration success is NOT yet confirmed.
- The admin function currently calls a Bolt-hosted server function; undecided whether to reimplement it as a Supabase Edge Function or as RPC functions in the external database — to be decided after basic connectivity works.
- Assumed the Netlify site may be linked to the project's Git repo; unconfirmed how the user actually deploys.