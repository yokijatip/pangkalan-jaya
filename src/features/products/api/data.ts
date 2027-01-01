import 'server-only';
import { create, remove, update } from '@/features/erp/api/data';
import { createClient } from '@/lib/supabase/server';
import { productSchema } from '../schemas/product';
import type { Product, ProductFilters, ProductsResponse } from './types';

const COLUMNS = 'id, nama, harga, stok, deskripsi, foto, kategori_id, kategori(nama)';

const SORTABLE: Record<string, string> = { name: 'nama', harga: 'harga', stok: 'stok' };

export async function getProducts({
  page = 1,
  limit = 10,
  categories,
  search,
  sort
}: ProductFilters): Promise<ProductsResponse> {
  const db = await createClient();
  let query = db.from('motif').select(COLUMNS, { count: 'exact' });
  if (search) query = query.ilike('nama', `%${search}%`);
  if (categories) query = query.in('kategori_id', categories.split(','));
  const [by] = sort ? (JSON.parse(sort) as { id: string; desc: boolean }[]) : [];
  const column = SORTABLE[by?.id ?? ''];
  if (column) query = query.order(column, { ascending: !by.desc });
  const { data, count, error } = await query
    .order('id', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);
  if (error) throw new Error(error.message);
  return { total_products: count ?? 0, products: data as unknown as Product[] };
}

export async function getProductById(id: number): Promise<Product | null> {
  if (!Number.isSafeInteger(id)) return null;
  const db = await createClient();
  const { data, error } = await db.from('motif').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as unknown as Product | null;
}

export async function createProduct(payload: unknown) {
  await create('motif', productSchema.parse(payload));
}

// shortcut: a replaced or deleted product leaves its old photo in storage; clean up when it adds up.
export async function updateProduct(id: number, payload: unknown) {
  await update('motif', id, productSchema.parse(payload));
}

export async function deleteProduct(id: number) {
  await remove('motif', id);
}
