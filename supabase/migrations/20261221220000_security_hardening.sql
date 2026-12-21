-- Harden existing installations while preserving marketplace records and stored non-default codes.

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
  END IF;

  INSERT INTO admin_code_attempts (ip) VALUES (request_ip);
  RETURN false;
END;
$$;

UPDATE app_settings
SET admin_code = ''
WHERE id = true AND admin_code = 'admin1234';

REVOKE EXECUTE ON FUNCTION check_admin_code(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION check_admin_code(text, text) TO service_role;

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

REVOKE EXECUTE ON FUNCTION set_admin_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_admin_code(text) TO service_role;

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

DROP POLICY IF EXISTS "public_insert_comments" ON comments;
CREATE POLICY "public_insert_comments" ON comments
FOR INSERT TO anon, authenticated WITH CHECK (
  status = 'approved'
  AND char_length(trim(author_name)) BETWEEN 1 AND 80
  AND char_length(trim(body)) BETWEEN 1 AND 2000
);

UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
WHERE id = 'listing-images';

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
