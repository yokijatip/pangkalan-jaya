import type { Motif } from '@/features/erp/api/types';
import type { ProductFormValues } from '../schemas/product';

/** Stored in the motif table, so orders and production use the same rows. */
export type Product = Motif & {
  deskripsi: string;
  /** File name in the public `produk` storage bucket. */
  foto: string | null;
  kategori_id: number | null;
};

export type ProductFilters = {
  page?: number;
  limit?: number;
  categories?: string;
  search?: string;
  sort?: string;
};

export type ProductsResponse = { total_products: number; products: Product[] };

export type ProductMutationPayload = ProductFormValues;

export const fotoUrl = (foto: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/produk/${foto}`;
