import type { SearchParams } from 'nuqs/server';
import { BukuPage } from '@/features/keuangan/components/buku-page';

export const metadata = { title: 'Pemasukan' };

export default function PemasukanPage(props: { searchParams: Promise<SearchParams> }) {
  return <BukuPage buku='pemasukan' deskripsi='Uang yang masuk ke usaha.' {...props} />;
}
