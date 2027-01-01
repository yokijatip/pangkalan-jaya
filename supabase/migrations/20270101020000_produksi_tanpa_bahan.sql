-- Fitur Bahan dihapus dari aplikasi: produksi hanya menambah stok produk.
-- Tabel bahan dan bahan_harga dibiarkan supaya data lama tidak hilang.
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
  update motif set stok = stok + p_jumlah where id = p_motif;
end $function$;
