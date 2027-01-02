import type { Motif, Pesanan } from '@/features/erp/api/types';
import { sisaHari } from '@/features/orders/nota';

export const HARI_MENDEKATI = 3;
export const STOK_MENIPIS = 10;

export type Notifikasi = {
  /** Changes when the fact changes, so a changed one shows as unread again. */
  id: string;
  title: string;
  body: string;
  href: string;
};

const waktu = (hari: number) =>
  hari < 0
    ? `Terlambat ${-hari} hari`
    : hari === 0
      ? 'Tenggat hari ini'
      : `Tenggat ${hari} hari lagi`;

/** Late and nearly-due unshipped orders (most urgent first), then products running out. */
export function buatNotifikasi(pesanan: Pesanan[], motif: Motif[], today: string): Notifikasi[] {
  const tenggat = pesanan
    .filter((p) => p.tenggat && p.status !== 'dikirim' && p.status !== 'selesai')
    .map((p) => ({ p, hari: sisaHari(p.tenggat!, today) }))
    .filter(({ hari }) => hari <= HARI_MENDEKATI)
    .toSorted((a, b) => a.hari - b.hari)
    .map(({ p, hari }) => ({
      id: `tenggat-${p.id}-${p.tenggat}-${hari < 0 ? 'lewat' : 'dekat'}`,
      title: waktu(hari),
      body: `Pesanan #${p.id} - ${p.pembeli}`,
      href: '/dashboard/pesanan'
    }));

  const stok = motif
    .filter((m) => m.stok <= STOK_MENIPIS)
    .toSorted((a, b) => a.stok - b.stok)
    .map((m) => ({
      id: `stok-${m.id}-${m.stok}`,
      title: m.stok === 0 ? 'Stok habis' : 'Stok menipis',
      body: `${m.nama}: sisa ${m.stok}`,
      href: `/dashboard/product/${m.id}`
    }));

  return [...tenggat, ...stok];
}
