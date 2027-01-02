// run: bun src/features/notifications/notifikasi.test.ts
import assert from 'node:assert/strict';
import type { Motif, Pesanan } from '@/features/erp/api/types';
import { buatNotifikasi } from './notifikasi';

const p = (id: number, tenggat: string | null, status = 'baru') =>
  ({ id, tenggat, status, pembeli: 'A' }) as Pesanan;
const m = (id: number, stok: number) => ({ id, stok, nama: 'M' }) as Motif;

const hasil = buatNotifikasi(
  [
    p(1, '2027-01-05'),
    p(2, '2027-01-01'),
    p(3, '2027-01-06'),
    p(4, null),
    p(5, '2027-01-01', 'dikirim')
  ],
  [m(1, 11), m(2, 10), m(3, 0)],
  '2027-01-02'
);
assert.deepEqual(
  hasil.map((n) => [n.title, n.href]),
  [
    ['Terlambat 1 hari', '/dashboard/pesanan'],
    ['Tenggat 3 hari lagi', '/dashboard/pesanan'],
    ['Stok habis', '/dashboard/product/3'],
    ['Stok menipis', '/dashboard/product/2']
  ]
);
console.log('ok');
