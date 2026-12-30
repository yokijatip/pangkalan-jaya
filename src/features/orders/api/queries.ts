import { mutationOptions, queryOptions } from '@tanstack/react-query';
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
