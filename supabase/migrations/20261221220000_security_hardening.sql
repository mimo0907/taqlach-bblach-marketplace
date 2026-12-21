-- Harden existing installations without changing stored passcodes or marketplace data.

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
  request_ip := CASE
    WHEN client_ip ~ '^[0-9a-fA-F:.]{1,45}$' THEN client_ip
    ELSE 'unknown'
  END;

  SELECT count(*) INTO failed_last_hour
  FROM admin_code_attempts
  WHERE ip = request_ip
    AND attempt_at > now() - interval '1 hour';

  IF failed_last_hour >= 10 THEN
    RETURN false;
  END IF;

  SELECT admin_code INTO stored FROM app_settings WHERE id = true;
  IF stored IS NULL OR stored = '' THEN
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

UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/*']
WHERE id = 'listing-images';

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
