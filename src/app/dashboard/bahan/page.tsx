import PageContainer from '@/components/layout/page-container';
import { Prefetch } from '@/features/erp/components/prefetch';
import { BahanView } from '@/features/erp/components/views';

export const metadata = { title: 'Bahan' };

export default function Page() {
  return (
    <PageContainer pageTitle='Bahan' pageDescription='Stok bahan baku.'>
      <Prefetch resources={['bahan', 'kategori']}>
        <BahanView />
      </Prefetch>
    </PageContainer>
  );
}
