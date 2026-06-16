-- =============================================================================
-- QRServis DB Migration 005
-- payments, kitchen_queue, waiter_tasks, cash_reports,
-- business_settings, qr_codes, notifications, activity_logs
-- =============================================================================

-- payments
ALTER TABLE payments ADD COLUMN IF NOT EXISTS tip_amount integer DEFAULT 0;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS status text DEFAULT 'completed';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS card_holder text;
ALTER TABLE payments ALTER COLUMN amount SET NOT NULL;

-- kitchen_queue
ALTER TABLE kitchen_queue ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE kitchen_queue ADD COLUMN IF NOT EXISTS ready_at timestamptz;
ALTER TABLE kitchen_queue ALTER COLUMN status SET DEFAULT 'pending';

UPDATE kitchen_queue kq
SET business_id = o.business_id
FROM orders o
WHERE kq.order_id = o.id AND kq.business_id IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'kitchen_queue_status_check') THEN
    ALTER TABLE kitchen_queue ADD CONSTRAINT kitchen_queue_status_check
      CHECK (status IN ('pending', 'preparing', 'ready'));
  END IF;
END $$;

-- waiter_tasks
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS table_id uuid;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS ready_at timestamptz DEFAULT now();
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS served_at timestamptz;
ALTER TABLE waiter_tasks ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
ALTER TABLE waiter_tasks ALTER COLUMN status SET DEFAULT 'ready';

UPDATE waiter_tasks wt
SET business_id = o.business_id,
    table_id = o.table_id
FROM orders o
WHERE wt.order_id = o.id AND wt.business_id IS NULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'waiter_tasks_table_id_fkey') THEN
      ALTER TABLE waiter_tasks
        ADD CONSTRAINT waiter_tasks_table_id_fkey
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

-- cash_reports
ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS report_date date;
ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS total_orders integer DEFAULT 0;
ALTER TABLE cash_reports ADD COLUMN IF NOT EXISTS average_order_amount integer DEFAULT 0;

UPDATE cash_reports SET report_date = created_at::date WHERE report_date IS NULL;
ALTER TABLE cash_reports ALTER COLUMN report_date SET NOT NULL;

-- business_settings
ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS opening_time time DEFAULT '09:00';
ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS closing_time time DEFAULT '23:00';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_settings_business_id_key'
  ) THEN
    ALTER TABLE business_settings ADD CONSTRAINT business_settings_business_id_key UNIQUE (business_id);
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- qr_codes
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'qr_codes_table_id_fkey') THEN
      ALTER TABLE qr_codes
        ADD CONSTRAINT qr_codes_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

-- activity_logs (yeni tablo)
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
