-- Foto profil. Karyawan tidak punya hak ubah tabel profil, jadi lewat fungsi yang hanya
-- menyentuh baris sendiri (peran dan gaji tidak bisa ikut berubah).
begin;

alter table public.profil add column foto text;

create function public.ubah_profil(p_nama text, p_telepon text, p_foto text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if coalesce(peran_saya(), '') not in ('pemilik', 'karyawan') then raise exception 'Tidak punya akses'; end if;
  if coalesce(trim(p_nama), '') = '' then raise exception 'Nama wajib diisi'; end if;
  if p_foto is not null and split_part(p_foto, '/', 1) <> auth.uid()::text then
    raise exception 'Foto tidak sah';
  end if;
  update profil set nama = trim(p_nama), telepon = p_telepon, foto = p_foto where id = auth.uid();
end $function$;

revoke execute on function public.ubah_profil(text, text, text) from public, anon;
grant execute on function public.ubah_profil(text, text, text) to authenticated, service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatar', 'avatar', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "avatar diunggah sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatar' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar dilihat sendiri" on storage.objects for select to authenticated
  using (bucket_id = 'avatar' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar dihapus sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'avatar' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
