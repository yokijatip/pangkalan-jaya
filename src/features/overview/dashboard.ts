import { STATUS, SUMBER, total } from '@/features/erp/api/types';
import { delta } from '@/features/keuangan/ringkasan';

export type DashboardOrder = {
  id: number;
  pembeli: string;
  sumber: string;
  status: string;
  dibayar: number;
  dibuat_pada: string;
  pesanan_item: { jumlah: number; harga: number; motif: { nama: string } | null }[];
};

export const tanggalWib = (d: string | Date) =>
  new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });

const geser = (tanggal: string, hari: number) =>
  new Date(Date.parse(tanggal) + hari * 86_400_000).toISOString().slice(0, 10);

const label = (tanggal: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(tanggal).toLocaleDateString('id-ID', { ...opts, timeZone: 'UTC' });

/** The `n` months up to and including today's, oldest first, as YYYY-MM. */
export function bulanTerakhir(today: string, n: number) {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(year, month - n + i, 1)).toISOString().slice(0, 7)
  );
}

const sum = (values: number[]) => values.reduce((jumlah, v) => jumlah + v, 0);

/** Latest value, its change from the one before, and the whole series for the sparkline. */
export const tren = (spark: number[]) => ({
  value: spark.at(-1) ?? 0,
  delta: (spark.at(-2) ?? 0) > 0 ? delta(spark.at(-1)!, spark.at(-2)!) : null,
  spark
});

/** `today` is YYYY-MM-DD in the shop's time zone. */
export function hitungDashboard(
  orders: DashboardOrder[],
  produksi: { jumlah: number; dibuat_pada: string }[],
  today: string
) {
  const rows = orders.map((o) => ({
    ...o,
    tanggal: tanggalWib(o.dibuat_pada),
    nilai: total(o),
    item: sum(o.pesanan_item.map((i) => i.jumlah))
  }));
  const bulan = bulanTerakhir(today, 12);
  const perBulan = <T extends { tanggal: string }>(data: T[], nilai: (row: T) => number) =>
    bulan.map((b) => sum(data.filter((r) => r.tanggal.startsWith(b)).map(nilai)));

  // period totals compare with the period of the same length right before it
  const omzet = (kunci: string[], lalu: string[], format: Intl.DateTimeFormatOptions) => {
    const nilai = (k: string) =>
      sum(rows.filter((r) => r.tanggal.startsWith(k)).map((r) => r.nilai));
    const data = kunci.map((k) => ({ label: label(k, format), revenue: nilai(k) }));
    const ini = sum(data.map((d) => d.revenue));
    return { total: ini, delta: delta(ini, sum(lalu.map(nilai))), data };
  };
  const hari = (n: number, mundur = 0) =>
    Array.from({ length: n }, (_, i) => geser(today, i + 1 - n - mundur));

  const aktif = rows.filter((r) => r.status !== 'selesai');
  const sejak30 = geser(today, -29);
  const sumber = rows.filter((r) => r.tanggal >= sejak30);
  const sisa = sum(rows.map((r) => Math.max(r.nilai - r.dibayar, 0)));
  const dibayar = sum(rows.map((r) => r.dibayar));

  const terjual = new Map<string, number>();
  for (const r of rows.filter((o) => o.tanggal.startsWith(today.slice(0, 7)))) {
    for (const i of r.pesanan_item) {
      if (i.motif) terjual.set(i.motif.nama, (terjual.get(i.motif.nama) ?? 0) + i.jumlah);
    }
  }
  const terlaris = [...terjual].toSorted((a, b) => b[1] - a[1]).slice(0, 4);

  return {
    omzet: {
      '7d': omzet(hari(7), hari(7, 7), { weekday: 'short' }),
      '30d': omzet(hari(30), hari(30, 30), { day: 'numeric', month: 'short' }),
      '12m': omzet(bulan, bulanTerakhir(today, 24).slice(0, 12), { month: 'short' })
    },
    pesanan: tren(perBulan(rows, () => 1)),
    item: tren(perBulan(rows, (r) => r.item)),
    produksi: tren(
      perBulan(
        produksi.map((p) => ({ ...p, tanggal: tanggalWib(p.dibuat_pada) })),
        (p) => p.jumlah
      )
    ),
    pembayaran: {
      dibayar,
      sisa,
      // floor: 100% only when nothing is owed
      persen: dibayar + sisa ? Math.floor((dibayar / (dibayar + sisa)) * 100) : 0
    },
    sumber: SUMBER.map((s) => {
      const jumlah = sumber.filter((r) => r.sumber === s).length;
      return {
        name: s[0].toUpperCase() + s.slice(1),
        value: sumber.length ? Math.round((jumlah / sumber.length) * 100) : 0,
        visitors: `${jumlah} pesanan`
      };
    }).toSorted((a, b) => b.value - a.value),
    status: STATUS.filter((s) => s !== 'selesai').map((s) => ({
      status: s,
      jumlah: aktif.filter((r) => r.status === s).length
    })),
    mingguan: hari(7).map((h) => {
      const item = rows.filter((r) => r.tanggal === h).flatMap((r) => r.pesanan_item);
      return {
        day: label(h, { weekday: 'short' }),
        katalog: sum(item.filter((i) => i.motif).map((i) => i.jumlah)),
        custom: sum(item.filter((i) => !i.motif).map((i) => i.jumlah))
      };
    }),
    terbaru: rows
      .toSorted((a, b) => b.id - a.id)
      .slice(0, 5)
      .map(({ id, pembeli, status, nilai }) => ({ id, pembeli, status, nilai })),
    terlaris: terlaris.map(([name, sold]) => ({
      name,
      sold,
      share: Math.round((sold / terlaris[0][1]) * 100)
    }))
  };
}

export type Dashboard = ReturnType<typeof hitungDashboard>;
