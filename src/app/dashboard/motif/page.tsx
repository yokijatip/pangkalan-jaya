import PageContainer from '@/components/layout/page-container';
import { Prefetch } from '@/features/erp/components/prefetch';
import { MotifView } from '@/features/erp/components/views';

export const metadata = { title: 'Motif' };

export default function Page() {
  return (
    <PageContainer pageTitle='Motif' pageDescription='Katalog, harga jual, dan stok.'>
      <Prefetch resources={['motif']}>
        <MotifView />
      </Prefetch>
    </PageContainer>
  );
}
