import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { getProductById } from '@/features/products/api/data';
import { productQueries } from '@/features/products/api/queries';
import PageContainer from '@/components/layout/page-container';
import ProductDetail from '@/features/products/components/product-detail';

export const metadata = { title: 'Detail Produk' };

type PageProps = { params: Promise<{ productId: string }> };

export default async function Page(props: PageProps) {
  const id = Number((await props.params).productId);
  const queryClient = getQueryClient();

  // Same query key as the browser, read from the server data layer directly
  void queryClient
    .query({ ...productQueries.detail(id), queryFn: () => getProductById(id) })
    .catch(noop);

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ProductDetail productId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
}
