import { apiClient, toSearchParams } from '@/lib/api-client';
import { unggahFoto } from '@/lib/supabase/upload';
import type { Product, ProductFilters, ProductMutationPayload, ProductsResponse } from './types';

async function withFoto({ image: [file], ...values }: ProductMutationPayload) {
  return file ? { ...values, foto: await unggahFoto('produk', file) } : values;
}

export async function getProducts(filters: ProductFilters): Promise<ProductsResponse> {
  return apiClient<ProductsResponse>(`/products?${toSearchParams(filters)}`);
}

export async function getProductById(id: number): Promise<Product | null> {
  return apiClient<Product | null>(`/products/${id}`);
}

export async function createProduct(data: ProductMutationPayload) {
  return apiClient('/products', { method: 'POST', body: JSON.stringify(await withFoto(data)) });
}

export async function updateProduct(id: number, data: ProductMutationPayload) {
  return apiClient(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(await withFoto(data))
  });
}

export async function deleteProduct(id: number) {
  return apiClient(`/products/${id}`, { method: 'DELETE' });
}
