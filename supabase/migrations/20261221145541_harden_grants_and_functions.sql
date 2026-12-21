/*
# Harden grants and function settings (no functional changes)

1. Modified objects (no data changes, no behavior changes for the site)
- `set_updated_at()`: re-created with a fixed `search_path = public` (security best practice).
- `app_settings`, `admin_code_attempts`: REVOKE all privileges from anon/authenticated —
  these tables are internal; only service_role (the admin edge function) touches them.
  RLS was already blocking public access; this removes the unused table-wide grants too.
- `orders`: REVOKE SELECT from anon/authenticated (the site only inserts orders; the admin
  panel reads through the service-role edge function).
- `categories`, `listings`, `comments`: REVOKE UPDATE/DELETE from anon/authenticated —
  no public update/delete policies exist, so this only trims unused privileges.

2. Intentional design (unchanged, documented)
- `orders` INSERT policy WITH CHECK (true): any visitor can submit a buy request — this is
  the core of the no-auth marketplace. Column grants stay restricted and a CHECK constraint
  enforces quantity > 0. Orders can never be read or modified by the public (no SELECT /
  UPDATE / DELETE policies).
- `listings` INSERT forces status='pending' via policy, so visitors cannot self-publish.
- `comments` INSERT forces status='approved', and hidden comments are never returned publicly.

3. Security
- Storage bucket `listing-images` unchanged (public read + insert, already in place).
- No grants are added; only unused privileges are removed (least privilege).
*/

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON app_settings, admin_code_attempts FROM anon, authenticated;
REVOKE SELECT ON orders FROM anon, authenticated;
REVOKE UPDATE, DELETE ON categories, listings, orders, comments FROM anon, authenticated;
