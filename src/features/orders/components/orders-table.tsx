'use client';

import { useDeferredValue, useMemo } from 'react';

import { Icons } from '@/components/icons';
import { KpiCard } from '@/features/overview/components/overview-tiles';
import { formatRupiah } from '@/lib/format';
import { DataTable } from '@/components/data-table/data-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import { cn } from '@/lib/utils';
import { useSuspenseQuery } from '@tanstack/react-query';
import { parseAsInteger, useQueryStates } from 'nuqs';
import {
  getColumnFilterParser,
  getSortingStateParser,
  serializeColumnFilter
} from '@/lib/data-table-parsers';
import type { ColumnFilterItem } from '@/lib/data-table-types';
import { orderQueries } from '../api/queries';
import { columnsFor } from './columns';

/** A filter as its URL text, "Electronics,Books", which is what the server's prefetch reads. */
const urlValue = (filters: ColumnFilterItem[] | null) =>
  filters?.[0] ? serializeColumnFilter(filters[0]) : undefined;

export function OrdersTable() {
  const [params] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    // The table's filters, read with its own parsers: nuqs hands every hook on a key
    // the same parsed value, so a plain string parser here would get filter objects.
    name: getColumnFilterParser('name', 'text'),
    status: getColumnFilterParser('status', 'multiSelect'),
    // Same parser as the server searchParamsCache, so the prefetched query key matches
    sort: getSortingStateParser().withDefault([])
  });

  const filters = {
    page: params.page,
    limit: params.perPage,
    ...(urlValue(params.name) && { search: urlValue(params.name) }),
    ...(urlValue(params.status) && { status: urlValue(params.status) }),
    ...(params.sort.length > 0 && { sort: JSON.stringify(params.sort) })
  };

  // A new filter, sort or page keeps the current rows on screen, dimmed, while
  // the next ones load, instead of swapping the table (and an open filter) for
  // the loading skeleton (React docs: useDeferredValue, "Showing stale content").
  const key = JSON.stringify(filters);
  const shownKey = useDeferredValue(key);
  const isStale = key !== shownKey;
  const { data } = useSuspenseQuery(orderQueries.list(JSON.parse(shownKey) as typeof filters));

  const pageCount = Math.ceil(data.total / params.perPage);

  const columns = useMemo(() => columnsFor(data.motif), [data.motif]);

  const { table } = useDataTable({
    data: data.orders,
    columns,
    pageCount,
    shallow: true,
    debounceMs: 500,
    initialState: {
      columnPinning: { start: [], end: ['actions'] }
    }
  });

  const { aktif, belumDibayar, omzetBulanIni } = data.ringkasan;

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <div className='grid gap-4 md:grid-cols-3'>
        <KpiCard
          kpi={{
            label: 'Pesanan aktif',
            value: String(aktif),
            hint: 'belum selesai',
            icon: Icons.clock
          }}
        />
        <KpiCard
          kpi={{
            label: 'Belum dibayar',
            value: formatRupiah(belumDibayar),
            hint: 'semua pesanan',
            icon: Icons.warning
          }}
        />
        <KpiCard
          kpi={{
            label: 'Omzet',
            value: formatRupiah(omzetBulanIni),
            hint: 'bulan ini',
            icon: Icons.trendingUp
          }}
        />
      </div>
      <DataTable
        table={table}
        aria-busy={isStale}
        // the cards above would squeeze the table to one row on a phone; let the page scroll instead
        className={cn('min-h-[32rem] transition-opacity', isStale && 'opacity-60 delay-150')}
      >
        <DataTableToolbar table={table} />
      </DataTable>
    </div>
  );
}
