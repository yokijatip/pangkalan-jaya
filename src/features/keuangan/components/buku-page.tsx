import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import type { SearchParams } from 'nuqs/server';
import PageContainer from '@/components/layout/page-container';
import { getRole } from '@/features/erp/server';
import { getQueryClient } from '@/lib/query-client';
import { searchParamsCache } from '@/lib/searchparams';
import { getTransaksi } from '../api/data';
import { transaksiQueries } from '../api/queries';
import { BUKU, type Buku } from '../api/types';
import { TransaksiFormSheetTrigger } from './transaksi-form-sheet';
import { TransaksiTable } from './transaksi-table';

/** The pemasukan, pengeluaran and aset pages: one table each, owner only. */
export async function BukuPage({
  buku,
  deskripsi,
  searchParams
}: {
  buku: Buku;
  deskripsi: string;
  searchParams: Promise<SearchParams>;
}) {
  if ((await getRole()) !== 'pemilik') notFound();
  searchParamsCache.parse(await searchParams);

  const search = searchParamsCache.get('name');
  const jenis = searchParamsCache.get('jenis');
  const sort = searchParamsCache.get('sort');
  const filters = {
    buku,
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
      pageTitle={BUKU[buku].judul}
      pageDescription={deskripsi}
      pageHeaderAction={<TransaksiFormSheetTrigger buku={buku} />}
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TransaksiTable buku={buku} />
      </HydrationBoundary>
    </PageContainer>
  );
}
