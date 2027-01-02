// run: bun src/features/orders/nota.test.ts
import assert from 'node:assert/strict';
import { linkWa, nomorWa, sisaHari, teksNota } from './nota';

assert.equal(sisaHari('2027-01-05', '2027-01-02'), 3);
assert.equal(sisaHari('2026-12-31', '2027-01-02'), -2);
assert.equal(nomorWa('0812-3456 789'), '628123456789');
assert.equal(nomorWa('+62 812'), '62812');

const p = {
  id: 7,
  pembeli: 'Ani',
  sumber: 'whatsapp' as const,
  status: 'baru' as const,
  dibayar: 500,
  dibuat_pada: '2027-01-01T00:00:00Z',
  tenggat: null,
  hp: '',
  pesanan_item: [
    {
      jumlah: 2,
      harga: 1000,
      desain_url: null,
      kategori: null,
      motif_id: null,
      kategori_id: null,
      motif: null
    }
  ]
};
assert.match(teksNota(p), /Sisa bayar: Rp\s?1\.500/);
assert.match(teksNota({ ...p, dibayar: 2000 }), /LUNAS/);
assert.ok(linkWa(p).startsWith('https://wa.me/?text='));
