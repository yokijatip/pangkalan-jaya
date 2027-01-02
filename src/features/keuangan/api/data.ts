import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { hitungLaporanBulan, piutangPesanan } from '../ringkasan';
import { transaksiSchema } from '../schemas/transaksi';
import {
  BUKU,
  ringkas,
  type BarisTransaksi,
  type Buku,
  type Transaksi,
  type TransaksiFilters,
  type TransaksiResponse,
  type TutupBuku
} from './types';

const KOLOM = 'id, tanggal, jenis, kategori, keterangan, jumlah';

// RLS lets only the owner read or write both tables.
const SORTABLE: Record<string, string> = {
  tanggal: 'tanggal',
  name: 'keterangan',
  jumlah: 'jumlah'
};

export async function getTransaksi({
  buku,
  page = 1,
  limit = 10,
  jenis,
  search,
  sort
}: TransaksiFilters): Promise<TransaksiResponse> {
  const db = await createClient();
  let query = db
    .from(BUKU[buku].tabel)
    .select(buku === 'aset' ? KOLOM : `${KOLOM}, pihak, metode, catatan, nota`, { count: 'exact' })
    .in(
      'jenis',
      BUKU[buku].jenis.map((j) => j.value)
    );
  if (search) query = query.ilike('keterangan', `%${search}%`);
  if (jenis) query = query.in('jenis', jenis.split(','));
  const [by] = sort ? (JSON.parse(sort) as { id: string; desc: boolean }[]) : [];
  const column = SORTABLE[by?.id ?? ''];
  query = query.order(column ?? 'tanggal', { ascending: column ? !by.desc : false });

  const bulan = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 7);
  const [year, month] = bulan.split('-').map(Number);
  const next = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);

  const [list, monthly] = await Promise.all([
    query.order('id', { ascending: false }).range((page - 1) * limit, page * limit - 1),
    // shortcut: summed here, capped at 1000 rows a month; move to SQL when that gets close.
    db
      .from(BUKU[buku].tabel)
      .select('jenis, jumlah')
      .gte('tanggal', `${bulan}-01`)
      .lt('tanggal', next)
  ]);
  const error = list.error ?? monthly.error;
  if (error) throw new Error(error.message);
  return {
    total: list.count ?? 0,
    transaksi: list.data as unknown as BarisTransaksi[],
    ringkasan: ringkas(monthly.data as Transaksi[])
  };
}

/** RLS turns a forbidden update/delete into "0 rows", not an error. */
function changed(
  { data, error }: { data: unknown[] | null; error: { message: string } | null },
  kosong = 'Tidak punya akses'
) {
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error(kosong);
}

const DARI_PESANAN = 'Tidak bisa. Pembayaran pesanan diubah lewat halaman Pesanan.';

export async function createTransaksi(buku: Buku, payload: unknown) {
  const db = await createClient();
  const row = transaksiSchema(buku).parse(payload);
  changed(await db.from(BUKU[buku].tabel).insert(row).select('id'));
}

export async function updateTransaksi(buku: Buku, id: number, payload: unknown) {
  const db = await createClient();
  const row = transaksiSchema(buku).parse(payload);
  let query = db.from(BUKU[buku].tabel).update(row).eq('id', id);
  if (buku !== 'aset') query = query.is('pesanan_id', null);
  changed(await query.select('id'), DARI_PESANAN);
}

export async function deleteTransaksi(buku: Buku, id: number) {
  const db = await createClient();
  let query = db.from(BUKU[buku].tabel).delete().eq('id', id);
  if (buku !== 'aset') query = query.is('pesanan_id', null);
  changed(await query.select('id'), DARI_PESANAN);
}

/** Every row, page by page: an all-time balance must not stop at PostgREST's 1000-row cap. */
export async function getSemua(tabel: 'biaya' | 'aset') {
  const db = await createClient();
  const rows: Transaksi[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from(tabel)
      .select('id, tanggal, jenis, kategori, keterangan, jumlah')
      .order('tanggal', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data as Transaksi[]));
    if (data.length < 1000) return rows;
  }
}

/** Assets and debts from the ledger, plus what customers still owe on orders. */
export async function getAset() {
  const db = await createClient();
  const aset: Pick<Transaksi, 'tanggal' | 'jenis' | 'kategori' | 'jumlah'>[] =
    await getSemua('aset');
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('pesanan')
      .select('dibuat_pada, pesanan_item(jumlah, harga), biaya(tanggal, jenis, jumlah)')
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    aset.push(...piutangPesanan(data));
    if (data.length < 1000) return aset;
  }
}

export async function getTutupBuku() {
  const db = await createClient();
  const { data, error } = await db
    .from('tutup_buku')
    .select('*')
    .order('bulan', { ascending: false });
  if (error) throw new Error(error.message);
  return data as TutupBuku[];
}

/** The database rejects out-of-order closing and locks transactions up to `bulan`. */
export async function tutupBuku(bulan: string) {
  const db = await createClient();
  const [transaksi, aset] = await Promise.all([getSemua('biaya'), getAset()]);
  const l = hitungLaporanBulan(transaksi, aset, bulan);
  const { error } = await db.from('tutup_buku').insert({
    bulan,
    kas_awal: l.kasAwal,
    masuk: l.masuk,
    keluar: l.keluar,
    kas_akhir: l.kasAkhir,
    laba: l.laba,
    aset: l.aset,
    hutang: l.hutang,
    piutang: l.piutang
  });
  if (error) throw new Error(error.message);
}

export async function bukaBuku(bulan: string) {
  const db = await createClient();
  changed(await db.from('tutup_buku').delete().eq('bulan', bulan).select('bulan'));
}

/** Transactions with their details in a range of days, oldest first, for reports and export. */
export async function getTransaksiRentang(dari: string, sampai: string) {
  const db = await createClient();
  const rows: BarisTransaksi[] = [];
  // page by page: a year can pass PostgREST's 1000-row cap
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('biaya')
      .select(`${KOLOM}, pihak, metode`)
      .gte('tanggal', dari)
      .lte('tanggal', sampai)
      .order('tanggal')
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data as BarisTransaksi[]));
    if (data.length < 1000) return rows;
  }
}
