'use client';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { STATUS, total, type Motif } from '@/features/erp/api/types';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDate, formatRupiah } from '@/lib/format';
import type { Order } from '../api/types';
import { CellAction } from './cell-action';
import { namaProduk, options } from './options';
import { tanggalWib } from '@/features/overview/dashboard';
import { sisaHari } from '../nota';

/** Flags an unshipped order that is late or due within three days. */
function Tenggat({ order, today }: { order: Order; today: string }) {
  if (!order.tenggat) return <span className='text-muted-foreground'>-</span>;
  const sisa = sisaHari(order.tenggat, today);
  const belumKirim = !['dikirim', 'selesai'].includes(order.status);
  return (
    <div className='flex flex-col items-start gap-1'>
      <span className='whitespace-nowrap'>{formatDate(order.tenggat, { month: 'short' })}</span>
      {belumKirim && sisa <= 3 && (
        <Badge variant={sisa < 0 ? 'destructive' : 'secondary'}>
          {sisa < 0 ? `Terlambat ${-sisa} hari` : sisa === 0 ? 'Hari ini' : `${sisa} hari lagi`}
        </Badge>
      )}
    </div>
  );
}

export const columnsFor = (
  motif: Motif[],
  today = tanggalWib(new Date())
): ColumnDef<DataTableFeatures, Order>[] => [
  {
    id: 'name',
    accessorKey: 'pembeli',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Pembeli' />,
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>{row.original.pembeli}</span>
        <span className='text-muted-foreground text-xs capitalize'>
          #{row.original.id} · {row.original.sumber} ·{' '}
          {formatDate(row.original.dibuat_pada, { month: 'short' })}
        </span>
      </div>
    ),
    meta: {
      label: 'Pembeli',
      placeholder: 'Cari pembeli...',
      variant: 'text' as const,
      icon: Icons.text
    },
    enableColumnFilter: true
  },
  {
    id: 'item',
    header: 'ITEM',
    cell: ({ row }) => (
      <ul>
        {row.original.pesanan_item.map((i, n) => (
          <li key={n}>
            {i.jumlah} x {namaProduk(i.motif ?? { nama: 'Desain custom', kategori: i.kategori })}
            {i.desain_url && /^https?:/.test(i.desain_url) && (
              <a href={i.desain_url} target='_blank' rel='noreferrer' className='ml-1 underline'>
                desain
              </a>
            )}
          </li>
        ))}
      </ul>
    )
  },
  {
    id: 'total',
    accessorFn: (row) => total(row),
    header: ({ column }) => <DataTableColumnHeader column={column} label='Total' />,
    cell: ({ row }) => <span className='tabular-nums'>{formatRupiah(total(row.original))}</span>
  },
  {
    id: 'sisa',
    header: 'SISA BAYAR',
    cell: ({ row }) => {
      const sisa = total(row.original) - row.original.dibayar;
      return sisa > 0 ? (
        <span className='tabular-nums'>{formatRupiah(sisa)}</span>
      ) : (
        <Badge>Lunas</Badge>
      );
    }
  },
  {
    id: 'tenggat',
    accessorFn: (row) => row.tenggat ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Tenggat' />,
    cell: ({ row }) => <Tenggat order={row.original} today={today} />
  },
  {
    id: 'status',
    accessorKey: 'status',
    enableSorting: false,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Status' />,
    cell: ({ row }) => (
      <Badge variant='outline' className='capitalize'>
        {row.original.status}
      </Badge>
    ),
    enableColumnFilter: true,
    meta: { label: 'Status', variant: 'multiSelect' as const, options: options(STATUS) }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction motif={motif} data={row.original} />
  }
];
