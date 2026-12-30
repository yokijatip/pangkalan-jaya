import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import type { SearchParams } from 'nuqs/server';
import PageContainer from '@/components/layout/page-container';
import { getRole } from '@/features/erp/server';
import { getTransaksi } from '@/features/keuangan/api/data';
import { transaksiQueries } from '@/features/keuangan/api/queries';
import { TransaksiFormSheetTrigger } from '@/features/keuangan/components/transaksi-form-sheet';
import { TransaksiTable } from '@/features/keuangan/components/transaksi-table';
import { getQueryClient } from '@/lib/query-client';
import { searchParamsCache } from '@/lib/searchparams';

export const metadata = { title: 'Transaksi' };

export default async function TransaksiPage(props: { searchParams: Promise<SearchParams> }) {
  if ((await getRole()) !== 'pemilik') notFound();
  searchParamsCache.parse(await props.searchParams);

  const search = searchParamsCache.get('name');
  const jenis = searchParamsCache.get('jenis');
  const sort = searchParamsCache.get('sort');
  const filters = {
    buku: 'transaksi' as const,
    page: searchParamsCache.get('page'),
    limit: searchParamsCache.get('perPage'),
    ...(search && { search }),
    ...(jenis && { jenis }),
    ...(sort.length > 0 && { sort: JSON.stringify(sort) })
  };

  const queryClient = getQueryClient();
  void queryClient
    .query({ ...transaksiQueries.list(filters), queryFn: () => getTransaksi(filters) })
    .catch(noop);

  return (
    <PageContainer
      pageTitle='Transaksi'
      pageDescription='Uang masuk dan keluar.'
      pageHeaderAction={<TransaksiFormSheetTrigger buku='transaksi' />}
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TransaksiTable buku='transaksi' />
      </HydrationBoundary>
    </PageContainer>
  );
}
