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

/** Categories that only make sense in one direction; the rest work both ways. */
export const ARAH: Record<string, string> = {
  'Modal awal': 'masuk',
  'Tambahan modal': 'masuk',
  Pinjaman: 'masuk',
  Penjualan: 'masuk',
  'Modal bahan': 'keluar',
  Gaji: 'keluar',
  Operasional: 'keluar',
  'Beli aset': 'keluar',
  'Bayar utang': 'keluar',
  Prive: 'keluar'
};

/** The two ledgers share one shape, table UI and API; only this differs. */
export const BUKU = {
  transaksi: {
    tabel: 'biaya',
    judul: 'Transaksi',
    jenis: [opsi('masuk', 'Pemasukan'), opsi('keluar', 'Pengeluaran')],
    jenisAwal: 'keluar',
    kategori: [
      'Penjualan',
      'Modal awal',
      'Tambahan modal',
      'Pinjaman',
      'Modal bahan',
      'Gaji',
      'Operasional',
      'Beli aset',
      'Bayar utang',
      'Prive',
      'Lainnya'
    ]
  },
  aset: {
    tabel: 'aset',
    judul: 'Aset & Utang',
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

export type TransaksiPayload = Omit<Transaksi, 'id'>;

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
  transaksi: Transaksi[];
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
