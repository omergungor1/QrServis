-- =============================================================================
-- QRServis DB Migration 004
-- reservations, orders, order_items, order_item_options, delivery_addresses
-- =============================================================================

-- reservations
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_phone text;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS guest_count integer DEFAULT 2;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS status text DEFAULT 'confirmed';
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS notes text;

ALTER TABLE reservations ALTER COLUMN reservation_time SET NOT NULL;

-- Eski table_id'yi restaurant_tables FK'sine bağla (tablo varsa)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = 'reservations_table_id_fkey'
    ) THEN
      ALTER TABLE reservations
        ADD CONSTRAINT reservations_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'reservations_status_check'
  ) THEN
    ALTER TABLE reservations
      ADD CONSTRAINT reservations_status_check
      CHECK (status IN ('confirmed', 'cancelled', 'completed', 'no_show'));
  END IF;
END $$;

-- profile_id artık kullanılmıyor
ALTER TABLE reservations DROP COLUMN IF EXISTS profile_id;

-- orders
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

-- Eski siparişlere order_number ata
UPDATE orders
SET order_number = 'QR' || to_char(created_at, 'YYMMDD') || lpad((abs(hashtext(id::text)) % 10000)::text, 4, '0')
WHERE order_number IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS orders_order_number_unique ON orders(order_number);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = 'orders_table_id_fkey'
    ) THEN
      ALTER TABLE orders
        ADD CONSTRAINT orders_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_order_type_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_order_type_check
      CHECK (order_type IN ('dine_in', 'delivery'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_status_check
      CHECK (status IN ('pending', 'preparing', 'ready', 'delivered', 'cancelled'));
  END IF;
END $$;

ALTER TABLE orders DROP COLUMN IF EXISTS profile_id;

-- order_items
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS unit_price integer DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS total_price integer DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS notes text;

UPDATE order_items oi
SET name = mi.name
FROM menu_items mi
WHERE oi.menu_item_id = mi.id AND oi.name IS NULL;

UPDATE order_items SET name = 'Ürün' WHERE name IS NULL;
ALTER TABLE order_items ALTER COLUMN name SET NOT NULL;

ALTER TABLE order_items ALTER COLUMN menu_item_id DROP NOT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name LIKE '%order_items_menu_item_id%'
      AND constraint_type = 'FOREIGN KEY'
  ) THEN
    ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_item_id_fkey;
    ALTER TABLE order_items
      ADD CONSTRAINT order_items_menu_item_id_fkey
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL;
  END IF;
END $$;

-- order_item_options (yeni tablo)
CREATE TABLE IF NOT EXISTS order_item_options (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id uuid REFERENCES order_items(id) ON DELETE CASCADE,
  option_name text NOT NULL,
  price_modifier integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- delivery_addresses: profile_id → order_id yapısı
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES orders(id) ON DELETE CASCADE;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS district text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS neighborhood text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS floor text;
ALTER TABLE delivery_addresses ADD COLUMN IF NOT EXISTS apartment text;

ALTER TABLE delivery_addresses DROP COLUMN IF EXISTS profile_id;
