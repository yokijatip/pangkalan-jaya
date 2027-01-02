import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query';
import { notifikasiQueries } from '@/features/notifications/api/queries';
import { transaksiQueries } from '@/features/keuangan/api/queries';
import { productQueries } from '@/features/products/api/queries';
import { createOrder, deleteOrder, getOrders, updateOrder } from './service';
import type { OrderFilters, OrderFormValues } from './types';

export const orderQueries = {
  all: () => ['orders'] as const,
  list: (filters: OrderFilters) =>
    queryOptions({
      queryKey: [...orderQueries.all(), 'list', filters] as const,
      queryFn: () => getOrders(filters)
    })
};

/** An order also moves money and stock, so those lists reload with it. */
export const refreshOrders = (queryClient: QueryClient) =>
  Promise.all(
    [orderQueries.all(), transaksiQueries.all(), productQueries.all(), notifikasiQueries.all()].map(
      (queryKey) => queryClient.invalidateQueries({ queryKey })
    )
  );

export const orderMutations = {
  create: () =>
    mutationOptions({
      mutationFn: (data: OrderFormValues) => createOrder(data)
    }),
  update: () =>
    mutationOptions({
      mutationFn: ({ id, values }: { id: number; values: OrderFormValues }) =>
        updateOrder(id, values)
    }),
  delete: () =>
    mutationOptions({
      mutationFn: (id: number) => deleteOrder(id)
    })
};
