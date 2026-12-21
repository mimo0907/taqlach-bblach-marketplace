/*
# Create schema for "التقلاق ببلاش" marketplace (no-auth marketplace)

1. New Tables
- `categories`: product categories (id, name, slug unique, icon, sort_order, created_at).
- `listings`: ads submitted by visitors (id, title, description, price, wilaya,
  category_id FK, seller_name, seller_phone, images jsonb array of URLs,
  status pending|approved|rejected, rejection_reason, created_at, updated_at).
- `orders`: direct buy requests from buyers (id, listing_id FK cascade, buyer_name,
  buyer_phone, quantity, note, status new|contacted|completed|cancelled, created_at).
- `comments`: visitor comments on listings (id, listing_id FK cascade, author_name,
  body, status approved|hidden, created_at).
- `app_settings`: single row holding the admin panel passcode (id fixed true, admin_code).

2. Seed data
- 12 default categories seeded idempotently by slug.
- Admin passcode starts unset and must be configured by the project owner.

3. Indexes
- listings(status, created_at desc), listings(category_id), orders(listing_id), comments(listing_id).

4. Security
- RLS enabled on every new table.
- categories: public SELECT (intentionally shared catalog).
- listings: public SELECT of approved rows only; public INSERT forced to status='pending' (new ads always await review).
- orders: public INSERT only (buyers submit; admin reads via service role).
- comments: public SELECT/INSERT of approved rows only (status not settable by clients).
- app_settings: no public grants at all; only service_role (admin edge function) can read it.
- Column-level INSERT grants so clients cannot set status/admin-controlled columns.
- service_role granted full CRUD for the admin edge function.
- Storage: public bucket `listing-images` with public read and image-only uploads up to 5 MiB.
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text NOT NULL DEFAULT 'tag',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(12,2),
  wilaya text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  seller_name text NOT NULL DEFAULT '',
  seller_phone text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_name text NOT NULL,
  buyer_phone text NOT NULL,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity > 0),
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'approved' CHECK (status IN ('approved','hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  admin_code text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO app_settings (id, admin_code) VALUES (true, '') ON CONFLICT (id) DO NOTHING;

INSERT INTO categories (name, slug, icon, sort_order) VALUES
  ('إلكترونيات', 'electronics', 'tv', 1),
  ('هواتف وأجهزة لوحية', 'phones', 'phone', 2),
  ('سيارات ومركبات', 'cars', 'car', 3),
  ('عقارات', 'real-estate', 'building', 4),
  ('أثاث ومنزل', 'furniture', 'armchair', 5),
  ('ملابس وأزياء', 'fashion', 'shirt', 6),
  ('مطبخ وأدوات منزلية', 'kitchen', 'utensils', 7),
  ('رياضة ولياقة', 'sports', 'dumbbell', 8),
  ('ألعاب الأطفال', 'toys', 'baby', 9),
  ('كتب ودراسة', 'books', 'book', 10),
  ('خدمات', 'services', 'wrench', 11),
  ('أخرى', 'other', 'package', 12)
ON CONFLICT (slug) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_listings_status_created ON listings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings (category_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing ON orders (listing_id);
CREATE INDEX IF NOT EXISTS idx_comments_listing ON comments (listing_id);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_listings_updated_at ON listings;
CREATE TRIGGER trg_listings_updated_at BEFORE UPDATE ON listings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_categories" ON categories;
CREATE POLICY "public_read_categories" ON categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_approved_listings" ON listings;
CREATE POLICY "public_read_approved_listings" ON listings
FOR SELECT TO anon, authenticated USING (status = 'approved');

DROP POLICY IF EXISTS "public_insert_pending_listings" ON listings;
CREATE POLICY "public_insert_pending_listings" ON listings
FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders" ON orders
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_comments" ON comments;
CREATE POLICY "public_read_comments" ON comments
FOR SELECT TO anon, authenticated USING (status = 'approved');

DROP POLICY IF EXISTS "public_insert_comments" ON comments;
CREATE POLICY "public_insert_comments" ON comments
FOR INSERT TO anon, authenticated WITH CHECK (status = 'approved');

GRANT SELECT ON categories, listings TO anon, authenticated;
GRANT INSERT (title, description, price, wilaya, category_id, seller_name, seller_phone, images) ON listings TO anon, authenticated;
GRANT INSERT (listing_id, buyer_name, buyer_phone, quantity, note) ON orders TO anon, authenticated;
GRANT SELECT, INSERT (listing_id, author_name, body) ON comments TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/*'];

DROP POLICY IF EXISTS "public_read_listing_images" ON storage.objects;
CREATE POLICY "public_read_listing_images" ON storage.objects
FOR SELECT TO anon, authenticated USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "public_upload_listing_images" ON storage.objects;
CREATE POLICY "public_upload_listing_images" ON storage.objects
FOR INSERT TO anon, authenticated WITH CHECK (
  bucket_id = 'listing-images'
  AND lower(storage.extension(name)) IN (
    'jpg', 'jpeg', 'jpe', 'jfif', 'png', 'apng', 'gif', 'webp', 'avif',
    'heic', 'heif', 'bmp', 'dib', 'tif', 'tiff', 'svg', 'ico', 'cur',
    'icns', 'jp2', 'jpx', 'j2k', 'jpf', 'jpm', 'j2c', 'jxl', 'tga',
    'dds', 'exr', 'hdr', 'ppm', 'pgm', 'pbm', 'pnm', 'xbm', 'xpm'
  )
  AND lower(coalesce(metadata->>'mimetype', '')) LIKE 'image/%'
  AND CASE
    WHEN metadata->>'size' ~ '^[0-9]+$'
      THEN (metadata->>'size')::bigint <= 5242880
    ELSE false
  END
);
