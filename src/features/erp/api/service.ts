import { apiClient } from '@/lib/api-client';
import type { Resource, Rows } from './types';

export const getRows = <R extends Resource>(resource: R) => apiClient<Rows[R][]>(`/${resource}`);

export const createRow = (resource: Resource, values: unknown) =>
  apiClient(`/${resource}`, { method: 'POST', body: JSON.stringify(values) });

export const updateRow = (resource: Resource, id: number, values: unknown) =>
  apiClient(`/${resource}/${id}`, { method: 'PATCH', body: JSON.stringify(values) });

export const deleteRow = (resource: Resource, id: number) =>
  apiClient(`/${resource}/${id}`, { method: 'DELETE' });
