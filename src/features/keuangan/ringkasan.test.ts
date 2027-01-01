// run: bun src/features/keuangan/ringkasan.test.ts
import assert from 'node:assert/strict';
import { hitungLaporanBulan, hitungRingkasan, piutangPesanan } from './ringkasan';

const row = (tanggal: string, jenis: string, jumlah: number) => ({
  tanggal,
  jenis,
  jumlah,
  kategori: 'Lainnya'
});

const r = hitungRingkasan(
  [
    row('2026-12-05', 'masuk', 100),
    row('2026-12-06', 'keluar', 30),
    row('2026-11-01', 'masuk', 50),
    row('2024-01-01', 'masuk', 10)
  ],
  [
    row('2026-01-01', 'aset', 500),
    row('2026-01-01', 'hutang', 200),
    row('2026-01-01', 'piutang', 40)
  ],
  '2026-12-29'
);
assert.equal(r.kas, 130);
assert.equal(r.bersih, 470);
assert.equal(r.masuk.value, 100);
assert.equal(r.masuk.delta, 100);
assert.equal(r.keluar.delta, null);
assert.equal(r.arus.length, 12);
assert.deepEqual(r.pengeluaran, [{ name: 'Lainnya', value: 30, persen: 100 }]);

const l = hitungLaporanBulan(
  [
    { ...row('2026-11-01', 'masuk', 1000), kategori: 'Modal awal' },
    { ...row('2026-12-02', 'masuk', 300), kategori: 'Penjualan' },
    { ...row('2026-12-03', 'keluar', 100), kategori: 'Gaji' },
    { ...row('2026-12-04', 'keluar', 50), kategori: 'Prive' },
    { ...row('2027-01-01', 'masuk', 999), kategori: 'Penjualan' }
  ],
  [],
  '2026-12'
);
assert.equal(l.laba, 200);
assert.equal(l.kasAwal, 1000);
assert.equal(l.kasAkhir, 1150);

// ordered 1 December WIB, DP in December, the rest paid in January
const piutang = piutangPesanan([
  {
    dibuat_pada: '2026-11-30T18:00:00Z',
    pesanan_item: [{ jumlah: 2, harga: 500 }],
    biaya: [
      { tanggal: '2026-12-01', jenis: 'masuk', jumlah: 400 },
      { tanggal: '2027-01-05', jenis: 'masuk', jumlah: 600 }
    ]
  }
]);
assert.equal(hitungLaporanBulan([], piutang, '2026-11').piutang, 0);
assert.equal(hitungLaporanBulan([], piutang, '2026-12').piutang, 600);
assert.equal(hitungLaporanBulan([], piutang, '2027-01').piutang, 0);
