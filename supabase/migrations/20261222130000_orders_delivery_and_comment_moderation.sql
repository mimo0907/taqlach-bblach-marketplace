-- Delivery details for new guest orders. Existing order rows remain valid.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS buyer_wilaya text,
  ADD COLUMN IF NOT EXISTS buyer_municipality text,
  ADD COLUMN IF NOT EXISTS buyer_address text,
  ADD COLUMN IF NOT EXISTS delivery_method text;

-- Keep order history if its listing is removed.
ALTER TABLE public.orders ALTER COLUMN listing_id DROP NOT NULL;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_listing_id_fkey;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_listing_id_fkey
  FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE SET NULL;

-- Expand order workflow while retaining the legacy completed state.
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('new', 'contacted', 'confirmed', 'delivering', 'delivered', 'completed', 'cancelled'));

ALTER TABLE public.orders
  ADD CONSTRAINT orders_delivery_method_check
  CHECK (delivery_method IS NULL OR delivery_method IN ('seller', 'courier'));

-- Public comment inserts start hidden to satisfy the existing moderation policy.
ALTER TABLE public.comments ALTER COLUMN status SET DEFAULT 'hidden';
