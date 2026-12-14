-- Status kerja hanya mengatur penerimaan pesanan, terpisah dari akses akun.
begin;
set local lock_timeout = '4s';

create table if not exists public.kurir_ketersediaan (
  kurir_id uuid primary key references public.users(id) on delete cascade,
  tersedia boolean not null default true
);

alter table public.kurir_ketersediaan enable row level security;
revoke all on public.kurir_ketersediaan from public, anon, authenticated;
grant select, insert, update on public.kurir_ketersediaan to authenticated;
drop policy if exists "Courier manages own availability" on public.kurir_ketersediaan;
create policy "Courier manages own availability" on public.kurir_ketersediaan
  for all to authenticated
  using (kurir_id = (select auth.uid()) and (select public.is_current_user_kurir()))
  with check (kurir_id = (select auth.uid()) and (select public.is_current_user_kurir()));

-- APK lama masih mengirim UPDATE users SET is_aktif saat kurir mengubah
-- status sendiri. Jangan biarkan aksi itu mengunci akun atau membuka blokir.
-- Perubahan akses oleh administrator tetap memakai is_aktif.
create or replace function public.route_legacy_courier_status()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.role = 'kurir' and old.id = auth.uid() then
    if old.is_aktif is not true or new.is_aktif is null then
      raise exception 'Akun kurir tidak aktif' using errcode = '42501';
    end if;
    insert into public.kurir_ketersediaan(kurir_id, tersedia)
      values (old.id, new.is_aktif)
      on conflict (kurir_id) do update set tersedia = excluded.tersedia;
    new.is_aktif := old.is_aktif;
  end if;
  return new;
end;
$$;
revoke all on function public.route_legacy_courier_status() from public, anon, authenticated;
drop trigger if exists route_legacy_courier_status on public.users;
create trigger route_legacy_courier_status before update of is_aktif on public.users
  for each row execute function public.route_legacy_courier_status();

create or replace function public.courier_delivery_action(
  p_order_id uuid, p_action text, p_note text default null
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  courier uuid := auth.uid();
  current_order public.pesanan%rowtype;
  next_status text;
  progress text;
  note text := nullif(btrim(p_note), '');
begin
  if courier is null or not exists (
    select 1 from public.users where id = courier and role = 'kurir' and is_aktif
  ) then
    return 'forbidden';
  end if;

  -- Kunci baris sampai status dan riwayat tersimpan dalam transaksi yang sama.
  select * into current_order from public.pesanan
    where id = p_order_id and jenis_order = 'Delivery' and is_dibatalkan is false
    for update;
  if not found then return 'unavailable'; end if;
  if current_order.kurir_id is not null and current_order.kurir_id <> courier then
    return 'taken';
  end if;

  if p_action = 'ambil' then
    if current_order.kurir_id = courier and current_order.status = 'Sedang Diproses' then
      return 'ok';
    end if;
    if current_order.status not in ('Dalam Antrian', 'Siap Diambil') then
      return 'status_changed';
    end if;
    -- Kurir boleh melanjutkan pesanan sendiri selama istirahat.
    if current_order.kurir_id is null and exists (
      select 1 from public.kurir_ketersediaan where kurir_id = courier and not tersedia
    ) then
      return 'unavailable_courier';
    end if;
    next_status := 'Sedang Diproses';
    progress := 'Pesanan Diambil';
  elsif current_order.kurir_id is distinct from courier then
    return 'status_changed';
  elsif p_action = 'antar' and current_order.status = 'Sedang Diproses' then
    next_status := 'Dalam Pengiriman';
    progress := 'Dalam Perjalanan';
  elsif p_action = 'selesai' and current_order.status = 'Dalam Pengiriman' then
    next_status := 'Selesai';
    progress := 'Diserahkan / Selesai';
  elsif p_action in ('jalan', 'tiba', 'kendala') and current_order.status = 'Dalam Pengiriman' then
    next_status := 'Dalam Pengiriman';
    progress := case when p_action = 'tiba' then 'Sampai di Lokasi' else 'Dalam Perjalanan' end;
    if p_action = 'kendala' then
      note := concat_ws(' - ', 'Ada kendala dalam perjalanan', note);
    end if;
  else
    return 'status_changed';
  end if;

  update public.pesanan set kurir_id = courier, status = next_status,
    progres_kurir = case when p_action = 'kendala' then 'Ada kendala dalam perjalanan' else progress end,
    updated_at = now()
    where id = current_order.id;
  insert into public.progres_pengantaran(pesanan_id, kurir_id, progres, catatan)
    values (current_order.id, courier, progress, note);
  return 'ok';
end;
$$;

revoke all on function public.courier_delivery_action(uuid, text, text) from public, anon, authenticated;
grant execute on function public.courier_delivery_action(uuid, text, text) to authenticated;

notify pgrst, 'reload schema';
commit;
