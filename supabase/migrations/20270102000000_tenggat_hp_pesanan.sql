-- Tenggat selesai dan nomor WhatsApp pembeli pada pesanan.
begin;

alter table public.pesanan add column tenggat date;
alter table public.pesanan add column hp text not null default '';

-- Default pada parameter baru: pemanggil lama dengan empat argumen tetap jalan.
drop function public.buat_pesanan(text, text, integer, jsonb);

create function public.buat_pesanan(
  p_pembeli text, p_sumber text, p_dibayar integer, p_items jsonb,
  p_tenggat date default null, p_hp text default ''
)
returns bigint
language plpgsql
set search_path to 'public'
as $function$
declare v_id bigint;
begin
  if coalesce(jsonb_array_length(p_items), 0) = 0 then raise exception 'Pesanan tanpa item'; end if;
  insert into pesanan (pembeli, sumber, dibayar, tenggat, hp)
  values (p_pembeli, p_sumber, p_dibayar, p_tenggat, p_hp) returning id into v_id;
  insert into pesanan_item (pesanan_id, motif_id, kategori_id, desain_url, jumlah, harga)
  select v_id, x.motif_id, case when x.motif_id is null then x.kategori_id else m.kategori_id end,
    x.desain_url, x.jumlah, x.harga
  from jsonb_to_recordset(p_items)
    as x(motif_id bigint, kategori_id bigint, desain_url text, jumlah integer, harga integer)
  left join motif m on m.id = x.motif_id;
  return v_id;
end $function$;

revoke execute on function public.buat_pesanan(text, text, integer, jsonb, date, text) from public, anon;
grant execute on function public.buat_pesanan(text, text, integer, jsonb, date, text) to authenticated, service_role;

commit;
