-- =============================================================================
-- Amega Max (amegamax.in) — Supabase PostgreSQL Database Schema
-- Run this script in your Supabase Project -> SQL Editor
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Products Catalog
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'omega-3',
  badge TEXT,
  bonus_offer TEXT,
  rating NUMERIC(2, 1) NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  base_price NUMERIC(10, 2) NOT NULL,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_nutrients JSONB NOT NULL DEFAULT '[]'::jsonb,
  how_to_use TEXT,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_bestseller BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. Customers / Profiles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  shipping_address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);

-- -----------------------------------------------------------------------------
-- 3. Orders (WhatsApp Direct Orders & Future Online Orders)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  shipping_address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(10, 2) NOT NULL CHECK (grand_total >= 0),
  coupon_code TEXT,
  order_channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (order_channel IN ('whatsapp', 'cod', 'online')),
  payment_status TEXT NOT NULL DEFAULT 'WHATSAPP_PENDING',
  order_status TEXT NOT NULL DEFAULT 'Order Initiated via WhatsApp',
  whatsapp_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON public.orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- -----------------------------------------------------------------------------
-- 4. Order Line Items
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  variant_size TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(10, 2) NOT NULL CHECK (line_total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- -----------------------------------------------------------------------------
-- 5. Updated-At Trigger
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Products: public read access for active products
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Customers: users can manage their own profile
DROP POLICY IF EXISTS "Users can view own customer profile" ON public.customers;
CREATE POLICY "Users can view own customer profile"
  ON public.customers FOR SELECT
  TO authenticated
  USING (auth.uid() = auth_user_id);

DROP POLICY IF EXISTS "Users can upsert own customer profile" ON public.customers;
CREATE POLICY "Users can upsert own customer profile"
  ON public.customers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = auth_user_id);

DROP POLICY IF EXISTS "Users can update own customer profile" ON public.customers;
CREATE POLICY "Users can update own customer profile"
  ON public.customers FOR UPDATE
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

-- Orders: guests and authenticated users can create orders
DROP POLICY IF EXISTS "Anyone can create an order" ON public.orders;
CREATE POLICY "Anyone can create an order"
  ON public.orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    grand_total >= 0
    AND jsonb_array_length(items) > 0
  );

DROP POLICY IF EXISTS "Authenticated users can view own orders" ON public.orders;
CREATE POLICY "Authenticated users can view own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Order items: guests and authenticated users can insert line items
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;
CREATE POLICY "Anyone can create order items"
  ON public.order_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (quantity > 0 AND line_total >= 0);

DROP POLICY IF EXISTS "Authenticated users can view own order items" ON public.order_items;
CREATE POLICY "Authenticated users can view own order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- 7. Safe Order Tracking RPC (avoids exposing full orders table to anon SELECT)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.track_order(p_query TEXT)
RETURNS TABLE (
  order_number TEXT,
  order_status TEXT,
  order_channel TEXT,
  payment_status TEXT,
  city TEXT,
  pincode TEXT,
  grand_total NUMERIC,
  items JSONB,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    o.order_number,
    o.order_status,
    o.order_channel,
    o.payment_status,
    o.city,
    o.pincode,
    o.grand_total,
    o.items,
    o.created_at
  FROM public.orders o
  WHERE
    LOWER(o.order_number) = LOWER(TRIM(p_query))
    OR (
      LENGTH(REGEXP_REPLACE(TRIM(p_query), '\D', '', 'g')) >= 10
      AND REGEXP_REPLACE(COALESCE(o.customer_phone, ''), '\D', '', 'g') LIKE '%' || RIGHT(REGEXP_REPLACE(TRIM(p_query), '\D', '', 'g'), 10)
    )
  ORDER BY o.created_at DESC
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.track_order(TEXT) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 8. Seed Initial Amega Max Product Catalog
-- -----------------------------------------------------------------------------
INSERT INTO public.products (
  id, slug, name, short_title, subtitle, category, badge, bonus_offer,
  rating, review_count, base_price, variants, highlights, key_nutrients,
  how_to_use, images, is_bestseller, is_active
) VALUES (
  'amega-max-omega-3',
  'amega-max-omega-3-super-strength',
  'Amega Max Omega-3 Super Strength',
  'Amega Max Omega-3',
  'Triple Strength Molecularly Distilled Pure Fish Oil (1000mg | 360mg EPA + 240mg DHA) for Heart, Brain, Eye & Joint Health',
  'omega-3',
  '100% Pure Molecularly Distilled',
  'Buy 2 Bottles & Save 40% + FREE Shipping',
  4.8,
  96,
  649.00,
  '[
    {"id":"amx-1","size":"1 Bottle (60 Softgels)","count":60,"bottles":1,"price":486.75,"originalPrice":649,"discount":25,"shippingFee":49,"finalTotal":535.75,"unitPrice":"₹8.11/softgel","sku":"AMX-OMG3-01","tag":"Standard Pack (25% OFF)"},
    {"id":"amx-2","size":"2 Bottles (120 Softgels)","count":120,"bottles":2,"price":778.80,"originalPrice":1298,"discount":40,"shippingFee":0,"finalTotal":778.80,"unitPrice":"₹6.49/softgel","sku":"AMX-OMG3-02","isPopular":true,"tag":"BEST VALUE (40% OFF + FREE SHIPPING)"},
    {"id":"amx-3","size":"3 Bottles (180 Softgels)","count":180,"bottles":3,"price":1168.20,"originalPrice":1947,"discount":40,"shippingFee":0,"finalTotal":1168.20,"unitPrice":"₹6.49/softgel","sku":"AMX-OMG3-03","tag":"Family Pack (40% OFF + FREE SHIPPING)"}
  ]'::jsonb,
  '[
    "1000mg Ultra-Pure Deep-Sea Fish Oil Concentrate per serving",
    "Triple Strength 360mg EPA & 240mg DHA ratio for cellular vitality",
    "Advanced Molecular Distillation removes all mercury, heavy metals, and fishy odor",
    "Supports cardiovascular wellness, normal blood pressure & healthy cholesterol",
    "Lubricates joint cartilage to reduce morning stiffness & enhance mobility",
    "Enhances cognitive focus, memory retention and digital screen eye comfort",
    "Enteric-coated softgels with zero fishy aftertaste or acid reflux"
  ]'::jsonb,
  '[
    {"name":"Deep Sea Fish Oil Concentrate","amount":"1000 mg","rda":"N/A","role":"Ultra-pure marine lipid matrix"},
    {"name":"EPA (Eicosapentaenoic Acid)","amount":"360 mg","rda":"Optimal","role":"Reduces arterial inflammation & promotes joint fluidity"},
    {"name":"DHA (Docosahexaenoic Acid)","amount":"240 mg","rda":"Optimal","role":"Fundamental structural component of brain and retina"},
    {"name":"Total Bioactive Omega-3s","amount":"600 mg","rda":"Optimal","role":"Bioactive polyunsaturated fatty acids"},
    {"name":"Natural Vitamin E (d-alpha Tocopherol)","amount":"10 IU","rda":"100%","role":"Antioxidant ensuring oil freshness and stability"}
  ]'::jsonb,
  'Take 1 to 2 softgel capsules daily with a meal (preferably with breakfast or lunch) along with a glass of water. Store in a cool, dry place away from direct sunlight.',
  '["/medicines/omega-3.jpeg","/medicines/omega-3 (1).jpeg","/medicines/omega-3 banner.jpeg"]'::jsonb,
  true,
  true
)
ON CONFLICT (id) DO NOTHING;
