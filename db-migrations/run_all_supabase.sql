-- =============================================================================
-- QRServis - Tüm migration'ları tek seferde çalıştır (Supabase SQL Editor)
-- =============================================================================
-- Mevcut (eski) veritabanını güncellemek için bu dosyayı çalıştırın.
-- Sıfırdan kurulum için db.sql kullanın.
--
-- Ayrı ayrı çalıştırmak isterseniz sıra:
--   001_businesses_profiles.sql
--   002_categories_menu_items.sql
--   003_new_menu_tables.sql
--   004_orders_reservations.sql
--   005_payments_queue_settings.sql
--   006_indexes_realtime.sql
-- =============================================================================

-- === 001 businesses, profiles, business_users ===

create extension if not exists "uuid-ossp";

ALTER TABLE businesses ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS logo_url text;

UPDATE businesses
SET slug = lower(regexp_replace(coalesce(nullif(trim(name), ''), id::text), '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

ALTER TABLE businesses ALTER COLUMN name SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS businesses_slug_unique ON businesses(slug) WHERE slug IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'businesses_slug_key') THEN
    ALTER TABLE businesses ADD CONSTRAINT businesses_slug_key UNIQUE (slug);
  END IF;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE profiles ALTER COLUMN id DROP DEFAULT;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_id_fkey') THEN
    ALTER TABLE profiles
      ADD CONSTRAINT profiles_id_fkey
      FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_users_role_check') THEN
    ALTER TABLE business_users ADD CONSTRAINT business_users_role_check
      CHECK (role IN ('admin', 'kitchen', 'waiter'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_users_business_id_profile_id_key') THEN
    ALTER TABLE business_users ADD CONSTRAINT business_users_business_id_profile_id_key
      UNIQUE (business_id, profile_id);
  END IF;
END $$;

-- === 002 categories, menu_items ===

ALTER TABLE categories ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

UPDATE categories
SET business_id = (SELECT id FROM businesses ORDER BY created_at LIMIT 1)
WHERE business_id IS NULL;

ALTER TABLE categories ALTER COLUMN name SET NOT NULL;

ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS out_of_stock boolean DEFAULT false;

UPDATE menu_items mi SET business_id = c.business_id
FROM categories c WHERE mi.category_id = c.id AND mi.business_id IS NULL;

UPDATE menu_items SET business_id = (SELECT id FROM businesses ORDER BY created_at LIMIT 1)
WHERE business_id IS NULL;

ALTER TABLE menu_items ALTER COLUMN price SET DEFAULT 0;
ALTER TABLE menu_items ALTER COLUMN price SET NOT NULL;
ALTER TABLE menu_items ALTER COLUMN name SET NOT NULL;

-- === 003 yeni tablolar ===

CREATE TABLE IF NOT EXISTS menu_item_tags (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_item_id uuid REFERENCES menu_items(id) ON DELETE CASCADE,
  tag text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS option_groups (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  is_required boolean DEFAULT false,
  max_selections integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS option_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  option_group_id uuid REFERENCES option_groups(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_modifier integer DEFAULT 0,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS menu_item_option_groups (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_item_id uuid REFERENCES menu_items(id) ON DELETE CASCADE,
  option_group_id uuid REFERENCES option_groups(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(menu_item_id, option_group_id)
);

CREATE TABLE IF NOT EXISTS restaurant_tables (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  capacity integer DEFAULT 2,
  location text CHECK (location IN ('ic_mekan', 'dis_mekan', 'bahce', 'vip', 'cam_kenari')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

-- === 004 orders, reservations ===

ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_phone text;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS guest_count integer DEFAULT 2;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS status text DEFAULT 'confirmed';
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE reservations ALTER COLUMN reservation_time SET NOT NULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reservations_table_id_fkey') THEN
      ALTER TABLE reservations ADD CONSTRAINT reservations_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reservations_status_check') THEN
    ALTER TABLE reservations ADD CONSTRAINT reservations_status_check
      CHECK (status IN ('confirmed', 'cancelled', 'completed', 'no_show'));
  END IF;
END $$;

ALTER TABLE reservations DROP COLUMN IF EXISTS profile_id;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_number text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS table_id uuid;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_type text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS scheduled_time timestamptz;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal integer DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_fee integer DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tip_percent integer DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tip_amount integer DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes text;

UPDATE orders
SET order_number = 'QR' || to_char(created_at, 'YYMMDD') || lpad((abs(hashtext(id::text)) % 10000)::text, 4, '0')
WHERE order_number IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS orders_order_number_unique ON orders(order_number);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_table_id_fkey') THEN
      ALTER TABLE orders ADD CONSTRAINT orders_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_order_type_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_order_type_check CHECK (order_type IN ('dine_in', 'delivery'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_status_check
      CHECK (status IN ('pending', 'preparing', 'ready', 'delivered', 'cancelled'));
  END IF;
END $$;

ALTER TABLE orders DROP COLUMN IF EXISTS profile_id;

ALTER TABLE order_items ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS unit_price integer DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS total_price integer DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS notes text;

UPDATE order_items oi SET name = mi.name FROM menu_items mi
WHERE oi.menu_item_id = mi.id AND oi.name IS NULL;
UPDATE order_items SET name = 'Ürün' WHERE name IS NULL;
ALTER TABLE order_items ALTER COLUMN name SET NOT NULL;
ALTER TABLE order_items ALTER COLUMN menu_item_id DROP NOT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name LIKE '%order_items_menu_item_id%' AND constraint_type = 'FOREIGN KEY'
  ) THEN
    ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_item_id_fkey;
    ALTER TABLE order_items ADD CONSTRAINT order_items_menu_item_id_fkey
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS order_item_options (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id uuid REFERENCES order_items(id) ON DELETE CASCADE,
  option_name text NOT NULL,
  price_modifier integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES orders(id) ON DELETE CASCADE;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS district text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS neighborhood text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS floor text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS apartment text;
ALTER TABLE delivery_addresses DROP COLUMN IF EXISTS profile_id;

-- === 005 payments, queue, settings ===

ALTER TABLE payments ADD COLUMN IF NOT EXISTS tip_amount integer DEFAULT 0;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS status text DEFAULT 'completed';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS card_holder text;
ALTER TABLE payments ALTER COLUMN amount SET NOT NULL;

ALTER TABLE kitchen_queue ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE kitchen_queue ADD COLUMN IF NOT EXISTS ready_at timestamptz;
ALTER TABLE kitchen_queue ALTER COLUMN status SET DEFAULT 'pending';

UPDATE kitchen_queue kq SET business_id = o.business_id FROM orders o
WHERE kq.order_id = o.id AND kq.business_id IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'kitchen_queue_status_check') THEN
    ALTER TABLE kitchen_queue ADD CONSTRAINT kitchen_queue_status_check
      CHECK (status IN ('pending', 'preparing', 'ready'));
  END IF;
END $$;

ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS table_id uuid;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS ready_at timestamptz DEFAULT now();
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS served_at timestamptz;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
ALTER TABLE waiter_tasks ALTER COLUMN status SET DEFAULT 'ready';

UPDATE waiter_tasks wt SET business_id = o.business_id, table_id = o.table_id FROM orders o
WHERE wt.order_id = o.id AND wt.business_id IS NULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'waiter_tasks_table_id_fkey') THEN
      ALTER TABLE waiter_tasks ADD CONSTRAINT waiter_tasks_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'waiter_tasks_status_check') THEN
    ALTER TABLE waiter_tasks ADD CONSTRAINT waiter_tasks_status_check
      CHECK (status IN ('ready', 'serving', 'delivered'));
  END IF;
END $$;

ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS report_date date;
ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS total_orders integer DEFAULT 0;
ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS average_order_amount integer DEFAULT 0;
UPDATE cash_reports SET report_date = created_at::date WHERE report_date IS NULL;
ALTER TABLE cash_reports ALTER COLUMN report_date SET NOT NULL;

ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS opening_time time DEFAULT '09:00';
ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS closing_time time DEFAULT '23:00';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_settings_business_id_key') THEN
    ALTER TABLE business_settings ADD CONSTRAINT business_settings_business_id_key UNIQUE (business_id);
  END IF;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'qr_codes_table_id_fkey') THEN
      ALTER TABLE qr_codes ADD CONSTRAINT qr_codes_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

ALTER TABLE notifications ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text,
  entity_type text,
  entity_id uuid,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- === 006 indeksler ve realtime ===

CREATE INDEX IF NOT EXISTS idx_orders_business_status ON orders(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_kitchen_queue_status ON kitchen_queue(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_waiter_tasks_status ON waiter_tasks(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_reservations_time ON reservations(business_id, reservation_time) WHERE deleted_at IS NULL;

DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE orders; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE kitchen_queue; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE waiter_tasks; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE reservations; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- === 009 qr_codes kolonları ===

CREATE TABLE IF NOT EXISTS qr_codes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  table_id uuid REFERENCES restaurant_tables(id) ON DELETE CASCADE,
  qr_data text,
  qr_image text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS table_id uuid REFERENCES restaurant_tables(id) ON DELETE CASCADE;
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS qr_data text;
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS qr_image text;
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS updated_at timestamptz;
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_qr_codes_table ON qr_codes(table_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_qr_codes_business ON qr_codes(business_id) WHERE deleted_at IS NULL;
