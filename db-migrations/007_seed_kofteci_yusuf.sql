-- =============================================================================
-- QRServis Seed 007 - Köfteci Yusuf
-- =============================================================================
-- Ön koşul:
--   1. db.sql şeması kurulu olmalı
--   2. Supabase Auth'ta kullanıcı mevcut olmalı:
--      id = c66e4e7c-0066-4526-b462-b77cf30a45ed
--
-- Çalıştırma: Supabase SQL Editor'da bu dosyayı çalıştırın
--
-- Sonrasında .env dosyasına ekleyin:
--   NEXT_PUBLIC_DEFAULT_BUSINESS_ID=f0000000-0000-0000-0000-000000000001
-- =============================================================================

-- Sabit ID'ler
-- business   : f0000000-0000-0000-0000-000000000001
-- profile    : c66e4e7c-0066-4526-b462-b77cf30a45ed (auth.users)

-- -----------------------------------------------------------------------------
-- Profil
-- -----------------------------------------------------------------------------
INSERT INTO profiles (id, name, phone)
VALUES (
  'c66e4e7c-0066-4526-b462-b77cf30a45ed',
  'Yusuf Admin',
  '05321234567'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- İşletme: Köfteci Yusuf
-- -----------------------------------------------------------------------------
INSERT INTO businesses (id, name, slug, logo_url, address, phone)
VALUES (
  'f0000000-0000-0000-0000-000000000001',
  'Köfteci Yusuf',
  'kofteci-yusuf',
  'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=200',
  'İstanbul, Üsküdar, Bağlarbaşı Caddesi No:42',
  '0216 444 00 42'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  logo_url = EXCLUDED.logo_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  updated_at = now();

-- Admin kullanıcı bağlantısı
INSERT INTO business_users (business_id, profile_id, role)
VALUES (
  'f0000000-0000-0000-0000-000000000001',
  'c66e4e7c-0066-4526-b462-b77cf30a45ed',
  'admin'
)
ON CONFLICT (business_id, profile_id) DO UPDATE SET
  role = EXCLUDED.role,
  updated_at = now();

-- İşletme ayarları
INSERT INTO business_settings (
  business_id,
  order_acceptance,
  delivery_service,
  delivery_fee,
  minimum_order_amount,
  opening_time,
  closing_time
)
VALUES (
  'f0000000-0000-0000-0000-000000000001',
  true,
  true,
  3000,   -- 30 TL paket servis (kuruş)
  15000,  -- 150 TL min sipariş
  '10:00',
  '23:30'
)
ON CONFLICT (business_id) DO UPDATE SET
  order_acceptance = EXCLUDED.order_acceptance,
  delivery_service = EXCLUDED.delivery_service,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order_amount = EXCLUDED.minimum_order_amount,
  opening_time = EXCLUDED.opening_time,
  closing_time = EXCLUDED.closing_time,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- Kategoriler
-- -----------------------------------------------------------------------------
INSERT INTO categories (id, business_id, name, sort_order) VALUES
  ('f1000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Köfteler', 1),
  ('f1000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'Izgaralar', 2),
  ('f1000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', 'Salatalar', 3),
  ('f1000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', 'Yan Lezzetler', 4),
  ('f1000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000001', 'İçecekler', 5),
  ('f1000000-0000-0000-0000-000000000006', 'f0000000-0000-0000-0000-000000000001', 'Tatlılar', 6)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- Menü ürünleri (fiyatlar kuruş cinsinden)
-- -----------------------------------------------------------------------------
INSERT INTO menu_items (id, business_id, category_id, name, description, price, image_url, is_active, out_of_stock) VALUES
  -- Köfteler
  ('f2000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000001',
   'Ekmek Arası Köfte', 'Odun ateşinde pişmiş köfte, domates, soğan, maydanoz', 18000,
   'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000001',
   'Kasap Köfte', 'Günlük çekilmiş dana kıyma, ızgara köfte', 32000,
   'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000001',
   'İnegöl Köfte', 'Geleneksel İnegöl usulü, pilav ve közlenmiş biber', 29000,
   'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000001',
   'Adana Kebap', 'Acılı el yapımı kebap, lavaş ve közlenmiş domates', 34000,
   'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400', true, false),
  -- Izgaralar
  ('f2000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000002',
   'Tavuk Şiş', 'Marine tavuk göğsü, pilav ve salata', 27000,
   'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000006', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000002',
   'Kuzu Şiş', 'Özel marine kuzu eti', 42000,
   'https://images.unsplash.com/photo-1544025162-d76694265947?w=400', true, false),
  -- Salatalar
  ('f2000000-0000-0000-0000-000000000007', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000003',
   'Çoban Salata', 'Domates, salatalık, soğan, maydanoz', 9000,
   'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000008', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000003',
   'Mevsim Salata', 'Taze yeşillikler, nar ekşili sos', 11000,
   'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400', true, false),
  -- Yan Lezzetler
  ('f2000000-0000-0000-0000-000000000009', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000004',
   'Pilav', 'Tereyağlı bulgur pilavı', 6000,
   'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000010', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000004',
   'Patates Kızartması', 'Çıtır patates, özel baharatlı', 8000,
   'https://images.unsplash.com/photo-1630387343476-a86cd6a37109?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000011', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000004',
   'Humus', 'Ev yapımı humus, zeytinyağı', 7500,
   'https://images.unsplash.com/photo-1572802413454-2ee8c0e3b68d?w=400', true, false),
  -- İçecekler
  ('f2000000-0000-0000-0000-000000000012', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000005',
   'Ayran', 'Köpüklü ev yapımı ayran', 4000,
   'https://images.unsplash.com/photo-1563636612118-bc7c860498ca?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000013', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000005',
   'Şalgam', 'Acılı / Acısız', 4500,
   'https://images.unsplash.com/photo-1546173159-315724a31696?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000014', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000005',
   'Türk Kahvesi', 'Geleneksel Türk kahvesi', 6000,
   'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000015', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000005',
   'Kola', '330ml', 5000,
   'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400', true, false),
  -- Tatlılar
  ('f2000000-0000-0000-0000-000000000016', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000006',
   'Künefe', 'Antep fıstıklı sıcak künefe', 16000,
   'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400', true, false),
  ('f2000000-0000-0000-0000-000000000017', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000006',
   'Sütlaç', 'Fırında karamelize sütlaç', 9000,
   'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', true, false)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  is_active = EXCLUDED.is_active,
  out_of_stock = EXCLUDED.out_of_stock,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- Ürün etiketleri
-- -----------------------------------------------------------------------------
DELETE FROM menu_item_tags
WHERE menu_item_id IN (
  SELECT id FROM menu_items WHERE business_id = 'f0000000-0000-0000-0000-000000000001'
);

INSERT INTO menu_item_tags (menu_item_id, tag) VALUES
  ('f2000000-0000-0000-0000-000000000002', 'Doğal'),
  ('f2000000-0000-0000-0000-000000000003', 'Organik'),
  ('f2000000-0000-0000-0000-000000000004', 'Acılı'),
  ('f2000000-0000-0000-0000-000000000006', 'Glutensiz'),
  ('f2000000-0000-0000-0000-000000000007', 'Vegan'),
  ('f2000000-0000-0000-0000-000000000011', 'Vegan');

-- -----------------------------------------------------------------------------
-- Opsiyon grupları
-- -----------------------------------------------------------------------------
INSERT INTO option_groups (id, business_id, name, is_required, max_selections) VALUES
  ('f3000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Porsiyon', true, 1),
  ('f3000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'Ekstralar', false, 6),
  ('f3000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', 'Pişirme', false, 1),
  ('f3000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', 'Şalgam Tercihi', true, 1)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  is_required = EXCLUDED.is_required,
  max_selections = EXCLUDED.max_selections,
  updated_at = now();

-- Opsiyon kalemleri (mevcutları temizleyip yeniden ekle)
DELETE FROM option_items
WHERE option_group_id IN (
  SELECT id FROM option_groups WHERE business_id = 'f0000000-0000-0000-0000-000000000001'
);

INSERT INTO option_items (option_group_id, name, price_modifier, sort_order) VALUES
  -- Porsiyon
  ('f3000000-0000-0000-0000-000000000001', 'Yarım Porsiyon', 0, 1),
  ('f3000000-0000-0000-0000-000000000001', 'Tam Porsiyon', 2000, 2),
  ('f3000000-0000-0000-0000-000000000001', 'Duble Porsiyon', 5000, 3),
  -- Ekstralar
  ('f3000000-0000-0000-0000-000000000002', 'Ekstra Köfte', 2500, 1),
  ('f3000000-0000-0000-0000-000000000002', 'Kaşar', 1200, 2),
  ('f3000000-0000-0000-0000-000000000002', 'Acı Sos', 300, 3),
  ('f3000000-0000-0000-0000-000000000002', 'Cacık', 800, 4),
  ('f3000000-0000-0000-0000-000000000002', 'Turşu', 400, 5),
  ('f3000000-0000-0000-0000-000000000002', 'Lavaş', 500, 6),
  -- Pişirme
  ('f3000000-0000-0000-0000-000000000003', 'Az Pişmiş', 0, 1),
  ('f3000000-0000-0000-0000-000000000003', 'Orta', 0, 2),
  ('f3000000-0000-0000-0000-000000000003', 'İyi Pişmiş', 0, 3),
  -- Şalgam
  ('f3000000-0000-0000-0000-000000000004', 'Acısız', 0, 1),
  ('f3000000-0000-0000-0000-000000000004', 'Acılı', 0, 2);

-- Ürünlere opsiyon bağla
DELETE FROM menu_item_option_groups
WHERE menu_item_id IN (
  SELECT id FROM menu_items WHERE business_id = 'f0000000-0000-0000-0000-000000000001'
);

INSERT INTO menu_item_option_groups (menu_item_id, option_group_id) VALUES
  -- Köfte ürünleri → Porsiyon + Ekstralar + Pişirme
  ('f2000000-0000-0000-0000-000000000002', 'f3000000-0000-0000-0000-000000000001'),
  ('f2000000-0000-0000-0000-000000000002', 'f3000000-0000-0000-0000-000000000002'),
  ('f2000000-0000-0000-0000-000000000002', 'f3000000-0000-0000-0000-000000000003'),
  ('f2000000-0000-0000-0000-000000000003', 'f3000000-0000-0000-0000-000000000001'),
  ('f2000000-0000-0000-0000-000000000003', 'f3000000-0000-0000-0000-000000000002'),
  ('f2000000-0000-0000-0000-000000000003', 'f3000000-0000-0000-0000-000000000003'),
  ('f2000000-0000-0000-0000-000000000004', 'f3000000-0000-0000-0000-000000000001'),
  ('f2000000-0000-0000-0000-000000000004', 'f3000000-0000-0000-0000-000000000002'),
  ('f2000000-0000-0000-0000-000000000004', 'f3000000-0000-0000-0000-000000000003'),
  -- Izgara ürünleri → Porsiyon + Ekstralar
  ('f2000000-0000-0000-0000-000000000005', 'f3000000-0000-0000-0000-000000000001'),
  ('f2000000-0000-0000-0000-000000000005', 'f3000000-0000-0000-0000-000000000002'),
  ('f2000000-0000-0000-0000-000000000006', 'f3000000-0000-0000-0000-000000000001'),
  ('f2000000-0000-0000-0000-000000000006', 'f3000000-0000-0000-0000-000000000002'),
  -- Şalgam → Şalgam Tercihi
  ('f2000000-0000-0000-0000-000000000013', 'f3000000-0000-0000-0000-000000000004');

-- -----------------------------------------------------------------------------
-- Masalar
-- -----------------------------------------------------------------------------
INSERT INTO restaurant_tables (id, business_id, name, description, capacity, location) VALUES
  ('f4000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Masa 1', 'Cam kenarı, 2 kişilik', 2, 'cam_kenari'),
  ('f4000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'Masa 2', 'İç mekan', 4, 'ic_mekan'),
  ('f4000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', 'Masa 3', 'İç mekan', 4, 'ic_mekan'),
  ('f4000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', 'Masa 4', 'İç mekan, geniş', 6, 'ic_mekan'),
  ('f4000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000001', 'Bahçe 1', 'Açık alan', 6, 'bahce'),
  ('f4000000-0000-0000-0000-000000000006', 'f0000000-0000-0000-0000-000000000001', 'Bahçe 2', 'Açık alan, aile masası', 8, 'bahce'),
  ('f4000000-0000-0000-0000-000000000007', 'f0000000-0000-0000-0000-000000000001', 'VIP Salon', 'Özel oda, rezervasyonlu', 10, 'vip'),
  ('f4000000-0000-0000-0000-000000000008', 'f0000000-0000-0000-0000-000000000001', 'Dış Mekan 1', 'Cadde cepheli', 4, 'dis_mekan')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  capacity = EXCLUDED.capacity,
  location = EXCLUDED.location,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- Özet (kontrol sorgusu - isteğe bağlı çalıştırın)
-- -----------------------------------------------------------------------------
-- SELECT 'Köfteci Yusuf seed tamamlandı' AS mesaj;
-- SELECT count(*) AS kategori FROM categories WHERE business_id = 'f0000000-0000-0000-0000-000000000001';
-- SELECT count(*) AS urun FROM menu_items WHERE business_id = 'f0000000-0000-0000-0000-000000000001';
-- SELECT count(*) AS masa FROM restaurant_tables WHERE business_id = 'f0000000-0000-0000-0000-000000000001';
