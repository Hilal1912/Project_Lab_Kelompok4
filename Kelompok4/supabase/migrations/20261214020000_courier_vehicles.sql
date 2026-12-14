-- Pertukaran berlangsung dalam satu transaksi. Kebijakan RLS tetap berlaku.
begin;
create or replace function public.set_kendaraan_aktif(p_kendaraan_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  courier uuid := auth.uid();
begin
  if courier is null or public.is_current_user_kurir() is not true then
    raise insufficient_privilege using message = 'Akun kurir tidak aktif';
  end if;

  -- Urutan kunci yang tetap mencegah dua perangkat saling menunggu saat memilih.
  perform id from public.kendaraan where kurir_id = courier order by id for update;
  if not exists (
    select 1 from public.kendaraan where kurir_id = courier and id = p_kendaraan_id
  ) then
    return false;
  end if;

  update public.kendaraan set is_aktif = false, updated_at = now()
    where kurir_id = courier and is_aktif and id <> p_kendaraan_id;
  update public.kendaraan set is_aktif = true, updated_at = now()
    where kurir_id = courier and id = p_kendaraan_id;
  if not found then
    raise exception 'Pilihan kendaraan gagal disimpan';
  end if;
  return true;
end;
$$;
revoke all on function public.set_kendaraan_aktif(uuid) from public, anon;
grant execute on function public.set_kendaraan_aktif(uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
