-- Rincian pemasukan dan pengeluaran: toko atau pihak, metode bayar, catatan, dan foto nota.
begin;

alter table public.biaya
  add column pihak text not null default '',
  add column metode text not null default '',
  add column catatan text not null default '',
  add column nota text;

-- tidak publik: nota hanya bisa dibuka pemilik
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nota', 'nota', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "nota dilihat pemilik" on storage.objects
  for select to authenticated
  using (bucket_id = 'nota' and public.peran_saya() = 'pemilik');
create policy "nota diunggah pemilik" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'nota' and public.peran_saya() = 'pemilik');
create policy "nota dihapus pemilik" on storage.objects
  for delete to authenticated
  using (bucket_id = 'nota' and public.peran_saya() = 'pemilik');

commit;
