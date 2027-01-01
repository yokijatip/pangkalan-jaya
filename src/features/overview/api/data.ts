import 'server-only';
import { cache } from 'react';
import { list } from '@/features/erp/api/data';
import { getRole } from '@/features/erp/server';
import { getSemua } from '@/features/keuangan/api/data';
import { hitungLaporanBulan } from '@/features/keuangan/ringkasan';
import { createClient } from '@/lib/supabase/server';
import {
  bulanTerakhir,
  hitungDashboard,
  tanggalWib,
  tren,
  type DashboardOrder
} from '../dashboard';

// shortcut: reads every order, page by page; move the sums to SQL when this page gets slow.
async function getSemuaPesanan() {
  const db = await createClient();
  const rows: DashboardOrder[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('pesanan')
      .select(
        'id, pembeli, sumber, status, dibayar, dibuat_pada, pesanan_item(jumlah, harga, motif(nama))'
      )
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data as unknown as DashboardOrder[]));
    if (data.length < 1000) return rows;
  }
}

/** Cash and profit, for the owner only: karyawan must not see them. */
async function getUang(today: string) {
  if ((await getRole()) !== 'pemilik') return null;
  const transaksi = await getSemua('biaya');
  const bulan = bulanTerakhir(today, 12).map((b) => hitungLaporanBulan(transaksi, [], b));
  return { kas: tren(bulan.map((b) => b.kasAkhir)), laba: tren(bulan.map((b) => b.laba)) };
}

/** Cached per request: the layout and its four slots share one read. */
export const getDashboard = cache(async () => {
  const today = tanggalWib(new Date());
  const [orders, produksi, motif, uang] = await Promise.all([
    getSemuaPesanan(),
    list('produksi'),
    list('motif'),
    getUang(today)
  ]);
  return {
    ...hitungDashboard(orders, produksi, today),
    uang,
    // lowest stock on top
    stok: motif
      .map(({ nama, stok }) => ({ nama, stok }))
      .toSorted((a, b) => a.stok - b.stok)
      .slice(0, 4)
  };
});
