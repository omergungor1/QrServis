-- =============================================================================
-- QRServis DB Migration 003
-- Yeni tablolar: menu_item_tags, option_groups, option_items,
-- menu_item_option_groups, restaurant_tables
-- =============================================================================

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
