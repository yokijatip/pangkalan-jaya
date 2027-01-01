import { apiClient, toSearchParams } from '@/lib/api-client';
import { createClient } from '@/lib/supabase/client';
import type { Product, ProductFilters, ProductMutationPayload, ProductsResponse } from './types';

/** Straight from the browser to storage; the bucket's policy only lets the owner upload. */
async function withFoto({ image: [file], ...values }: ProductMutationPayload) {
  if (!file) return values;
  const foto = `${Date.now()}.${file.type.split('/')[1]}`;
  const { error } = await createClient().storage.from('produk').upload(foto, file);
  if (error) throw new Error(`Foto gagal diunggah: ${error.message}`);
  return { ...values, foto };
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
