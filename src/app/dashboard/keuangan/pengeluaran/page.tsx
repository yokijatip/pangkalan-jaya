import type { SearchParams } from 'nuqs/server';
import { BukuPage } from '@/features/keuangan/components/buku-page';

export const metadata = { title: 'Pengeluaran' };

export default function PengeluaranPage(props: { searchParams: Promise<SearchParams> }) {
  return (
    <BukuPage
      buku='pengeluaran'
      deskripsi='Uang yang keluar, lengkap dengan toko dan nota.'
      {...props}
    />
  );
}
