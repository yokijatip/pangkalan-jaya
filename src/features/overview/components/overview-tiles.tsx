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
  };
  /** Bars fill the tile under the number instead of a small sparkline beside it */
  bars?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn('justify-between', className)}>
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
            <span className='text-2xl font-semibold tracking-tight tabular-nums'>{kpi.value}</span>
            <span className='text-muted-foreground text-xs'>{kpi.hint}</span>
          </div>
          <Sparkline data={kpi.spark} type='bar' className='h-auto min-h-16 flex-1' />
        </CardContent>
      ) : (
        <CardContent className='flex items-end justify-between gap-4'>
          <div className='flex flex-col'>
            <span className='text-2xl font-semibold tracking-tight tabular-nums'>{kpi.value}</span>
            <span className='text-muted-foreground text-xs'>{kpi.hint}</span>
          </div>
          {kpi.spark && <Sparkline data={kpi.spark} className='h-10 w-24' />}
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
  return <KpiCard kpi={{ ...kpi, ...data, value }} bars={bars} />;
}
