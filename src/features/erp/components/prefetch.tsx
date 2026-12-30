import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { getQueryClient } from '@/lib/query-client';
import { list } from '../api/data';
import { erpQueries } from '../api/queries';
import type { Resource } from '../api/types';

export function Prefetch({
  resources,
  children
}: {
  resources: Resource[];
  children: React.ReactNode;
}) {
  const queryClient = getQueryClient();
  for (const resource of resources) {
    void queryClient
      .query({ ...erpQueries.list(resource), queryFn: () => list(resource) })
      .catch(noop);
  }
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<Skeleton className='h-64 w-full' />}>{children}</Suspense>
    </HydrationBoundary>
  );
}
