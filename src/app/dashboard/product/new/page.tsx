import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { list } from '@/features/erp/api/data';
import { erpQueries } from '@/features/erp/api/queries';
import { getRole } from '@/features/erp/server';
import ProductViewPage from '@/features/products/components/product-view-page';
import { getQueryClient } from '@/lib/query-client';

export const metadata = { title: 'Tambah Produk' };

export default async function Page() {
  if ((await getRole()) !== 'pemilik') notFound();
  const queryClient = getQueryClient();

  void queryClient
    .query({ ...erpQueries.list('kategori'), queryFn: () => list('kategori') })
    .catch(noop);

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ProductViewPage />
      </HydrationBoundary>
    </PageContainer>
  );
}
