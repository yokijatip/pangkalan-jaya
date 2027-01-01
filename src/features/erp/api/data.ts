import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { Resource, Rows } from './types';

type Values = Record<string, unknown>;

function check<T>({ data, error }: { data: T; error: { code?: string; message: string } | null }) {
  if (!error) return data;
  if (error.code === '23514') throw new Error('Stok tidak cukup atau nilai tidak valid');
  if (error.code === '23505') throw new Error('Nama sudah dipakai');
  if (error.code === '23503') throw new Error('Data masih dipakai, tidak bisa dihapus');
  throw new Error(error.message);
}

/** RLS turns a forbidden update/delete into "0 rows", not an error. */
function changed(rows: unknown[] | null) {
  if (!rows?.length) throw new Error('Tidak punya akses');
}

const columns: Record<Resource, string> = {
  motif: 'id, nama, harga, stok, kategori(nama)',
  kategori: 'id, nama',
  bahan:
    'id, nama, kategori_id, kategori(nama), satuan, stok, pakai_per_lembar, bahan_harga(harga_per_satuan)',
  produksi: 'id, jumlah, dibuat_pada, motif(nama)',
  pesanan:
    'id, pembeli, sumber, status, dibayar, dibuat_pada, pesanan_item(jumlah, harga, desain_url, kategori(nama), motif(nama, kategori(nama)))',
  biaya: 'id, keterangan, jumlah, tanggal'
};

// shortcut: newest 1000 rows only (PostgREST cap); paginate when a table gets close.
export async function list<R extends Resource>(resource: R): Promise<Rows[R][]> {
  const db = await createClient();
  let query = db.from(resource).select(columns[resource]);
  if (resource === 'biaya') query = query.eq('jenis', 'keluar');
  const rows = check(await query.order('id', { ascending: false })) as unknown as Values[];

  if (resource !== 'bahan') return rows as unknown as Rows[R][];
  return rows.map(({ bahan_harga, ...row }) => ({
    ...row,
    harga_per_satuan: (bahan_harga as { harga_per_satuan: number } | null)?.harga_per_satuan ?? null
  })) as unknown as Rows[R][];
}

async function saveHarga(db: Awaited<ReturnType<typeof createClient>>, id: number, harga: unknown) {
  check(await db.from('bahan_harga').upsert({ bahan_id: id, harga_per_satuan: harga }));
}

export async function create(resource: Resource, values: Values) {
  const db = await createClient();
  if (resource === 'produksi') {
    check(await db.rpc('catat_produksi', { p_motif: values.motif_id, p_jumlah: values.jumlah }));
  } else if (resource === 'pesanan') {
    check(
      await db.rpc('buat_pesanan', {
        p_pembeli: values.pembeli,
        p_sumber: values.sumber,
        p_dibayar: values.dibayar,
        p_items: values.items
      })
    );
  } else if (resource === 'bahan') {
    const { harga_per_satuan, ...bahan } = values;
    const row = check(await db.from('bahan').insert(bahan).select('id').single());
    await saveHarga(db, row!.id, harga_per_satuan);
  } else {
    check(await db.from(resource).insert(values));
  }
}

export async function update(resource: Resource, id: number, values: Values) {
  const db = await createClient();
  const { harga_per_satuan, ...row } = values;
  changed(check(await db.from(resource).update(row).eq('id', id).select('id')));
  if (resource === 'bahan') await saveHarga(db, id, harga_per_satuan);
}

export async function remove(resource: Resource, id: number) {
  const db = await createClient();
  changed(check(await db.from(resource).delete().eq('id', id).select('id')));
}
