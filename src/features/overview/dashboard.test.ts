// run: bun src/features/overview/dashboard.test.ts
import assert from 'node:assert/strict';
import { hitungDashboard, type DashboardOrder } from './dashboard';

const order = (id: number, dibuat_pada: string, lain: Partial<DashboardOrder> = {}) => ({
  id,
  dibuat_pada,
  pembeli: 'Ani',
  sumber: 'whatsapp',
  status: 'baru',
  dibayar: 0,
  pesanan_item: [{ jumlah: 2, harga: 500, motif: { nama: 'Haifa' } }],
  ...lain
});

const d = hitungDashboard(
  [
    // 31 December 18:00 UTC is already 1 January in Jakarta
    order(1, '2026-12-31T18:00:00Z', { dibayar: 250 }),
    order(2, '2026-12-20T03:00:00Z', { status: 'selesai', dibayar: 1000, sumber: 'facebook' }),
    order(3, '2025-12-20T03:00:00Z', {
      status: 'selesai',
      dibayar: 1000,
      pesanan_item: [{ jumlah: 1, harga: 1000, motif: null }]
    })
  ],
  [{ jumlah: 5, dibuat_pada: '2027-01-01T02:00:00Z' }],
  '2027-01-01'
);

assert.equal(d.omzet['7d'].total, 1000);
assert.equal(d.omzet['7d'].delta, 0);
assert.equal(d.omzet['30d'].total, 2000);
assert.equal(d.omzet['12m'].total, 2000);
assert.equal(d.omzet['12m'].delta, 100);
assert.equal(d.omzet['12m'].data.length, 12);
assert.deepEqual([d.pesanan.value, d.pesanan.delta], [1, 0]);
assert.equal(d.item.value, 2);
assert.deepEqual([d.produksi.value, d.produksi.delta], [5, null]);
assert.deepEqual(d.pembayaran, { dibayar: 2250, sisa: 750, persen: 75 });
assert.deepEqual(d.sumber[0].value + d.sumber[1].value, 100);
assert.equal(d.status.find((s) => s.status === 'baru')?.jumlah, 1);
assert.deepEqual([d.mingguan.at(-1)?.katalog, d.mingguan.at(-1)?.custom], [2, 0]);
assert.deepEqual(
  d.terbaru.map((o) => o.id),
  [3, 2, 1]
);
assert.deepEqual(d.terlaris, [{ name: 'Haifa', sold: 2, share: 100 }]);

const kosong = hitungDashboard([], [], '2027-01-01');
assert.equal(kosong.pembayaran.persen, 0);
assert.equal(kosong.omzet['7d'].delta, null);
assert.deepEqual(kosong.terlaris, []);
