-- Stok produk berkurang saat pesanan dikirim, dan kembali saat status dimundurkan atau pesanan dihapus.
begin;

create function public.ubah_stok_pesanan()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_lama boolean := old.status in ('dikirim', 'selesai');
  v_baru boolean := tg_op = 'UPDATE' and new.status in ('dikirim', 'selesai');
  v_kurang text;
begin
  if v_lama <> v_baru then
    -- lock first, so two orders shipped at once cannot both take the last stock
    perform 1 from motif
    where id in (select motif_id from pesanan_item where pesanan_id = old.id)
    order by id for update;

    if v_baru then
      select string_agg(m.nama || ' (stok ' || m.stok || ', perlu ' || i.jumlah || ')', ', ')
      into v_kurang
      from motif m
      join (
        select motif_id, sum(jumlah) as jumlah from pesanan_item
        where pesanan_id = old.id group by motif_id
      ) i on i.motif_id = m.id
      where m.stok < i.jumlah;
      if v_kurang is not null then raise exception 'Stok tidak cukup: %', v_kurang; end if;
    end if;

    update motif m
    set stok = m.stok + case when v_baru then -i.jumlah else i.jumlah end
    from (
      select motif_id, sum(jumlah) as jumlah from pesanan_item
      where pesanan_id = old.id group by motif_id
    ) i
    where i.motif_id = m.id;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$;

revoke execute on function public.ubah_stok_pesanan() from public, anon, authenticated;

-- before: on delete the items are still there to count
create trigger ubah_stok_pesanan
  before update of status or delete on public.pesanan
  for each row execute function public.ubah_stok_pesanan();

commit;
