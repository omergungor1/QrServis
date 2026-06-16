-- Auth kullanıcı kurulumu (Supabase Dashboard > Authentication > Users'dan kullanıcı oluşturduktan sonra)
-- user_id'yi oluşturduğunuz kullanıcının UUID'si ile değiştirin

-- Admin kullanıcı örneği:
-- insert into profiles (id, name, phone) values ('USER_UUID_BURAYA', 'Admin', '05000000000');
-- insert into business_users (business_id, profile_id, role) values ('a0000000-0000-0000-0000-000000000001', 'USER_UUID_BURAYA', 'admin');

-- Mutfak kullanıcısı:
-- insert into profiles (id, name, phone) values ('KITCHEN_USER_UUID', 'Mutfak', '05000000001');
-- insert into business_users (business_id, profile_id, role) values ('a0000000-0000-0000-0000-000000000001', 'KITCHEN_USER_UUID', 'kitchen');

-- Garson kullanıcısı:
-- insert into profiles (id, name, phone) values ('WAITER_USER_UUID', 'Garson', '05000000002');
-- insert into business_users (business_id, profile_id, role) values ('a0000000-0000-0000-0000-000000000001', 'WAITER_USER_UUID', 'waiter');
