-- Mengosongkan semua data usaha dari halaman Pengaturan. Akun (profil) dan hak akses tidak disentuh.
-- Sandinya dipasang terpisah di SQL Editor dan hanya disimpan sebagai hash, jadi tidak ada di repo.
begin;

create extension if not exists pgcrypto with schema extensions;

-- schema sendiri, tanpa izin untuk anon/authenticated: hash tidak bisa dibaca lewat API
create schema privat;
create table privat.sandi_kosongkan (
  satu boolean primary key default true check (satu),
  hash text not null
);

create function public.kosongkan_database(p_sandi text)
returns void
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare v_hash text := (select hash from privat.sandi_kosongkan);
begin
  if coalesce(peran_saya(), '') <> 'pemilik' then raise exception 'Tidak punya akses'; end if;
  if v_hash is null then raise exception 'Sandi belum dipasang di database'; end if;
  if crypt(coalesce(p_sandi, ''), v_hash) <> v_hash then
    perform pg_sleep(1); -- slows down guessing
    raise exception 'Sandi salah';
  end if;
  -- without cascade: an unlisted table that points here stops the flush instead of being emptied too
  truncate item_modal, pesanan_item, biaya, pesanan, produksi, bahan_harga, bahan, motif,
    kategori, aset, tutup_buku restart identity;
end $function$;

revoke execute on function public.kosongkan_database(text) from public, anon;
grant execute on function public.kosongkan_database(text) to authenticated;

-- foto ikut dihapus lewat Storage API
create policy "foto produk dilihat pemilik" on storage.objects
  for select to authenticated
  using (bucket_id = 'produk' and public.peran_saya() = 'pemilik');
create policy "foto produk dihapus pemilik" on storage.objects
  for delete to authenticated
  using (bucket_id = 'produk' and public.peran_saya() = 'pemilik');

commit;
