'use client';

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

import type { Dashboard } from '../dashboard';
import {
  ChannelBars,
  Delta,
  GoalRing,
  IconChip,
  Sparkline,
  StokProduk,
  TopProducts
} from './widgets';

// The overview tiles that render straight away. The four streamed ones (revenue, items
// sold, order status, recent orders) live in area-graph, bar-graph, pie-graph and recent-sales.

export function KpiCard({
  kpi,
  bars,
  className
}: {
  kpi: {
    label: string;
    value: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    delta?: number | null;
    spark?: number[];
    /** The amount behind `value`, for money that can be a surplus (green) or a shortfall (red) */
    surplus?: number;
  };
  /** Bars fill the tile under the number instead of a small sparkline beside it */
  bars?: boolean;
  className?: string;
}) {
  const angka = cn(
    'text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums',
    kpi.surplus! > 0 && 'text-success',
    kpi.surplus! < 0 && 'text-destructive'
  );

  const minus = kpi.surplus! < 0;
  // a shortfall is spelled out and tinted, so it does not hinge on a thin "-" or on colour alone
  const hint = (
    <span
      className={cn('text-xs', minus ? 'text-destructive font-medium' : 'text-muted-foreground')}
    >
      {minus ? `Minus · ${kpi.hint}` : kpi.hint}
    </span>
  );

  return (
    <Card
      className={cn('justify-between', minus && 'bg-destructive/10 ring-destructive/60', className)}
    >
      <CardHeader>
        <CardDescription className='flex items-center gap-2'>
          <IconChip icon={kpi.icon} className='size-7' />
          {kpi.label}
        </CardDescription>
        {kpi.delta != null && (
          <CardAction>
            <Delta value={kpi.delta} />
          </CardAction>
        )}
      </CardHeader>
      {bars && kpi.spark ? (
        <CardContent className='flex flex-1 flex-col gap-3'>
          <div className='flex items-baseline gap-2'>
            <span className={angka}>{kpi.value}</span>
            {hint}
          </div>
          <Sparkline data={kpi.spark} type='bar' className='h-auto min-h-16 flex-1' />
        </CardContent>
      ) : (
        <CardContent className='flex items-end justify-between gap-4'>
          <div className='flex flex-col'>
            <span className={angka}>{kpi.value}</span>
            {hint}
          </div>
          {kpi.spark && <Sparkline data={kpi.spark} className='h-10 w-24 min-w-0' />}
        </CardContent>
      )}
    </Card>
  );
}

export function PembayaranTile({ data }: { data: Dashboard['pembayaran'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pembayaran</CardTitle>
        <CardDescription>Semua pesanan</CardDescription>
      </CardHeader>
      <CardContent className='flex items-center gap-4'>
        <GoalRing value={data.persen} className='max-w-24' />
        <p className='text-muted-foreground text-sm'>
          <span className='text-foreground font-medium'>{formatRupiah(data.sisa)}</span> belum
          dibayar.
        </p>
      </CardContent>
    </Card>
  );
}

export function SumberTile({ data, className }: { data: Dashboard['sumber']; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Sumber pesanan</CardTitle>
        <CardDescription>30 hari terakhir</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <ChannelBars data={data} />
      </CardContent>
    </Card>
  );
}

export function StokTile({ data }: { data: { nama: string; stok: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Stok produk</CardTitle>
        <CardDescription>Paling sedikit</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <StokProduk data={data} />
      </CardContent>
    </Card>
  );
}

export function TopProductsTile({ data }: { data: Dashboard['terlaris'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Produk terlaris</CardTitle>
        <CardDescription>Jumlah terjual bulan ini</CardDescription>
      </CardHeader>
      <CardContent>
        <TopProducts data={data} />
      </CardContent>
    </Card>
  );
}

type Tren = Dashboard['pesanan'];

/** The icons live here: a server layout cannot pass components to a client tile. */
const KPI = {
  kas: { label: 'Kas', hint: 'saldo saat ini', icon: Icons.creditCard, uang: true },
  laba: { label: 'Laba bersih', hint: 'bulan ini', icon: Icons.trendingUp, uang: true },
  produksi: { label: 'Produksi', hint: 'bulan ini', icon: Icons.kanban, uang: false },
  item: { label: 'Item terjual', hint: 'bulan ini', icon: Icons.product, uang: false },
  pesanan: { label: 'Pesanan', hint: 'bulan ini', icon: Icons.post, uang: false }
};

export function KpiTile({
  jenis,
  data,
  bars
}: {
  jenis: keyof typeof KPI;
  data: Tren;
  bars?: boolean;
}) {
  const { uang, ...kpi } = KPI[jenis];
  const value = uang ? formatRupiah(data.value) : data.value.toLocaleString('id-ID');
  const surplus = uang ? data.value : undefined;
  return <KpiCard kpi={{ ...kpi, ...data, value, surplus }} bars={bars} />;
}
