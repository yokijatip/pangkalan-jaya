'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import ProductForm from './product-form';
import { productQueries } from '../api/queries';

export default function ProductViewPage({ productId }: { productId?: number }) {
  if (productId === undefined) {
    return <ProductForm initialData={null} pageTitle='Tambah Produk' />;
  }

  return <EditProductView productId={productId} />;
}

function EditProductView({ productId }: { productId: number }) {
  const { data } = useSuspenseQuery(productQueries.detail(productId));

  if (!data) notFound();

  return <ProductForm initialData={data} pageTitle='Ubah Produk' />;
}
