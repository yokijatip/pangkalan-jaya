import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import PageContainer from '@/components/layout/page-container';
import { getRole } from '@/features/erp/server';
import { getAset, getSemua } from '@/features/keuangan/api/data';
import { RingkasanView } from '@/features/keuangan/components/ringkasan-view';
import { hitungRingkasan } from '@/features/keuangan/ringkasan';

export const metadata = { title: 'Keuangan' };

export default async function Page() {
  if ((await getRole()) !== 'pemilik') notFound();
  const [transaksi, aset] = await Promise.all([getSemua('biaya'), getAset()]);
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });

  return (
    <PageContainer
      pageTitle='Keuangan'
      pageDescription='Kondisi keuangan usaha.'
      pageHeaderAction={
        <Link href='/laporan-cetak' className={buttonVariants()}>
          <Icons.download /> Export laporan
        </Link>
      }
    >
      <RingkasanView
        data={hitungRingkasan(transaksi, aset, today)}
        terbaru={transaksi.slice(0, 5)}
      />
    </PageContainer>
  );
}
