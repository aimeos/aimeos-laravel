-- SHOPARA pazaryeri genişletmeleri (ekleyici / additive).
-- Mevcut tabloları, verileri ve RLS politikaları DEĞİŞTİRMEZ; yalnızca yeni
-- sütunlar, yeni tablolar ve yeni politikalar ekler.
-- Güvenlik: yönetici yetkisi yalnızca sunucu tarafında is_admin() ile doğrulanır.

-- ===========================================================================
-- 1) Yönetici rolü (profiles)
-- ===========================================================================
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('customer','admin'));

-- Güvenli yönetici kontrolü (RLS içinde ve uygulama kodunda kullanılır).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Yalnızca oturum açmış kullanıcılar çağırabilir (anon çağıramaz).
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Rol alanı yalnızca bir yönetici tarafından değiştirilebilir.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.role = 'admin' and not public.is_admin() then
    raise exception 'yetkisiz rol ataması engellendi';
  end if;
  if tg_op = 'UPDATE' and new.role is distinct from old.role and not public.is_admin() then
    raise exception 'yetkisiz rol değişikliği engellendi';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- ===========================================================================
-- 2) Mağaza başvuru alanları
-- ===========================================================================
alter table public.stores add column if not exists contact_email text;
alter table public.stores add column if not exists contact_phone text;
alter table public.stores add column if not exists address text;
alter table public.stores add column if not exists city text;
alter table public.stores add column if not exists review_note text;
alter table public.stores add column if not exists reviewed_at timestamptz;

-- ===========================================================================
-- 3) Ürün alanları: öne çıkarma ve özellik tablosu
-- ===========================================================================
alter table public.products add column if not exists is_featured boolean not null default false;
alter table public.products add column if not exists attributes jsonb;

-- ===========================================================================
-- 4) Yeni tablolar
-- ===========================================================================
create table if not exists public.store_images (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('product','store','order','user')),
  target_id uuid,
  reason text not null check (char_length(reason) between 2 and 160),
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

create index if not exists store_images_store_idx on public.store_images(store_id, position);
create index if not exists reports_status_idx on public.reports(status, created_at desc);

-- ===========================================================================
-- 5) RLS etkinleştirme (yeni tablolar)
-- ===========================================================================
alter table public.store_images enable row level security;
alter table public.reports enable row level security;
alter table public.platform_settings enable row level security;

-- ===========================================================================
-- 6) Yeni politikalar
-- ===========================================================================

-- Mağaza görselleri: herkese açık okuma (onaylı mağazalar), sahip yönetim, admin.
drop policy if exists "active store images are public" on public.store_images;
create policy "active store images are public" on public.store_images
  for select to anon,authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.status = 'active'));

drop policy if exists "owners manage store images" on public.store_images;
create policy "owners manage store images" on public.store_images
  for all to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));

drop policy if exists "admins manage store images" on public.store_images;
create policy "admins manage store images" on public.store_images
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Şikâyet/raporlar: bildiren kişi ekler ve kendi kaydını görür; admin yönetir.
drop policy if exists "users insert own reports" on public.reports;
create policy "users insert own reports" on public.reports
  for insert to authenticated
  with check ((select auth.uid()) = reporter_id);

drop policy if exists "users read own reports" on public.reports;
create policy "users read own reports" on public.reports
  for select to authenticated
  using ((select auth.uid()) = reporter_id);

drop policy if exists "admins manage reports" on public.reports;
create policy "admins manage reports" on public.reports
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Platform ayarları: herkese açık okuma, yalnızca admin yazma.
drop policy if exists "settings are readable" on public.platform_settings;
create policy "settings are readable" on public.platform_settings
  for select to anon,authenticated
  using (true);

drop policy if exists "admins manage settings" on public.platform_settings;
create policy "admins manage settings" on public.platform_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Satıcılar kendi satış satırlarını ve bağlı siparişleri görebilir.
drop policy if exists "sellers read own order items" on public.order_items;
create policy "sellers read own order items" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.stores s
    where s.id = store_id and s.owner_id = (select auth.uid())
  ));

drop policy if exists "sellers read orders containing own items" on public.orders;
create policy "sellers read orders containing own items" on public.orders
  for select to authenticated
  using (exists (
    select 1
    from public.order_items oi
    join public.stores s on s.id = oi.store_id
    where oi.order_id = id and s.owner_id = (select auth.uid())
  ));

-- ===========================================================================
-- 7) Yönetici politikaları (mevcut politikaları EKLER, silmez)
-- ===========================================================================

-- Profiller: admin tümünü okuyabilir (istatistik ve kullanıcı yönetimi).
drop policy if exists "admins read all profiles" on public.profiles;
create policy "admins read all profiles" on public.profiles
  for select to authenticated
  using (public.is_admin());

-- Mağazalar: admin tümünü okur ve günceller (onay/ret).
drop policy if exists "admins read all stores" on public.stores;
create policy "admins read all stores" on public.stores
  for select to authenticated
  using (public.is_admin());

drop policy if exists "admins update stores" on public.stores;
create policy "admins update stores" on public.stores
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Ürünler: admin okur, günceller, siler.
drop policy if exists "admins read all products" on public.products;
create policy "admins read all products" on public.products
  for select to authenticated
  using (public.is_admin());

drop policy if exists "admins update products" on public.products;
create policy "admins update products" on public.products
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins delete products" on public.products;
create policy "admins delete products" on public.products
  for delete to authenticated
  using (public.is_admin());

-- Kategoriler: admin oluşturur, günceller, siler.
drop policy if exists "admins insert categories" on public.categories;
create policy "admins insert categories" on public.categories
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admins update categories" on public.categories;
create policy "admins update categories" on public.categories
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins delete categories" on public.categories;
create policy "admins delete categories" on public.categories
  for delete to authenticated
  using (public.is_admin());

-- ===========================================================================
-- 8) Yetkilendirmeler (grants)
-- ===========================================================================
grant select, insert, update, delete on public.store_images to authenticated;
grant select, insert, update, delete on public.reports to authenticated;
grant select, insert, update, delete on public.platform_settings to authenticated;
grant select on public.platform_settings to anon;
grant insert, update, delete on public.categories to authenticated;

-- ===========================================================================
-- 9) Mağaza durumu koruması: platform yöneticisi başvuruyu inceleyebilir
-- ===========================================================================
-- Mevcut tetikleyici her oturumlu kullanıcının durum değiştirmesini engelliyordu;
-- bu da yönetici onayını imkânsız kılıyordu. Koruma amacı (kendi kendine onay
-- engeli) korunur, yalnızca is_admin() olan kullanıcı muaf tutulur.
create or replace function public.prevent_store_status_self_approval()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if auth.uid() is not null and new.status is distinct from old.status and not public.is_admin() then
    raise exception 'Store status changes require platform review';
  end if;
  return new;
end;
$$;

-- ===========================================================================
-- 10) Varsayılan platform ayarları
-- ===========================================================================
insert into public.platform_settings(key, value) values
  ('announcement', null),
  ('campaign_title', 'Mağazanı ücretsiz aç'),
  ('campaign_text', null)
on conflict (key) do nothing;
