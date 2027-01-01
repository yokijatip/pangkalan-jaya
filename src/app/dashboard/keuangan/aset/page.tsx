import type { SearchParams } from 'nuqs/server';
import { BukuPage } from '@/features/keuangan/components/buku-page';

export const metadata = { title: 'Aset & Utang' };

export default function AsetPage(props: { searchParams: Promise<SearchParams> }) {
  return <BukuPage buku='aset' deskripsi='Harta usaha, utang, dan piutang.' {...props} />;
}
