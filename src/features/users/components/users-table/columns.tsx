'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import type { User } from '../../api/types';
import type { ColumnDef } from '@tanstack/react-table';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatRupiah } from '@/lib/format';
import { Icons } from '@/components/icons';
import { CellAction } from './cell-action';
import { ROLE_OPTIONS } from './options';

export const columns: ColumnDef<DataTableFeatures, User>[] = [
  {
    id: 'name',
    accessorKey: 'nama',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Nama' />,
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>{row.original.nama}</span>
        <span className='text-muted-foreground text-xs'>{row.original.email}</span>
      </div>
    ),
    meta: {
      label: 'Nama',
      placeholder: 'Cari karyawan...',
      variant: 'text' as const,
      icon: Icons.text
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'telepon',
    header: 'TELEPON',
    cell: ({ row }) => row.original.telepon || '-'
  },
  {
    id: 'role',
    accessorKey: 'peran',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Peran' />,
    cell: ({ row }) => (
      <Badge variant='outline' className='capitalize'>
        {row.original.peran}
      </Badge>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Peran',
      variant: 'multiSelect' as const,
      options: ROLE_OPTIONS
    }
  },
  {
    id: 'gaji',
    header: 'GAJI',
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='tabular-nums'>{formatRupiah(row.original.gaji)}</span>
        <span className='text-muted-foreground text-xs capitalize'>{row.original.tipe_gaji}</span>
      </div>
    )
  },
  {
    id: 'status',
    header: 'STATUS',
    cell: ({ row }) =>
      row.original.peran === 'nonaktif' ? (
        <Badge variant='secondary'>Nonaktif</Badge>
      ) : (
        <Badge>Aktif</Badge>
      )
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
