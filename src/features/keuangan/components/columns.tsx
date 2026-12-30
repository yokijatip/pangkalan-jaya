'use client';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDate, formatRupiah } from '@/lib/format';
import { BUKU, type Buku, type Transaksi } from '../api/types';
import { CellAction } from './cell-action';

export const columnsFor = (buku: Buku): ColumnDef<DataTableFeatures, Transaksi>[] => [
  {
    accessorKey: 'tanggal',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Tanggal' />,
    cell: ({ row }) => formatDate(row.original.tanggal)
  },
  {
    id: 'name',
    accessorKey: 'keterangan',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Keterangan' />,
    cell: ({ row }) => (
      <div className='flex flex-col'>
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
  {
    id: 'jenis',
    accessorKey: 'jenis',
    enableSorting: false,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Jenis' />,
    cell: ({ row }) => (
      <Badge variant={row.original.jenis === BUKU[buku].jenis[0].value ? 'default' : 'secondary'}>
        {BUKU[buku].jenis.find((j) => j.value === row.original.jenis)?.label}
      </Badge>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Jenis',
      variant: 'multiSelect' as const,
      options: BUKU[buku].jenis
    }
  },
  {
    accessorKey: 'jumlah',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Jumlah' />,
    cell: ({ row }) => <span className='tabular-nums'>{formatRupiah(row.original.jumlah)}</span>
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction buku={buku} data={row.original} />
  }
];
