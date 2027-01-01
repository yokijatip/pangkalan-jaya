-- Bahan dan item pesanan punya kategori, supaya modal dan stok bahan dihitung per jenis produk.
begin;

alter table public.bahan add column kategori_id bigint references public.kategori (id);
alter table public.pesanan_item add column kategori_id bigint references public.kategori (id);

-- Sebelum ada kategori, semua bahan dan desain custom adalah swarovski gosok.
do $$
declare v_swarovski bigint := (select id from public.kategori where nama = 'Swarovski Gosok');
begin
  if v_swarovski is null then raise exception 'Kategori Swarovski Gosok tidak ditemukan'; end if;
  update public.bahan set kategori_id = v_swarovski where true;
  update public.pesanan_item i
  set kategori_id = coalesce(
    (select m.kategori_id from public.motif m where m.id = i.motif_id), v_swarovski
  )
  where true;
end $$;

create index bahan_kategori_id_idx on public.bahan (kategori_id);
create index pesanan_item_kategori_id_idx on public.pesanan_item (kategori_id);

create or replace function public.buat_pesanan(p_pembeli text, p_sumber text, p_dibayar integer, p_items jsonb)
returns bigint
language plpgsql
set search_path to 'public'
as $function$
declare v_id bigint;
begin
  if coalesce(jsonb_array_length(p_items), 0) = 0 then raise exception 'Pesanan tanpa item'; end if;
  insert into pesanan (pembeli, sumber, dibayar) values (p_pembeli, p_sumber, p_dibayar) returning id into v_id;
  insert into pesanan_item (pesanan_id, motif_id, kategori_id, desain_url, jumlah, harga)
  select v_id, x.motif_id, case when x.motif_id is null then x.kategori_id else m.kategori_id end,
    x.desain_url, x.jumlah, x.harga
  from jsonb_to_recordset(p_items)
    as x(motif_id bigint, kategori_id bigint, desain_url text, jumlah integer, harga integer)
  left join motif m on m.id = x.motif_id;
  return v_id;
end $function$;

create or replace function public.simpan_modal()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  insert into item_modal
  select new.id, coalesce(sum(b.pakai_per_lembar * h.harga_per_satuan), 0)
  from bahan b join bahan_harga h on h.bahan_id = b.id
  where b.kategori_id = new.kategori_id;
  return new;
end $function$;

create or replace function public.catat_produksi(p_motif bigint, p_jumlah integer)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if coalesce(peran_saya(), '') not in ('pemilik','karyawan') then
    raise exception 'Tidak punya akses';
  end if;
  insert into produksi (motif_id, jumlah) values (p_motif, p_jumlah);
  update bahan set stok = stok - pakai_per_lembar * p_jumlah
  where kategori_id = (select kategori_id from motif where id = p_motif);
  update motif set stok = stok + p_jumlah where id = p_motif;
end $function$;

commit;
