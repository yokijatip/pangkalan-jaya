import PageContainer from '@/components/layout/page-container';
import { Prefetch } from '@/features/erp/components/prefetch';
import { ProduksiView } from '@/features/erp/components/views';

export const metadata = { title: 'Produksi' };

export default function Page() {
  return (
    <PageContainer
      pageTitle='Produksi'
      pageDescription='Produksi menambah stok produk dan mengurangi bahan.'
    >
      <Prefetch resources={['produksi', 'motif']}>
        <ProduksiView />
      </Prefetch>
    </PageContainer>
  );
}
