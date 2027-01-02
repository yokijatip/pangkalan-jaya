import { total, type Pesanan } from '@/features/erp/api/types';
import { formatDate, formatRupiah } from '@/lib/format';
import { namaProduk } from './components/options';

/** Days left until the due date (negative: late). `today` is YYYY-MM-DD. */
export const sisaHari = (tenggat: string, today: string) =>
  Math.round((Date.parse(tenggat) - Date.parse(today)) / 86_400_000);

/** wa.me wants digits with country code; a local "08…" number means Indonesia. */
export const nomorWa = (hp: string) => hp.replace(/\D/g, '').replace(/^0/, '62');

export function teksNota(p: Pesanan) {
  const nilai = total(p);
  return [
    '*Pangkalan Jaya*',
    `Nota pesanan #${p.id} untuk ${p.pembeli}`,
    '',
    ...p.pesanan_item.map(
      (i) =>
        `${i.jumlah} x ${namaProduk(i.motif ?? { nama: 'Desain custom', kategori: i.kategori })} @ ${formatRupiah(i.harga)} = ${formatRupiah(i.jumlah * i.harga)}`
    ),
    '',
    `Total: ${formatRupiah(nilai)}`,
    `Sudah dibayar: ${formatRupiah(p.dibayar)}`,
    nilai > p.dibayar ? `Sisa bayar: ${formatRupiah(nilai - p.dibayar)}` : 'Status bayar: LUNAS',
    ...(p.tenggat ? [`Perkiraan selesai: ${formatDate(p.tenggat)}`] : []),
    '',
    'Terima kasih.'
  ].join('\n');
}

export const linkWa = (p: Pesanan) =>
  `https://wa.me/${nomorWa(p.hp)}?text=${encodeURIComponent(teksNota(p))}`;
