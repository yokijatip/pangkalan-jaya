/** Report periods. Dates are YYYY-MM-DD strings in the shop's time zone, both ends included. */
export type Periode = { dari: string; sampai: string };

const iso = (year: number, monthIndex: number, day: number) =>
  new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);

/** Day 0 of the following month is the last day of this one. */
const bulanPenuh = (year: number, first: number, count: number): Periode => ({
  dari: iso(year, first, 1),
  sampai: iso(year, first + count, 0)
});

export function pilihanPeriode(today: string) {
  const [year, month] = today.split('-').map(Number);
  const m = month - 1;
  return [
    { label: 'Bulan ini', ...bulanPenuh(year, m, 1) },
    { label: 'Bulan lalu', ...bulanPenuh(year, m - 1, 1) },
    { label: 'Kuartal ini', ...bulanPenuh(year, m - (m % 3), 3) },
    { label: 'Tahun ini', ...bulanPenuh(year, 0, 12) }
  ];
}

const sah = (v: string | null | undefined) =>
  /^\d{4}-\d{2}-\d{2}$/.test(v ?? '') && !Number.isNaN(Date.parse(v!)) ? v! : null;

/** From the URL; anything missing or broken falls back to the current month. */
export function bacaPeriode(
  dari: string | null | undefined,
  sampai: string | null | undefined,
  today: string
): Periode {
  const [ini] = pilihanPeriode(today);
  const a = sah(dari) ?? ini.dari;
  const b = sah(sampai) ?? ini.sampai;
  return a <= b ? { dari: a, sampai: b } : { dari: b, sampai: a };
}
