// run: bun src/features/keuangan/api/types.test.ts
import assert from 'node:assert/strict';
import { ringkas } from './types';

assert.deepEqual(
  ringkas([
    { jenis: 'masuk', jumlah: 50000 },
    { jenis: 'keluar', jumlah: 20000 },
    { jenis: 'keluar', jumlah: 40000 }
  ]),
  { masuk: 50000, keluar: 60000, selisih: -10000 }
);
