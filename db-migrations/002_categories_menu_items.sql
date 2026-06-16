-- =============================================================================
-- QRServis DB Migration 002
-- categories, menu_items güncellemeleri
-- =============================================================================

ALTER TABLE categories ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- İlk işletmeye bağla (tek işletme varsayımı)
UPDATE categories
SET business_id = (SELECT id FROM businesses ORDER BY created_at LIMIT 1)
WHERE business_id IS NULL;

ALTER TABLE categories ALTER COLUMN name SET NOT NULL;

-- menu_items
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS out_of_stock boolean DEFAULT false;

UPDATE menu_items mi
SET business_id = c.business_id
FROM categories c
WHERE mi.category_id = c.id AND mi.business_id IS NULL;

UPDATE menu_items
SET business_id = (SELECT id FROM businesses ORDER BY created_at LIMIT 1)
WHERE business_id IS NULL;

ALTER TABLE menu_items ALTER COLUMN price SET DEFAULT 0;
ALTER TABLE menu_items ALTER COLUMN price SET NOT NULL;
ALTER TABLE menu_items ALTER COLUMN name SET NOT NULL;
