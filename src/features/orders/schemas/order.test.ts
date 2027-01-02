// run: bun src/features/orders/schemas/order.test.ts
import assert from 'node:assert/strict';
import { orderSchema, orderUpdateSchema } from './order';

const pesanan = (motif_id: string, kategori_id: string) => ({
  pembeli: 'Ani',
  sumber: 'whatsapp',
  dibayar: 0,
  items: [{ motif_id, kategori_id, desain_url: '', jumlah: 1, harga: 1000 }]
});

assert.ok(!orderSchema.safeParse(pesanan('0', '')).success);
assert.equal(orderSchema.parse(pesanan('0', '2')).items[0].kategori_id, 2);
assert.equal(orderSchema.parse(pesanan('5', '')).items[0].motif_id, 5);

// a missing category is reported together with other mistakes
const salah = orderSchema.safeParse({
  ...pesanan('0', ''),
  pembeli: '',
  items: [{ ...pesanan('0', '').items[0], harga: undefined }]
});
assert.ok(salah.error?.issues.some((i) => i.path.join('.') === 'items.0.kategori_id'));

// update: items are optional, and a payment may not exceed the new total
const ubah = {
  pembeli: 'A',
  sumber: 'whatsapp',
  status: 'baru',
  dibayar: 20000,
  tenggat: '',
  hp: ''
};
const barang = { motif_id: '1', kategori_id: '', desain_url: '', jumlah: 2, harga: 10000 };
assert.ok(orderUpdateSchema.safeParse(ubah).success);
assert.ok(orderUpdateSchema.safeParse({ ...ubah, items: [barang] }).success);
assert.ok(!orderUpdateSchema.safeParse({ ...ubah, items: [{ ...barang, jumlah: 1 }] }).success);
assert.ok(!orderUpdateSchema.safeParse({ ...ubah, items: [] }).success);
