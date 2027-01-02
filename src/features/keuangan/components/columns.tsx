'use client';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDate, formatRupiah } from '@/lib/format';
import { BUKU, type BarisTransaksi, type Buku } from '../api/types';
import { CellAction } from './cell-action';

type Kolom = ColumnDef<DataTableFeatures, BarisTransaksi>;

const kolomJenis: Kolom = {
  id: 'jenis',
  accessorKey: 'jenis',
  enableSorting: false,
  header: ({ column }) => <DataTableColumnHeader column={column} label='Jenis' />,
  cell: ({ row }) => (
    <Badge variant={row.original.jenis === BUKU.aset.jenis[0].value ? 'default' : 'secondary'}>
      {BUKU.aset.jenis.find((j) => j.value === row.original.jenis)?.label}
    </Badge>
  ),
  enableColumnFilter: true,
  meta: {
    label: 'Jenis',
    variant: 'multiSelect' as const,
    options: BUKU.aset.jenis
  }
};

const kolomRincian = (buku: Buku): Kolom[] => [
  {
    accessorKey: 'pihak',
    size: 190,
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} label={BUKU[buku].pihak ?? ''} />
    ),
    cell: ({ row }) => (
      <div className='flex min-w-28 flex-col whitespace-normal'>
        <span>{row.original.pihak || '-'}</span>
        <span className='text-muted-foreground text-xs'>{row.original.metode}</span>
      </div>
    )
  },
  {
    accessorKey: 'nota',
    size: 90,
    enableSorting: false,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Nota' />,
    cell: ({ row }) =>
      row.original.nota ? (
        <a
          href={`/api/keuangan/nota/${row.original.nota}`}
          target='_blank'
          rel='noreferrer'
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <Icons.media /> Lihat
        </a>
      ) : (
        '-'
      )
  }
];

export const columnsFor = (buku: Buku): Kolom[] => [
  {
    accessorKey: 'tanggal',
    size: 150,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Tanggal' />,
    cell: ({ row }) => formatDate(row.original.tanggal)
  },
  {
    id: 'name',
    accessorKey: 'keterangan',
    // the sizes add up to 900px to fit a laptop; spare space goes mostly to the text columns
    size: 300,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Keterangan' />,
    cell: ({ row }) => (
      <div className='flex min-w-40 flex-col whitespace-normal'>
        <span className='font-medium'>{row.original.keterangan}</span>
        <span className='text-muted-foreground text-xs'>{row.original.kategori}</span>
      </div>
    ),
    meta: {
      label: 'Keterangan',
      placeholder: 'Cari keterangan...',
      variant: 'text' as const,
      icon: Icons.text
    },
    enableColumnFilter: true
  },
  ...(buku === 'aset' ? [kolomJenis] : kolomRincian(buku)),
  {
    accessorKey: 'jumlah',
    size: 120,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Jumlah' />,
    cell: ({ row }) => <span className='tabular-nums'>{formatRupiah(row.original.jumlah)}</span>
  },
  {
    id: 'actions',
    size: 50,
    cell: ({ row }) => <CellAction buku={buku} data={row.original} />
  }
];
