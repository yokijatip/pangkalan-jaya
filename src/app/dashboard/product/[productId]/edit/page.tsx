import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { list } from '@/features/erp/api/data';
import { erpQueries } from '@/features/erp/api/queries';
import { getRole } from '@/features/erp/server';
import { getProductById } from '@/features/products/api/data';
import { productQueries } from '@/features/products/api/queries';
import ProductViewPage from '@/features/products/components/product-view-page';
import { getQueryClient } from '@/lib/query-client';

export const metadata = { title: 'Ubah Produk' };

type PageProps = { params: Promise<{ productId: string }> };

export default async function Page(props: PageProps) {
  if ((await getRole()) !== 'pemilik') notFound();
  const id = Number((await props.params).productId);
  const queryClient = getQueryClient();

  void queryClient
    .query({ ...productQueries.detail(id), queryFn: () => getProductById(id) })
    .catch(noop);
  void queryClient
    .query({ ...erpQueries.list('kategori'), queryFn: () => list('kategori') })
    .catch(noop);

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ProductViewPage productId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
}
