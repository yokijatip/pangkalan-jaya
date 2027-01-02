// run: bun src/features/keuangan/csv.test.ts
import assert from 'node:assert/strict';
import { keCsv } from './csv';

const baris = keCsv([
  {
    id: 1,
    tanggal: '2027-01-02',
    jenis: 'keluar',
    kategori: 'Modal bahan',
    keterangan: '=1+1; "x"',
    jumlah: 525000
  }
]).split('\r\n');
assert.equal(baris[1], `2027-01-02;Modal bahan;"'=1+1; ""x""";;;;525000`);
console.log('ok');
