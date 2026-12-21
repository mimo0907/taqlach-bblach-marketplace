-- Add promotion requests without changing existing marketplace data.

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

CREATE INDEX IF NOT EXISTS idx_promotion_requests_status_created
  ON promotion_requests (status, created_at DESC);

ALTER TABLE promotion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_insert_promotion_requests" ON promotion_requests;
CREATE POLICY "public_insert_promotion_requests" ON promotion_requests
FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(trim(name)) BETWEEN 1 AND 80
  AND char_length(trim(phone)) BETWEEN 6 AND 20
  AND char_length(coalesce(note, '')) <= 2000
);

REVOKE ALL ON promotion_requests FROM anon, authenticated;
GRANT INSERT (name, phone, platform, listing_id, note) ON promotion_requests TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON promotion_requests TO service_role;
