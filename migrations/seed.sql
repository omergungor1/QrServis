-- Örnek veri: Supabase SQL Editor'da çalıştırın
-- Önce db.sql şemasını uygulayın

-- İşletme
insert into businesses (id, name, slug, address, phone)
values (
  'a0000000-0000-0000-0000-000000000001',
  'QRServis Demo Restoran',
  'demo',
  'İstanbul, Kadıköy, Moda Caddesi No:1',
  '0216 555 00 00'
);

insert into business_settings (business_id, order_acceptance, delivery_service, delivery_fee, minimum_order_amount, opening_time, closing_time)
values (
  'a0000000-0000-0000-0000-000000000001',
  true, true, 2500, 10000, '09:00', '23:00'
);

-- Kategoriler
insert into categories (id, business_id, name, sort_order) values
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Kahvaltı', 1),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Ana Yemekler', 2),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Tatlılar', 3),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'İçecekler', 4);

-- Menü ürünleri (fiyatlar kuruş cinsinden)
insert into menu_items (id, business_id, category_id, name, description, price, image_url, is_active) values
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Serpme Kahvaltı', 'Zengin serpme kahvaltı tabağı', 35000, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400', true),
  ('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Menemen', 'Taze domates ve biberle', 12000, 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e9?w=400', true),
  ('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'Izgara Köfte', 'El yapımı ızgara köfte, pilav ve salata', 28000, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400', true),
  ('c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'Tavuk Şiş', 'Marine edilmiş tavuk şiş', 26000, 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400', true),
  ('c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'Künefe', 'Antep fıstıklı künefe', 15000, 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400', true),
  ('c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'Türk Kahvesi', 'Geleneksel Türk kahvesi', 6000, 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400', true),
  ('c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'Taze Sıkılmış Portakal', 'Günlük taze portakal suyu', 8000, 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400', true);

-- Etiketler
insert into menu_item_tags (menu_item_id, tag) values
  ('c0000000-0000-0000-0000-000000000001', 'Organik'),
  ('c0000000-0000-0000-0000-000000000001', 'Doğal'),
  ('c0000000-0000-0000-0000-000000000003', 'Acılı'),
  ('c0000000-0000-0000-0000-000000000004', 'Glutensiz'),
  ('c0000000-0000-0000-0000-000000000005', 'Vegan');

-- Opsiyon grupları
insert into option_groups (id, business_id, name, is_required, max_selections) values
  ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Boyut', true, 1),
  ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Ekstralar', false, 5);

insert into option_items (option_group_id, name, price_modifier, sort_order) values
  ('d0000000-0000-0000-0000-000000000001', 'Küçük', 0, 1),
  ('d0000000-0000-0000-0000-000000000001', 'Orta', 1500, 2),
  ('d0000000-0000-0000-0000-000000000001', 'Büyük', 3000, 3),
  ('d0000000-0000-0000-0000-000000000002', 'Extra Tavuk', 2000, 1),
  ('d0000000-0000-0000-0000-000000000002', 'Kaşar', 1000, 2),
  ('d0000000-0000-0000-0000-000000000002', 'Avokado', 1500, 3),
  ('d0000000-0000-0000-0000-000000000002', 'Sos', 500, 4);

-- Ürünlere opsiyon bağla
insert into menu_item_option_groups (menu_item_id, option_group_id) values
  ('c0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000001'),
  ('c0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000002'),
  ('c0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000001'),
  ('c0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000002');

-- Masalar
insert into restaurant_tables (id, business_id, name, description, capacity, location) values
  ('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Masa 1', 'Pencere kenarı', 2, 'cam_kenari'),
  ('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Masa 2', 'İç mekan', 4, 'ic_mekan'),
  ('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Masa 3', 'Bahçe', 6, 'bahce'),
  ('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'VIP 1', 'Özel oda', 8, 'vip');
