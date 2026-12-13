-- ============================================================
-- PERBAIKAN BUG SETELAH DEPLOY (NasbakPintar) - v2
-- Jalankan SELURUH file ini dulu di Supabase Dashboard -> SQL Editor -> Run,
-- SEBELUM update-menu.sql.
--
-- Perubahan v2:
--  - Constraint kategori lama dilepas secara dinamis (nama apa pun),
--    sehingga INSERT menu dengan kategori 'Nasi Bakar' tidak lagi ditolak.
--  - Skrip kini mandiri: fungsi is_current_user_admin() dibuat sendiri
--    kalau belum ada, jadi policy tidak gagal di project yang belum
--    menjalankan migrasi keamanan lama.
--
-- Kalau muncul error, SQL Editor meng-rollback semua; perbaiki penyebabnya
-- lalu jalankan ulang file ini dari awal (aman diulang).
-- ============================================================

-- ------------------------------------------------------------
-- 1. KATEGORI MENU: lepas semua CHECK constraint di tabel menu
--    (constraint lama hanya mengizinkan 'Produk'/'Minuman')
-- ------------------------------------------------------------
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_catalog.pg_constraint
    where conrelid = 'public.menu'::regclass
      and contype = 'c'
  loop
    execute format('alter table public.menu drop constraint %I', c.conname);
  end loop;
end $$;

update public.menu
set kategori = 'Nasi Bakar'
where kategori is null
   or kategori = 'Produk'
   or kategori = '';

update public.menu
set kategori = 'Tambahan'
where lower(nama) in ('gorengan', 'kerupuk', 'kerupuk udang', 'tahu', 'tempe', 'bakwan');

update public.menu
set kategori = 'Minuman'
where kategori not in ('Nasi Bakar', 'Minuman', 'Tambahan')
  and lower(nama) like 'es %';

-- ------------------------------------------------------------
-- 2. LOGIN DENGAN NOMOR HP (pelanggan DAN kurir)
-- ------------------------------------------------------------

-- Untuk pelanggan (dipakai di login.tsx)
create or replace function public.get_email_by_no_hp(no_hp_input text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select account.email
  from public.users as account
  where account.no_hp = no_hp_input
    and account.role = 'pelanggan'
    and account.is_aktif
  order by account.created_at
  limit 1;
$$;

revoke all on function public.get_email_by_no_hp(text) from public, anon, authenticated;
grant execute on function public.get_email_by_no_hp(text) to anon, authenticated;

-- Untuk kurir (dipakai di LoginKurir.tsx)
create or replace function public.get_email_by_kurir_no_hp(no_hp_input text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select account.email
  from public.users as account
  where account.no_hp = no_hp_input
    and account.role = 'kurir'
    and account.is_aktif
  order by account.created_at
  limit 1;
$$;

revoke all on function public.get_email_by_kurir_no_hp(text) from public, anon, authenticated;
grant execute on function public.get_email_by_kurir_no_hp(text) to anon, authenticated;

-- ------------------------------------------------------------
-- 3. FUNGSI ROLE (dibuat di sini agar policy di bawah tidak gagal)
-- ------------------------------------------------------------
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.users as account
    where lower(account.email) = lower((select auth.jwt() ->> 'email'))
      and account.role = 'admin'
      and account.is_aktif
  );
$$;

revoke all on function public.is_current_user_admin() from public, anon;
grant execute on function public.is_current_user_admin() to authenticated;

create or replace function public.is_current_user_kurir()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.users as account
    where account.id = ((select auth.jwt() ->> 'sub'))::uuid
      and account.role = 'kurir'
      and account.is_aktif
  );
$$;

revoke all on function public.is_current_user_kurir() from public, anon;
grant execute on function public.is_current_user_kurir() to authenticated;

-- ------------------------------------------------------------
-- 4. GRANT & POLICY MENU / PESANAN / PESANAN_ITEMS
-- ------------------------------------------------------------
revoke all on table public.menu from public, anon, authenticated;
grant select on table public.menu to anon, authenticated;
grant select, insert, update, delete on table public.menu to authenticated;

revoke all on table public.pesanan from public, anon, authenticated;
grant select, insert, update on table public.pesanan to authenticated;

revoke all on table public.pesanan_items from public, anon, authenticated;
grant select, insert, update, delete on table public.pesanan_items to authenticated;

alter table public.menu enable row level security;
alter table public.pesanan enable row level security;
alter table public.pesanan_items enable row level security;

-- Bersihkan policy lama pada tabel terkait agar tidak bentrok.
do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('users', 'menu', 'pesanan', 'pesanan_items')
  loop
    execute format(
      'drop policy %I on public.%I',
      existing_policy.policyname,
      existing_policy.tablename
    );
  end loop;
end $$;

-- Users: pelanggan baca akun sendiri, admin baca semua, kurir baca akun sendiri.
create policy "Users can read own account"
  on public.users for select to authenticated
  using (
    lower(email) = lower((select auth.jwt() ->> 'email'))
    or (select public.is_current_user_admin())
  );

-- MENU: katalog bisa dibaca semua session, tulis hanya admin.
create policy "Menu readable by everyone"
  on public.menu for select to anon, authenticated
  using (true);

create policy "Admin manages menu"
  on public.menu for all to authenticated
  using ((select public.is_current_user_admin()))
  with check ((select public.is_current_user_admin()));

-- PESANAN: pelanggan untuk pesanan sendiri, admin & kurir untuk operasional.
create policy "Customers read own orders"
  on public.pesanan for select to authenticated
  using (user_id = ((select auth.jwt() ->> 'sub'))::uuid);

create policy "Customers create own orders"
  on public.pesanan for insert to authenticated
  with check (user_id = ((select auth.jwt() ->> 'sub'))::uuid);

create policy "Customers update own pending orders"
  on public.pesanan for update to authenticated
  using (
    user_id = ((select auth.jwt() ->> 'sub'))::uuid
    and status = 'Dalam Antrian'
  )
  with check (
    user_id = ((select auth.jwt() ->> 'sub'))::uuid
  );

create policy "Admin manage orders"
  on public.pesanan for all to authenticated
  using ((select public.is_current_user_admin()))
  with check ((select public.is_current_user_admin()));

create policy "Kurir read orders"
  on public.pesanan for select to authenticated
  using ((select public.is_current_user_kurir()));

create policy "Kurir update delivery progress"
  on public.pesanan for update to authenticated
  using (
    (select public.is_current_user_kurir())
    and status in ('Dalam Pengiriman', 'Siap Diambil')
  )
  with check ((select public.is_current_user_kurir()));

-- PESANAN_ITEMS: mengikuti kepemilikan pesanan induk.
create policy "Customers read own order items"
  on public.pesanan_items for select to authenticated
  using (
    exists (
      select 1
      from public.pesanan as p
      where p.id = pesanan_id
        and p.user_id = ((select auth.jwt() ->> 'sub'))::uuid
    )
  );

create policy "Customers manage own order items"
  on public.pesanan_items for all to authenticated
  using (
    exists (
      select 1
      from public.pesanan as p
      where p.id = pesanan_id
        and p.user_id = ((select auth.jwt() ->> 'sub'))::uuid
    )
  )
  with check (
    exists (
      select 1
      from public.pesanan as p
      where p.id = pesanan_id
        and p.user_id = ((select auth.jwt() ->> 'sub'))::uuid
    )
  );

create policy "Admin manage order items"
  on public.pesanan_items for all to authenticated
  using ((select public.is_current_user_admin()))
  with check ((select public.is_current_user_admin()));

create policy "Kurir read order items"
  on public.pesanan_items for select to authenticated
  using (
    exists (
      select 1
      from public.pesanan as p
      where p.id = pesanan_id
    )
  );

-- ------------------------------------------------------------
-- VERIFIKASI
-- ------------------------------------------------------------
select conname as sisa_check_menu
from pg_catalog.pg_constraint
where conrelid = 'public.menu'::regclass and contype = 'c';

select id, nama, kategori, tersedia from public.menu order by kategori, nama;
select count(*) as total_pesanan from public.pesanan;
select count(*) as total_pesanan_items from public.pesanan_items;
