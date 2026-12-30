// run: bun src/features/erp/report.test.ts
import assert from 'node:assert/strict';
import { hitungLaporan } from './report';

const item = { jumlah: 2, harga: 10000, item_modal: { modal_per_lembar: 3000 } };
assert.deepEqual(
  hitungLaporan(
    [
      { dibayar: 5000, pesanan_item: [item] },
      { dibayar: 25000, pesanan_item: [item] }
    ],
    [{ jumlah: 1000 }]
  ),
  { omzet: 40000, modal: 12000, biaya: 1000, untung: 27000, piutang: 15000 }
);
