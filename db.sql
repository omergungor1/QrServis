create extension if not exists "uuid-ossp";

create table profiles (
  id uuid primary key default uuid_generate_v4(),
  name text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table businesses (
  id uuid primary key default uuid_generate_v4(),
  name text,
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
  role text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table categories (
  id uuid primary key default uuid_generate_v4(),
  name text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table menu_items (
  id uuid primary key default uuid_generate_v4(),
  name text,
  description text,
  price integer,
  category_id uuid references categories(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table orders (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  total_amount integer,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  menu_item_id uuid references menu_items(id) on delete cascade,
  quantity integer,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table reservations (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  table_id uuid,
  reservation_time timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table delivery_addresses (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade,
  address text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  amount integer,
  payment_method text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table kitchen_queue (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  status text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table waiter_tasks (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  status text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table cash_reports (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  total_sales integer,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table business_settings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  order_acceptance boolean,
  delivery_service boolean,
  delivery_fee integer,
  minimum_order_amount integer,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table qr_codes (
  id uuid primary key default uuid_generate_v4(),
  table_id uuid,
  qr_image text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  message text,
  created_at timestamptz default now(),
  updated_at timestamptz,
  deleted_at timestamptz
);
