-- Data uji hanya berlaku dalam transaksi ini. Selalu jalankan berkas lengkap.
begin;
set local statement_timeout = '8s';
set local lock_timeout = '2s';

do $test$
declare
  first_id uuid := gen_random_uuid();
  second_id uuid := gen_random_uuid();
  delivery uuid := gen_random_uuid();
  vehicle uuid := gen_random_uuid();
  test_email text := first_id::text || '@example.invalid';
begin
  insert into public.users (id, nama, email, password_hash, role, is_aktif) values
    (first_id, 'Uji A', test_email, '', 'kurir', true),
    (second_id, 'Uji B', second_id::text || '@example.invalid', '', 'kurir', true);
  insert into public.pesanan (id, nomor_order, jenis_order, status, is_dibatalkan) values
    (delivery, 'QA' || left(delivery::text, 16), 'Delivery', 'Dalam Antrian', false);

  perform set_config('request.jwt.claims', json_build_object(
    'sub', first_id, 'email', test_email, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.kendaraan (id, kurir_id, jenis, merek_model, warna, plat_nomor, is_aktif)
    values (vehicle, first_id, 'Motor', 'Uji', 'Hitam', 'QA 1000', true);
  -- Reproduksi urutan dari APK lama dan periksa akses setelah istirahat.
  update public.users set is_aktif = false where id = first_id;
  if not exists (select 1 from public.kurir_ketersediaan where kurir_id = first_id and not tersedia)
    or not public.is_current_user_kurir() then
    raise exception 'Mengubah ketersediaan lewat APK lama menonaktifkan akun';
  end if;
  if public.courier_delivery_action(delivery, 'ambil') is distinct from 'unavailable_courier' then
    raise exception 'Kurir yang istirahat masih bisa mengambil pesanan baru';
  end if;
  update public.users set nama = 'Nama Baru', no_hp = '08' || left(replace(first_id::text, '-', ''), 10)
    where id = first_id and role = 'kurir' and is_aktif;
  if not exists (select 1 from public.users where id = first_id and nama = 'Nama Baru' and no_hp is not null and is_aktif) then
    raise exception 'Perubahan profil gagal';
  end if;
  update public.kendaraan set warna = 'Biru' where id = vehicle;
  if not exists (select 1 from public.kendaraan where id = vehicle and warna = 'Biru') then
    raise exception 'Perubahan kendaraan gagal';
  end if;
  insert into public.kurir_ketersediaan(kurir_id, tersedia) values (first_id, true)
    on conflict (kurir_id) do update set tersedia = excluded.tersedia;
  if public.courier_delivery_action(delivery, 'ambil') is distinct from 'ok' then
    raise exception 'Gagal mengambil antrean';
  end if;
  if public.courier_delivery_action(delivery, 'ambil') is distinct from 'ok' then
    raise exception 'Pengulangan pengambilan gagal';
  end if;
  perform set_config('request.jwt.claims', json_build_object(
    'sub', second_id, 'role', 'authenticated')::text, true);
  if exists (select 1 from public.kendaraan where id = vehicle) then
    raise exception 'Kendaraan terlihat oleh kurir lain';
  end if;
  update public.kurir_ketersediaan set tersedia = false where kurir_id = first_id;
  if found then raise exception 'Kurir lain dapat mengubah ketersediaan'; end if;
  insert into public.kurir_ketersediaan(kurir_id, tersedia) values (second_id, true)
    on conflict (kurir_id) do update set tersedia = excluded.tersedia;
  if public.courier_delivery_action(delivery, 'ambil') is distinct from 'taken' then
    raise exception 'Konflik kepemilikan gagal terdeteksi';
  end if;
  perform set_config('request.jwt.claims', json_build_object(
    'sub', first_id, 'email', test_email, 'role', 'authenticated')::text, true);
  insert into public.kurir_ketersediaan(kurir_id, tersedia) values (first_id, false)
    on conflict (kurir_id) do update set tersedia = excluded.tersedia;
  if not exists (select 1 from public.kurir_ketersediaan where kurir_id = first_id and not tersedia)
    or not public.is_current_user_kurir() then
    raise exception 'Status istirahat gagal disimpan';
  end if;
  if public.courier_delivery_action(delivery, 'selesai') is distinct from 'status_changed' then
    raise exception 'Tahap antar bisa dilewati';
  end if;
  if public.courier_delivery_action(delivery, 'antar') is distinct from 'ok' then
    raise exception 'Gagal memulai pengantaran';
  end if;
  if public.courier_delivery_action(delivery, 'tiba') is distinct from 'ok' then
    raise exception 'Gagal memperbarui progres';
  end if;
  if public.courier_delivery_action(delivery, 'selesai') is distinct from 'ok' then
    raise exception 'Gagal menyelesaikan pesanan';
  end if;
  if not exists (select 1 from public.pesanan where id = delivery and kurir_id = first_id and status = 'Selesai') then
    raise exception 'Status akhir tidak sesuai';
  end if;
  reset role;
  perform set_config('request.jwt.claims', '{}', true);
  update public.users set is_aktif = false where id = first_id;
  if exists (select 1 from public.users where id = first_id and is_aktif) then
    raise exception 'Penonaktifan oleh pengelola gagal';
  end if;
  perform set_config('request.jwt.claims', json_build_object(
    'sub', first_id, 'email', test_email, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    update public.users set is_aktif = true where id = first_id;
    if found then raise exception 'Kurir dapat membuka blokir sendiri'; end if;
  exception when insufficient_privilege then null;
  end;
  reset role;
  if (select count(*) from public.progres_pengantaran where pesanan_id = delivery) <> 4 then
    raise exception 'Jumlah progres tidak sesuai';
  end if;
end
$test$;

rollback;
