-- Kategori produk, deskripsi, dan foto. Produk tetap disimpan di tabel motif.
begin;

create table public.kategori (
  id bigint generated always as identity primary key,
  nama text not null unique check (length(trim(nama)) > 0)
);

alter table public.kategori enable row level security;
grant select, insert, update, delete on public.kategori to authenticated;

create policy "kategori dibaca akun aktif" on public.kategori
  for select to authenticated
  using (exists (
    select 1 from public.profil
    where id = (select auth.uid()) and peran in ('pemilik', 'karyawan')
  ));

create policy "kategori dikelola pemilik" on public.kategori
  for all to authenticated
  using (exists (
    select 1 from public.profil where id = (select auth.uid()) and peran = 'pemilik'
  ))
  with check (exists (
    select 1 from public.profil where id = (select auth.uid()) and peran = 'pemilik'
  ));

alter table public.motif
  add column kategori_id bigint references public.kategori (id),
  add column deskripsi text not null default '',
  add column foto text;

create index motif_kategori_id_idx on public.motif (kategori_id);

-- Semua motif yang sudah ada adalah swarovski gosok.
with k as (
  insert into public.kategori (nama) values ('Swarovski Gosok') returning id
)
update public.motif set kategori_id = k.id from k;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produk', 'produk', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "foto produk diunggah pemilik" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'produk'
    and exists (
      select 1 from public.profil where id = (select auth.uid()) and peran = 'pemilik'
    )
  );

commit;
