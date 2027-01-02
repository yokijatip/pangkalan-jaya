-- Ubah pesanan beserta itemnya dalam satu transaksi.
-- security definer: karyawan tidak punya hak hapus pesanan_item, jadi peran dicek di sini.
begin;

create function public.ubah_pesanan(p_id bigint, p_data jsonb, p_items jsonb default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_status text;
begin
  if coalesce(peran_saya(), '') not in ('pemilik', 'karyawan') then raise exception 'Tidak punya akses'; end if;

  select status into v_status from pesanan where id = p_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan'; end if;

  if p_items is not null then
    -- stok sudah dipotong dari item lama; mengganti item di sini akan merusak stok
    if v_status in ('dikirim', 'selesai') then
      raise exception 'Item pesanan yang sudah dikirim tidak bisa diubah';
    end if;
    if jsonb_array_length(p_items) = 0 then raise exception 'Pesanan tanpa item'; end if;

    delete from pesanan_item where pesanan_id = p_id;
    insert into pesanan_item (pesanan_id, motif_id, kategori_id, desain_url, jumlah, harga)
    select p_id, x.motif_id, case when x.motif_id is null then x.kategori_id else m.kategori_id end,
      x.desain_url, x.jumlah, x.harga
    from jsonb_to_recordset(p_items)
      as x(motif_id bigint, kategori_id bigint, desain_url text, jumlah integer, harga integer)
    left join motif m on m.id = x.motif_id;
  end if;

  -- setelah item diganti, supaya potong stok memakai item yang baru
  update pesanan set
    pembeli = p_data->>'pembeli',
    sumber = p_data->>'sumber',
    status = p_data->>'status',
    dibayar = (p_data->>'dibayar')::integer,
    tenggat = (p_data->>'tenggat')::date,
    hp = p_data->>'hp'
  where id = p_id;
end $function$;

revoke execute on function public.ubah_pesanan(bigint, jsonb, jsonb) from public, anon;
grant execute on function public.ubah_pesanan(bigint, jsonb, jsonb) to authenticated, service_role;

commit;
