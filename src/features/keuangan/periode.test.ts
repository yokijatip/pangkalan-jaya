// run: bun src/features/keuangan/periode.test.ts
import assert from 'node:assert/strict';
import { bacaPeriode, pilihanPeriode } from './periode';

assert.deepEqual(
  pilihanPeriode('2027-01-02').map((p) => `${p.dari} ${p.sampai}`),
  [
    '2027-01-01 2027-01-31',
    '2026-12-01 2026-12-31',
    '2027-01-01 2027-03-31',
    '2027-01-01 2027-12-31'
  ]
);
assert.equal(pilihanPeriode('2027-05-20')[2].dari, '2027-04-01');
assert.deepEqual(bacaPeriode('2027-03-01', '2027-02-01', '2027-01-02'), {
  dari: '2027-02-01',
  sampai: '2027-03-01'
});
assert.deepEqual(bacaPeriode('abc', undefined, '2027-02-10'), {
  dari: '2027-02-01',
  sampai: '2027-02-28'
});
console.log('ok');
