-- qr_codes: eksik kolonlar (Supabase şema uyumu)
-- Hata: Could not find the 'qr_data' column of 'qr_codes' in the schema cache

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

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'restaurant_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'qr_codes_table_id_fkey') THEN
      ALTER TABLE qr_codes
        ADD CONSTRAINT qr_codes_table_id_fkey
        FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE CASCADE;
    END IF;
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_qr_codes_table ON qr_codes(table_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_qr_codes_business ON qr_codes(business_id) WHERE deleted_at IS NULL;
