/*
# Admin passcode check + grants

1. New Tables
- `admin_code_attempts`: rate-limit log of failed admin passcode attempts (ip, attempt_at).

2. New Functions
- `check_admin_code(provided_code text, client_ip text)` returns boolean: compares the
  provided code with a rate limit (max 10 failed checks per trusted rate-limit key per hour).
- `set_admin_code(new_code text)`: updates the stored passcode (admin edge function only).

3. Security
- `admin_code_attempts` has RLS enabled and no public grants; only service_role.
- Both functions are SECURITY DEFINER but EXECUTE is revoked from PUBLIC/anon/authenticated
  and granted only to service_role, so the public cannot call them directly.
*/

CREATE TABLE IF NOT EXISTS admin_code_attempts (
  ip text NOT NULL,
  attempt_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_code_attempts ENABLE ROW LEVEL SECURITY;

GRANT ALL ON admin_code_attempts TO service_role;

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
