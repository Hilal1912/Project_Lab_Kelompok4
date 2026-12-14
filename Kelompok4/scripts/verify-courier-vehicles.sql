-- Jalankan seluruh berkas sekaligus. Tidak ada data uji yang disimpan permanen.
begin;
set local statement_timeout = '8s';
set local lock_timeout = '2s';
do $test$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  motor uuid := gen_random_uuid();
  mobil uuid := gen_random_uuid();
  sepeda uuid := gen_random_uuid();
  motor_lain uuid := gen_random_uuid();
  milik_b uuid := gen_random_uuid();
begin
  insert into public.users(id, nama, email, password_hash, role, is_aktif) values
    (a, 'Uji kendaraan A', a::text || '@example.invalid', '', 'kurir', true),
    (b, 'Uji kendaraan B', b::text || '@example.invalid', '', 'kurir', true);
  insert into public.kendaraan(id, kurir_id, jenis, merek_model, warna, plat_nomor, is_aktif)
    values (milik_b, b, 'Mobil', 'Uji B', 'Putih', 'QA 0100', true);
  perform set_config('request.jwt.claims', json_build_object(
    'sub', a, 'email', a::text || '@example.invalid', 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.kurir_ketersediaan(kurir_id, tersedia) values (a, false)
    on conflict (kurir_id) do update set tersedia = excluded.tersedia;
  insert into public.kendaraan(id, kurir_id, jenis, merek_model, warna, plat_nomor, is_aktif) values
    (motor, a, 'Motor', 'Uji 1', 'Biru', 'QA 1001', true),
    (mobil, a, 'Mobil', 'Uji 2', 'Merah', 'QA 1002', false),
    (sepeda, a, 'Sepeda', 'Uji 3', 'Abu', '-', false),
    (motor_lain, a, 'Motor', 'Uji 4', 'Hitam', 'QA 1003', false);
  update public.kendaraan set warna = 'Kuning' where kurir_id = a and id = mobil;
  if not exists(select 1 from public.kendaraan where id = mobil and warna = 'Kuning' and not is_aktif)
    or (select count(*) from public.kendaraan where kurir_id = a) <> 4
    or not exists(select 1 from public.kendaraan where id = motor and is_aktif) then
    raise exception 'Gagal menambah atau mengubah kendaraan cadangan';
  end if;
  if public.set_kendaraan_aktif(mobil) is not true then raise exception 'Gagal memilih mobil'; end if;
  if public.set_kendaraan_aktif(milik_b) is not false then raise exception 'Kendaraan kurir lain terpilih'; end if;
  if public.set_kendaraan_aktif(gen_random_uuid()) is not false then raise exception 'ID salah diterima'; end if;
  if (select id from public.kendaraan where kurir_id = a and is_aktif) is distinct from mobil then
    raise exception 'Pilihan aktif berubah saat permintaan gagal';
  end if;
  perform public.set_kendaraan_aktif(sepeda);
  perform public.set_kendaraan_aktif(motor_lain);
  perform public.set_kendaraan_aktif(motor_lain);
  if (select id from public.kendaraan where kurir_id = a and is_aktif) is distinct from motor_lain then
    raise exception 'Gagal memilih motor kedua';
  end if;
  perform public.set_kendaraan_aktif(motor);
  if (select id from public.kendaraan where kurir_id = a and is_aktif) is distinct from motor then
    raise exception 'Gagal kembali ke motor pertama';
  end if;
  reset role;
  if not exists(select 1 from public.kendaraan where id = milik_b and is_aktif) then
    raise exception 'Pilihan kurir lain ikut berubah';
  end if;
end;
$test$;
select 'ok' as kendaraan;
rollback;
