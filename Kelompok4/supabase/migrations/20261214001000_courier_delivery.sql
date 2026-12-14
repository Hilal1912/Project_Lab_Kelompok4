-- Aksi spesifik dari tombol kurir. Identitas dan status tujuan ditetapkan server.
begin;
set local lock_timeout = '4s';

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

-- Satu kendaraan aktif per kurir, termasuk saat formulir terkirim dua kali.
create unique index if not exists kendaraan_one_active_per_courier
  on public.kendaraan (kurir_id) where is_aktif;

alter table public.kendaraan enable row level security;
drop policy if exists "Courier manages own vehicle" on public.kendaraan;
create policy "Courier manages own vehicle" on public.kendaraan
  for all to authenticated
  using (kurir_id = (select auth.uid()) and (select public.is_current_user_kurir()))
  with check (kurir_id = (select auth.uid()) and (select public.is_current_user_kurir()));
drop policy if exists "Admin manages vehicles" on public.kendaraan;
create policy "Admin manages vehicles" on public.kendaraan
  for all to authenticated
  using ((select public.is_current_user_admin()))
  with check ((select public.is_current_user_admin()));

notify pgrst, 'reload schema';
commit;
