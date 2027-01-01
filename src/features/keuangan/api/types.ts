const opsi = (value: string, label = value) => ({ value, label });

/** Money in or out that is not business income or expense, so it stays out of profit. */
export const BUKAN_USAHA = [
  'Modal awal',
  'Tambahan modal',
  'Pinjaman',
  'Beli aset',
  'Bayar utang',
  'Prive'
];

export const METODE = ['Tunai', 'Transfer bank', 'QRIS', 'Lainnya'];

/** The three pages share one table UI, form and API; only this differs. */
export const BUKU = {
  pemasukan: {
    tabel: 'biaya',
    judul: 'Pemasukan',
    pihak: 'Diterima dari',
    jenis: [opsi('masuk', 'Pemasukan')],
    jenisAwal: 'masuk',
    kategori: ['Penjualan', 'Modal awal', 'Tambahan modal', 'Pinjaman', 'Lainnya']
  },
  pengeluaran: {
    tabel: 'biaya',
    judul: 'Pengeluaran',
    pihak: 'Beli di / dibayar ke',
    jenis: [opsi('keluar', 'Pengeluaran')],
    jenisAwal: 'keluar',
    kategori: ['Modal bahan', 'Gaji', 'Operasional', 'Beli aset', 'Bayar utang', 'Prive', 'Lainnya']
  },
  aset: {
    tabel: 'aset',
    judul: 'Aset & Utang',
    pihak: null,
    jenis: [opsi('aset', 'Aset'), opsi('hutang', 'Utang'), opsi('piutang', 'Piutang')],
    jenisAwal: 'aset',
    kategori: ['Peralatan', 'Kendaraan', 'Properti', 'Persediaan', 'Pinjaman', 'Lainnya']
  }
};
export type Buku = keyof typeof BUKU;

export type Transaksi = {
  id: number;
  tanggal: string;
  jenis: string;
  kategori: string;
  keterangan: string;
  jumlah: number;
};

/** What the biaya table keeps on top of that; not loaded for totals. */
export type Rincian = {
  pihak: string;
  metode: string;
  catatan: string;
  /** File name in the private `nota` storage bucket. */
  nota: string | null;
};

export type BarisTransaksi = Transaksi & Partial<Rincian>;

export type TransaksiPayload = Omit<Transaksi, 'id'> & Rincian & { image: File[] };

export type TransaksiFilters = {
  buku: Buku;
  page?: number;
  limit?: number;
  jenis?: string;
  search?: string;
  sort?: string;
};

export type TransaksiResponse = {
  total: number;
  transaksi: BarisTransaksi[];
  /** Current month, regardless of the table's filters */
  ringkasan: ReturnType<typeof ringkas>;
};

export function ringkas(rows: Pick<Transaksi, 'jenis' | 'jumlah'>[]) {
  const sum = (jenis: string) =>
    rows.reduce((total, r) => (r.jenis === jenis ? total + r.jumlah : total), 0);
  const masuk = sum('masuk');
  const keluar = sum('keluar');
  return { masuk, keluar, selisih: masuk - keluar };
}

export type TutupBuku = {
  bulan: string;
  kas_awal: number;
  masuk: number;
  keluar: number;
  kas_akhir: number;
  laba: number;
  aset: number;
  hutang: number;
  piutang: number;
};
