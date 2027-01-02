import { queryOptions } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Notifikasi } from '../notifikasi';

export const notifikasiQueries = {
  all: () => ['notifikasi'] as const,
  list: () =>
    queryOptions({
      queryKey: notifikasiQueries.all(),
      queryFn: () => apiClient<Notifikasi[]>('/notifikasi'),
      // stock and due dates also change from other screens and other people
      refetchInterval: 60_000
    })
};
