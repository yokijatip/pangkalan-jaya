import type { BarisTransaksi } from './api/types';

/** A leading = + - @ would run as a formula when the file is opened in a spreadsheet. */
const sel = (v: string | number) => {
  const teks = String(v).replace(/^[=+\-@\t\r]/, "'$&");
  return /[";\r\n]/.test(teks) ? `"${teks.replaceAll('"', '""')}"` : teks;
};

/** Semicolons and a BOM: how Excel with Indonesian settings opens a CSV correctly. */
export function keCsv(rows: BarisTransaksi[]) {
  const baris = [
    ['Tanggal', 'Kategori', 'Keterangan', 'Pihak', 'Metode', 'Masuk', 'Keluar'],
    ...rows.map((r) => [
      r.tanggal,
      r.kategori,
      r.keterangan,
      r.pihak ?? '',
      r.metode ?? '',
      r.jenis === 'masuk' ? r.jumlah : '',
      r.jenis === 'keluar' ? r.jumlah : ''
    ])
  ];
  return '\uFEFF' + baris.map((b) => b.map(sel).join(';')).join('\r\n');
}
