import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { getRole } from '@/features/erp/server';
import { getAset, getSemua } from '@/features/keuangan/api/data';
import { RingkasanView } from '@/features/keuangan/components/ringkasan-view';
import { hitungRingkasan } from '@/features/keuangan/ringkasan';

export const metadata = { title: 'Keuangan' };

export default async function Page() {
  if ((await getRole()) !== 'pemilik') notFound();
  const [transaksi, aset] = await Promise.all([getSemua('transaksi'), getAset()]);
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });

  return (
    <PageContainer pageTitle='Keuangan' pageDescription='Kondisi keuangan usaha.'>
      <RingkasanView
        data={hitungRingkasan(transaksi, aset, today)}
        terbaru={transaksi.slice(0, 5)}
      />
    </PageContainer>
  );
}
