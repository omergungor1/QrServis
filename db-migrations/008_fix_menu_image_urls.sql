-- =============================================================================
-- QRServis Migration 008 - Kırık menü görsellerini düzelt
-- Supabase SQL Editor'da çalıştırın
-- =============================================================================

UPDATE menu_items
SET image_url = 'https://images.unsplash.com/photo-1630387343476-a86cd6a37109?w=400',
    updated_at = now()
WHERE image_url LIKE '%photo-1573080496216-b82ea897b1b0%';

UPDATE menu_items
SET image_url = 'https://images.unsplash.com/photo-1563636612118-bc7c860498ca?w=400',
    updated_at = now()
WHERE image_url LIKE '%photo-1628556270448-4ffc53d28625%';

UPDATE menu_items
SET image_url = 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400',
    updated_at = now()
WHERE image_url LIKE '%plus.unsplash.com%';

UPDATE menu_items
SET image_url = 'https://images.unsplash.com/photo-1572802413454-2ee8c0e3b68d?w=400',
    updated_at = now()
WHERE image_url LIKE '%photo-1577805947697-89e18233bd09%';

UPDATE menu_items
SET image_url = 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
    updated_at = now()
WHERE image_url LIKE '%photo-1516684669134-de6f7d473a8a%';
