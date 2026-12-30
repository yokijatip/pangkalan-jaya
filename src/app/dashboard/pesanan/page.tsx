import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import type { SearchParams } from 'nuqs/server';
import PageContainer from '@/components/layout/page-container';
import { list } from '@/features/erp/api/data';
import { getOrders } from '@/features/orders/api/data';
import { orderQueries } from '@/features/orders/api/queries';
import { OrderFormSheetTrigger } from '@/features/orders/components/order-form-sheet';
import { OrdersTable } from '@/features/orders/components/orders-table';
import { getQueryClient } from '@/lib/query-client';
import { searchParamsCache } from '@/lib/searchparams';

export const metadata = { title: 'Pesanan' };

export default async function Page(props: { searchParams: Promise<SearchParams> }) {
  searchParamsCache.parse(await props.searchParams);

  const search = searchParamsCache.get('name');
  const status = searchParamsCache.get('status');
  const sort = searchParamsCache.get('sort');
  const filters = {
    page: searchParamsCache.get('page'),
    limit: searchParamsCache.get('perPage'),
    ...(search && { search }),
    ...(status && { status }),
    ...(sort.length > 0 && { sort: JSON.stringify(sort) })
  };

  const queryClient = getQueryClient();
  void queryClient
    .query({ ...orderQueries.list(filters), queryFn: () => getOrders(filters) })
    .catch(noop);
  const motif = await list('motif');

  return (
    <PageContainer
      pageTitle='Pesanan'
      pageDescription='Catat pesanan, DP, dan status.'
      pageHeaderAction={<OrderFormSheetTrigger motif={motif} />}
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <OrdersTable />
      </HydrationBoundary>
    </PageContainer>
  );
}
