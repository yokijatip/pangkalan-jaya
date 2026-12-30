import { apiClient, toSearchParams } from '@/lib/api-client';
import type { OrderFilters, OrderFormValues, OrdersResponse } from './types';

export async function getOrders(filters: OrderFilters): Promise<OrdersResponse> {
  return apiClient<OrdersResponse>(`/orders?${toSearchParams(filters)}`);
}

export async function createOrder(data: OrderFormValues) {
  return apiClient('/orders', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateOrder(id: number, data: OrderFormValues) {
  return apiClient(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteOrder(id: number) {
  return apiClient(`/orders/${id}`, { method: 'DELETE' });
}
