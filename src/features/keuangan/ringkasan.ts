import { total } from '@/features/erp/api/types';
import { BUKAN_USAHA, type Transaksi } from './api/types';

type Row = Pick<Transaksi, 'tanggal' | 'jenis' | 'kategori' | 'jumlah'>;

const sum = (rows: Row[]) => rows.reduce((jumlah, r) => jumlah + r.jumlah, 0);

/** Percent change, null when there is nothing to compare with. */
export const delta = (now: number, before: number) =>
  before ? Math.round(((now - before) / before) * 1000) / 10 : null;

const perKategori = (rows: Row[]) => {
  const total = sum(rows);
  return [...new Set(rows.map((r) => r.kategori))]
    .map((name) => {
      const value = sum(rows.filter((r) => r.kategori === name));
      return { name, value, persen: Math.round((value / total) * 100) };
    })
    .toSorted((a, b) => b.value - a.value);
};

type PesananBayar = {
  dibuat_pada: string;
  pesanan_item: { jumlah: number; harga: number }[];
  biaya: Pick<Transaksi, 'tanggal' | 'jenis' | 'jumlah'>[];
};

/**
 * Receivables from orders: the total counts from the order date, each payment lowers it from
 * its own date, so the balance of any past month stays right.
 */
export const piutangPesanan = (pesanan: PesananBayar[]): Row[] =>
  pesanan.flatMap((p) => {
    const row = (tanggal: string, jumlah: number) => ({
      tanggal,
      jumlah,
      jenis: 'piutang',
      kategori: 'Pesanan'
    });
    return [
      row(
        new Date(p.dibuat_pada).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }),
        total(p)
      ),
      ...p.biaya.map((b) => row(b.tanggal, b.jenis === 'masuk' ? -b.jumlah : b.jumlah))
    ];
  });

/** Cash-basis profit and loss, plus the balance sheet as of the end of `bulan` (YYYY-MM). */
export const hitungLaporanBulan = (transaksi: Row[], aset: Row[], bulan: string) =>
  // "-31" sorts at or after every real date of the month
  hitungLaporan(transaksi, aset, `${bulan}-01`, `${bulan}-31`);

/** The same for any range of days, both ends included. */
export function hitungLaporan(transaksi: Row[], aset: Row[], dari: string, akhir: string) {
  const sampai = transaksi.filter((r) => r.tanggal <= akhir);
  const ini = sampai.filter((r) => r.tanggal >= dari);
  const jenis = (rows: Row[], value: string) => rows.filter((r) => r.jenis === value);
  const saldo = (rows: Row[]) => sum(jenis(rows, 'masuk')) - sum(jenis(rows, 'keluar'));
  const usaha = ini.filter((r) => !BUKAN_USAHA.includes(r.kategori));
  const pendapatan = perKategori(jenis(usaha, 'masuk'));
  const beban = perKategori(jenis(usaha, 'keluar'));
  const harta = aset.filter((r) => r.tanggal <= akhir);

  const kasAkhir = saldo(sampai);
  return {
    pendapatan,
    beban,
    laba: sum(jenis(usaha, 'masuk')) - sum(jenis(usaha, 'keluar')),
    kasAwal: kasAkhir - saldo(ini),
    masuk: sum(jenis(ini, 'masuk')),
    keluar: sum(jenis(ini, 'keluar')),
    kasAkhir,
    aset: sum(jenis(harta, 'aset')),
    hutang: sum(jenis(harta, 'hutang')),
    piutang: sum(jenis(harta, 'piutang'))
  };
}

/** Capital the owner put in, minus what was taken out. */
export const hitungModal = (transaksi: Row[]) =>
  sum(transaksi.filter((r) => ['Modal awal', 'Tambahan modal'].includes(r.kategori))) -
  sum(transaksi.filter((r) => r.kategori === 'Prive'));

/** `today` is YYYY-MM-DD in the shop's time zone. */
export function hitungRingkasan(transaksi: Row[], aset: Row[], today: string) {
  const [year, month] = today.split('-').map(Number);
  const bulan = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(year, month - 12 + i, 1)).toISOString().slice(0, 7)
  ).map((key) => {
    const rows = transaksi.filter((r) => r.tanggal.startsWith(key));
    return {
      key,
      masuk: sum(rows.filter((r) => r.jenis === 'masuk')),
      keluar: sum(rows.filter((r) => r.jenis === 'keluar'))
    };
  });
  const [lalu, ini] = bulan.slice(-2);
  const jenis = (rows: Row[], value: string) => rows.filter((r) => r.jenis === value);

  const kas = sum(jenis(transaksi, 'masuk')) - sum(jenis(transaksi, 'keluar'));
  const totalAset = sum(jenis(aset, 'aset'));
  const hutang = sum(jenis(aset, 'hutang'));
  const piutang = sum(jenis(aset, 'piutang'));

  return {
    kas,
    modal: hitungModal(transaksi),
    laba: hitungLaporanBulan(transaksi, aset, ini.key).laba,
    aset: totalAset,
    hutang,
    piutang,
    bersih: kas + totalAset + piutang - hutang,
    masuk: {
      value: ini.masuk,
      delta: delta(ini.masuk, lalu.masuk),
      spark: bulan.map((b) => b.masuk)
    },
    keluar: {
      value: ini.keluar,
      delta: delta(ini.keluar, lalu.keluar),
      spark: bulan.map((b) => b.keluar)
    },
    arus: bulan,
    pengeluaran: perKategori(
      jenis(transaksi, 'keluar').filter((r) => r.tanggal.startsWith(ini.key))
    ),
    komposisiAset: perKategori(jenis(aset, 'aset'))
  };
}

export type Ringkasan = ReturnType<typeof hitungRingkasan>;
