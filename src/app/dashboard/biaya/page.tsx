import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Prefetch } from '@/features/erp/components/prefetch';
import { BiayaView } from '@/features/erp/components/views';
import { getRole } from '@/features/erp/server';

export const metadata = { title: 'Biaya' };

export default async function Page() {
  if ((await getRole()) !== 'pemilik') notFound();

  return (
    <PageContainer pageTitle='Biaya' pageDescription='Pengeluaran di luar bahan.'>
      <Prefetch resources={['biaya']}>
        <BiayaView />
      </Prefetch>
    </PageContainer>
  );
}
