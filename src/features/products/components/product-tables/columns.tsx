'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import type { Kategori } from '@/features/erp/api/types';
import { formatRupiah } from '@/lib/format';
import { fotoUrl, type Product } from '../../api/types';
import type { ColumnDef } from '@tanstack/react-table';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { Icons } from '@/components/icons';
import Image from 'next/image';
import Link from 'next/link';
import { CellAction } from './cell-action';
import { PhotoPreview } from '../photo-preview';

export const columnsFor = (kategori: Kategori[]): ColumnDef<DataTableFeatures, Product>[] => [
  {
    accessorKey: 'foto',
    header: 'FOTO',
    cell: ({ row }) => (
      <div className='bg-muted relative flex size-16 items-center justify-center rounded-lg'>
        {row.original.foto ? (
          <PhotoPreview src={fotoUrl(row.original.foto)} alt={row.original.nama}>
            <Image
              src={fotoUrl(row.original.foto)}
              alt={row.original.nama}
              fill
              sizes='64px'
              className='rounded-lg object-cover'
            />
          </PhotoPreview>
        ) : (
          <Icons.media className='text-muted-foreground size-4' />
        )}
      </div>
    )
  },
  {
    id: 'name',
    accessorKey: 'nama',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Nama' />,
    cell: ({ row }) => (
      <Link
        href={`/dashboard/product/${row.original.id}`}
        className='font-medium underline-offset-4 hover:underline'
      >
        {row.original.nama}
      </Link>
    ),
    meta: {
      label: 'Nama',
      placeholder: 'Cari produk...',
      variant: 'text' as const,
      icon: Icons.text
    },
    enableColumnFilter: true
  },
  {
    id: 'category',
    accessorKey: 'kategori_id',
    enableSorting: false,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Kategori' />,
    cell: ({ row }) => (
      <Badge variant='outline'>{row.original.kategori?.nama ?? 'Tanpa kategori'}</Badge>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Kategori',
      variant: 'multiSelect' as const,
      options: kategori.map((k) => ({ value: String(k.id), label: k.nama }))
    }
  },
  {
    accessorKey: 'harga',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Harga' />,
    cell: ({ row }) => <span className='tabular-nums'>{formatRupiah(row.original.harga)}</span>
  },
  {
    accessorKey: 'stok',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Stok' />,
    cell: ({ row }) => <span className='tabular-nums'>{row.original.stok}</span>
  },
  {
    accessorKey: 'deskripsi',
    header: 'DESKRIPSI',
    cell: ({ row }) => <div className='max-w-xs truncate'>{row.original.deskripsi || '-'}</div>
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
