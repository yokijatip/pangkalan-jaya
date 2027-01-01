// run: bun src/features/keuangan/schemas/transaksi.test.ts
import assert from 'node:assert/strict';
import { transaksiFormSchema, transaksiSchema } from './transaksi';

const beli = {
  tanggal: '2027-01-01',
  jenis: 'keluar',
  kategori: 'Modal bahan',
  keterangan: 'Roski bubuk',
  jumlah: 50000,
  pihak: 'Toko Jaya',
  metode: '',
  catatan: '',
  nota: null
};

assert.deepEqual(transaksiSchema('pengeluaran').parse({ ...beli, image: [] }), beli);
assert.ok(transaksiFormSchema('pengeluaran').safeParse({ ...beli, image: [] }).success);
// each page only takes its own direction and categories
assert.ok(!transaksiSchema('pemasukan').safeParse(beli).success);
assert.ok(!transaksiSchema('pengeluaran').safeParse({ ...beli, kategori: 'Penjualan' }).success);
assert.ok(!transaksiSchema('pengeluaran').safeParse({ ...beli, nota: '../x.png' }).success);
// columns the aset table does not have are dropped
const aset = transaksiSchema('aset').parse({ ...beli, jenis: 'aset', kategori: 'Peralatan' });
assert.ok(!('pihak' in aset) && !('nota' in aset));
