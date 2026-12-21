-- ============================================================
-- «التقلاق ببلاش» — إعداد كامل لمشروع Supabase الخارجي
-- (taqlach-bblach / lovhtmyqihboizjgchjq.supabase.co)
--
-- شغّل هذا الملف كاملاً في: Dashboard > SQL Editor > New query
-- السكربت آمن لإعادة التنفيذ (كل الأوامر شرطية / idempotent).
-- ============================================================

-- ---------- 1) الجداول ----------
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

CREATE TABLE IF NOT EXISTS admin_code_attempts (
  ip text NOT NULL,
  attempt_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promotion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  platform text NOT NULL CHECK (platform IN ('facebook', 'instagram', 'tiktok', 'whatsapp')),
  listing_id text,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- 2) البيانات الأولية ----------
INSERT INTO app_settings (id, admin_code)
VALUES (true, '')
ON CONFLICT (id) DO NOTHING;

UPDATE app_settings
SET admin_code = ''
WHERE id = true AND admin_code = 'admin1234';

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

-- ---------- 3) الفهارس ----------
CREATE INDEX IF NOT EXISTS idx_listings_status_created ON listings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings (category_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing ON orders (listing_id);
CREATE INDEX IF NOT EXISTS idx_comments_listing ON comments (listing_id);
CREATE INDEX IF NOT EXISTS idx_promotion_requests_status_created
  ON promotion_requests (status, created_at DESC);

-- ---------- 4) دالة تحديث وقت التعديل ----------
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

DROP TRIGGER IF EXISTS trg_listings_updated_at ON listings;
CREATE TRIGGER trg_listings_updated_at BEFORE UPDATE ON listings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------- 5) دوال رمز الإدارة ----------
DROP FUNCTION IF EXISTS check_admin_code(text);

CREATE OR REPLACE FUNCTION check_admin_code(provided_code text, client_ip text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored text;
  failed_last_hour int;
  request_ip text;
BEGIN
  IF client_ip IS NULL OR client_ip !~ '^[0-9a-fA-F:.]{1,45}$' THEN
    RETURN false;
  END IF;
  request_ip := client_ip;

  PERFORM pg_advisory_xact_lock(hashtext(request_ip));

  SELECT count(*) INTO failed_last_hour
  FROM admin_code_attempts
  WHERE ip = request_ip
    AND attempt_at > now() - interval '1 hour';

  IF failed_last_hour >= 10 THEN
    RETURN false;
  END IF;

  SELECT admin_code INTO stored FROM app_settings WHERE id = true;

  IF stored IS NULL OR length(stored) < 16 THEN
    RETURN false;
  END IF;

  IF length(provided_code) = length(stored) AND provided_code = stored THEN
    DELETE FROM admin_code_attempts WHERE ip = request_ip;
    RETURN true;
  ELSE
    INSERT INTO admin_code_attempts (ip) VALUES (request_ip);
    RETURN false;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION set_admin_code(new_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF new_code IS NULL OR length(new_code) < 16 OR length(new_code) > 128 THEN
    RAISE EXCEPTION 'Admin code must contain between 16 and 128 characters';
  END IF;
  UPDATE app_settings SET admin_code = new_code, updated_at = now() WHERE id = true;
END;
$$;

REVOKE EXECUTE ON FUNCTION check_admin_code(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION check_admin_code(text, text) TO service_role;
REVOKE EXECUTE ON FUNCTION set_admin_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_admin_code(text) TO service_role;

-- ---------- 6) تفعيل RLS ----------
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_code_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_requests ENABLE ROW LEVEL SECURITY;

-- ---------- 7) السياسات ----------
DROP POLICY IF EXISTS "public_read_categories" ON categories;
CREATE POLICY "public_read_categories" ON categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_approved_listings" ON listings;
CREATE POLICY "public_read_approved_listings" ON listings
FOR SELECT TO anon, authenticated USING (status = 'approved');

DROP POLICY IF EXISTS "public_insert_pending_listings" ON listings;
CREATE POLICY "public_insert_pending_listings" ON listings
FOR INSERT TO anon, authenticated WITH CHECK (
  status = 'pending'
  AND char_length(trim(title)) BETWEEN 1 AND 120
  AND char_length(description) <= 2000
  AND char_length(trim(seller_name)) BETWEEN 1 AND 80
  AND char_length(trim(seller_phone)) BETWEEN 6 AND 20
  AND (price IS NULL OR price >= 0)
  AND CASE
    WHEN jsonb_typeof(images) = 'array' THEN jsonb_array_length(images) <= 5
    ELSE false
  END
);

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders" ON orders
FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(trim(buyer_name)) BETWEEN 1 AND 80
  AND char_length(trim(buyer_phone)) BETWEEN 6 AND 20
  AND char_length(coalesce(note, '')) <= 2000
  AND quantity > 0
);

DROP POLICY IF EXISTS "public_read_comments" ON comments;
CREATE POLICY "public_read_comments" ON comments
FOR SELECT TO anon, authenticated USING (status = 'approved');

DROP POLICY IF EXISTS "public_insert_comments" ON comments;
CREATE POLICY "public_insert_comments" ON comments
FOR INSERT TO anon, authenticated WITH CHECK (
  status = 'approved'
  AND char_length(trim(author_name)) BETWEEN 1 AND 80
  AND char_length(trim(body)) BETWEEN 1 AND 2000
);

DROP POLICY IF EXISTS "public_insert_promotion_requests" ON promotion_requests;
CREATE POLICY "public_insert_promotion_requests" ON promotion_requests
FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(trim(name)) BETWEEN 1 AND 80
  AND char_length(trim(phone)) BETWEEN 6 AND 20
  AND char_length(coalesce(note, '')) <= 2000
);

-- app_settings و admin_code_attempts: بلا سياسات — مقفولان تماماً على الجمهور،
-- تصل إليهما فقط service_role (دوال الإدارة الخلفية).

-- ---------- 8) الصلاحيات (Data API) ----------
GRANT SELECT ON categories, listings TO anon, authenticated;
GRANT INSERT (title, description, price, wilaya, category_id, seller_name, seller_phone, images) ON listings TO anon, authenticated;
GRANT INSERT (listing_id, buyer_name, buyer_phone, quantity, note) ON orders TO anon, authenticated;
GRANT SELECT, INSERT (listing_id, author_name, body) ON comments TO anon, authenticated;
REVOKE ALL ON promotion_requests FROM anon, authenticated;
GRANT INSERT (name, phone, platform, listing_id, note) ON promotion_requests TO anon, authenticated;
GRANT ALL ON admin_code_attempts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

-- ---------- 9) تخزين الصور (Storage) ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

DROP POLICY IF EXISTS "public_read_listing_images" ON storage.objects;
CREATE POLICY "public_read_listing_images" ON storage.objects
FOR SELECT TO anon, authenticated USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "public_upload_listing_images" ON storage.objects;
CREATE POLICY "public_upload_listing_images" ON storage.objects
FOR INSERT TO anon, authenticated WITH CHECK (
  bucket_id = 'listing-images'
  AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp', 'gif', 'avif')
  AND lower(coalesce(metadata->>'mimetype', '')) IN (
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'
  )
  AND CASE
    WHEN metadata->>'size' ~ '^[0-9]+$'
      THEN (metadata->>'size')::bigint <= 5242880
    ELSE false
  END
);
