'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icons } from '@/components/icons';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { useRole } from '@/features/erp/role';
import { formatRupiah } from '@/lib/format';
import { productQueries } from '../api/queries';
import { fotoUrl } from '../api/types';
import { PhotoPreview } from './photo-preview';

export default function ProductDetail({ productId }: { productId: number }) {
  const { data: product } = useSuspenseQuery(productQueries.detail(productId));
  const owner = useRole() === 'pemilik';

  if (!product) notFound();

  return (
    <Card className='mx-auto w-full max-w-3xl'>
      <CardHeader>
        <CardTitle className='text-left text-2xl font-bold'>{product.nama}</CardTitle>
        <CardDescription>
          <Badge variant='outline'>{product.kategori?.nama ?? 'Tanpa kategori'}</Badge>
        </CardDescription>
        <CardAction className='flex gap-2'>
          <Link href='/dashboard/product' className={buttonVariants({ variant: 'outline' })}>
            Kembali
          </Link>
          {owner && (
            <Link href={`/dashboard/product/${product.id}/edit`} className={buttonVariants()}>
              <Icons.edit className='mr-2 h-4 w-4' /> Ubah
            </Link>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className='grid gap-6 md:grid-cols-2'>
        <AspectRatio
          ratio={1}
          className='bg-muted flex items-center justify-center overflow-hidden rounded-lg'
        >
          {product.foto ? (
            <PhotoPreview src={fotoUrl(product.foto)} alt={product.nama}>
              <Image
                src={fotoUrl(product.foto)}
                alt={product.nama}
                fill
                sizes='(min-width: 768px) 360px, 100vw'
                className='object-cover'
              />
            </PhotoPreview>
          ) : (
            <Icons.media className='text-muted-foreground size-8' />
          )}
        </AspectRatio>
        <dl className='space-y-4'>
          <div>
            <dt className='text-muted-foreground text-sm'>Harga</dt>
            <dd className='text-2xl font-semibold tabular-nums'>{formatRupiah(product.harga)}</dd>
          </div>
          <div>
            <dt className='text-muted-foreground text-sm'>Stok</dt>
            <dd className='tabular-nums'>{product.stok}</dd>
          </div>
          <div>
            <dt className='text-muted-foreground text-sm'>Deskripsi</dt>
            <dd className='whitespace-pre-line'>{product.deskripsi || '-'}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
