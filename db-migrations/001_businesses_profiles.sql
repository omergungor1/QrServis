-- =============================================================================
-- QRServis DB Migration 001
-- businesses, profiles, business_users güncellemeleri
-- =============================================================================
-- Ön koşul: Eski db.sql şeması Supabase'de mevcut olmalı.
-- Sıfırdan kurulum için db.sql kullanın, bu dosyayı çalıştırmayın.
-- =============================================================================

create extension if not exists "uuid-ossp";
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS logo_url text;

-- Mevcut kayıtlar için slug üret (name boşsa id kullan)
UPDATE businesses
SET slug = lower(regexp_replace(coalesce(nullif(trim(name), ''), id::text), '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

ALTER TABLE businesses ALTER COLUMN name SET NOT NULL;

-- slug unique (null olmayanlar için)
CREATE UNIQUE INDEX IF NOT EXISTS businesses_slug_unique ON businesses(slug) WHERE slug IS NOT NULL;
-- Alternatif: tam unique constraint (null tek seferde kabul edilir)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'businesses_slug_key'
  ) THEN
    ALTER TABLE businesses ADD CONSTRAINT businesses_slug_key UNIQUE (slug);
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- profiles → auth.users bağlantısı
-- UYARI: profiles.id değerleri auth.users tablosunda mevcut olmalıdır.
-- Eşleşmeyen kayıt varsa önce auth kullanıcısı oluşturup id'leri eşitleyin.
ALTER TABLE profiles ALTER COLUMN id DROP DEFAULT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_id_fkey'
  ) THEN
    ALTER TABLE profiles
      ADD CONSTRAINT profiles_id_fkey
      FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- business_users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_users_role_check'
  ) THEN
    ALTER TABLE business_users
      ADD CONSTRAINT business_users_role_check
      CHECK (role IN ('admin', 'kitchen', 'waiter'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_users_business_id_profile_id_key'
  ) THEN
    ALTER TABLE business_users
      ADD CONSTRAINT business_users_business_id_profile_id_key
      UNIQUE (business_id, profile_id);
  END IF;
END $$;
