-- =============================================================================
-- QRServis DB Migration 006
-- İndeksler ve Supabase Realtime publication
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_orders_business_status ON orders(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_kitchen_queue_status ON kitchen_queue(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_waiter_tasks_status ON waiter_tasks(business_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_reservations_time ON reservations(business_id, reservation_time) WHERE deleted_at IS NULL;

-- Realtime (tablo zaten publication'da ise hata verebilir, güvenli ekleme)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE orders;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE kitchen_queue;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE waiter_tasks;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE reservations;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
