create extension if not exists "uuid-ossp";

-- =============================================================================
-- QRServis - Tam şema (son hali)
-- =============================================================================
-- SIFIRDAN KURULUM: Bu dosyayı Supabase SQL Editor'da çalıştırın.
-- MEVCUT VERİTABANI GÜNCELLEME: db-migrations/ klasöründeki dosyaları kullanın.
-- =============================================================================

-- Profiller (auth.users ile eşleşir)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table businesses (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique,
  logo_url text,
  address text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table business_users (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  role text check (role in ('admin', 'kitchen', 'waiter')),
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz,
  unique(business_id, profile_id)
);

create table categories (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  name text not null,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table menu_items (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  name text not null,
  description text,
  price integer not null default 0,
  image_url text,
  is_active boolean default true,
  out_of_stock boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table menu_item_tags (
  id uuid primary key default uuid_generate_v4(),
  menu_item_id uuid references menu_items(id) on delete cascade,
  tag text not null,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table option_groups (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  name text not null,
  is_required boolean default false,
  max_selections integer default 1,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table option_items (
  id uuid primary key default uuid_generate_v4(),
  option_group_id uuid references option_groups(id) on delete cascade,
  name text not null,
  price_modifier integer default 0,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table menu_item_option_groups (
  id uuid primary key default uuid_generate_v4(),
  menu_item_id uuid references menu_items(id) on delete cascade,
  option_group_id uuid references option_groups(id) on delete cascade,
  created_at timestamptz default now(),
  unique(menu_item_id, option_group_id)
);

create table restaurant_tables (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  name text not null,
  description text,
  capacity integer default 2,
  location text check (location in ('ic_mekan', 'dis_mekan', 'bahce', 'vip', 'cam_kenari')),
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table reservations (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  table_id uuid references restaurant_tables(id) on delete set null,
  customer_name text,
  customer_phone text,
  guest_count integer default 2,
  reservation_time timestamptz not null,
  status text default 'confirmed' check (status in ('confirmed', 'cancelled', 'completed', 'no_show')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table orders (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  order_number text unique,
  table_id uuid references restaurant_tables(id) on delete set null,
  customer_name text,
  customer_phone text,
  order_type text check (order_type in ('dine_in', 'delivery')),
  status text default 'pending' check (status in ('pending', 'preparing', 'ready', 'delivered', 'cancelled')),
  scheduled_time timestamptz,
  subtotal integer default 0,
  delivery_fee integer default 0,
  tip_percent integer default 0,
  tip_amount integer default 0,
  total_amount integer default 0,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  menu_item_id uuid references menu_items(id) on delete set null,
  name text not null,
  quantity integer default 1,
  unit_price integer default 0,
  total_price integer default 0,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table order_item_options (
  id uuid primary key default uuid_generate_v4(),
  order_item_id uuid references order_items(id) on delete cascade,
  option_name text not null,
  price_modifier integer default 0,
  created_at timestamptz default now()
);

create table delivery_addresses (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  city text,
  district text,
  neighborhood text,
  address text,
  floor text,
  apartment text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  amount integer not null,
  tip_amount integer default 0,
  payment_method text default 'card',
  status text default 'completed',
  card_holder text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table kitchen_queue (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  business_id uuid references businesses(id) on delete cascade,
  status text default 'pending' check (status in ('pending', 'preparing', 'ready')),
  ready_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table waiter_tasks (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  business_id uuid references businesses(id) on delete cascade,
  table_id uuid references restaurant_tables(id) on delete set null,
  status text default 'ready' check (status in ('ready', 'serving', 'delivered')),
  ready_at timestamptz default now(),
  served_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table cash_reports (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  report_date date not null,
  total_sales integer default 0,
  total_orders integer default 0,
  average_order_amount integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table business_settings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade unique,
  order_acceptance boolean default true,
  delivery_service boolean default true,
  delivery_fee integer default 0,
  minimum_order_amount integer default 0,
  opening_time time default '09:00',
  closing_time time default '23:00',
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table qr_codes (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  table_id uuid references restaurant_tables(id) on delete cascade,
  qr_data text,
  qr_image text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table activity_logs (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  action text,
  entity_type text,
  entity_id uuid,
  details jsonb,
  created_at timestamptz default now()
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  message text,
  is_read boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

-- Realtime için publication
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table kitchen_queue;
alter publication supabase_realtime add table waiter_tasks;
alter publication supabase_realtime add table reservations;

-- İndeksler
create index idx_orders_business_status on orders(business_id, status) where deleted_at is null;
create index idx_orders_phone on orders(customer_phone) where deleted_at is null;
create index idx_menu_items_category on menu_items(category_id) where deleted_at is null;
create index idx_kitchen_queue_status on kitchen_queue(business_id, status) where deleted_at is null;
create index idx_waiter_tasks_status on waiter_tasks(business_id, status) where deleted_at is null;
create index idx_reservations_time on reservations(business_id, reservation_time) where deleted_at is null;
