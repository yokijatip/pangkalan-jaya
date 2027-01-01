'use client';

import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { KpiCard } from '@/features/overview/components/overview-tiles';
import { ChannelBars, IconChip } from '@/features/overview/components/widgets';
import { formatDate, formatRupiah } from '@/lib/format';
import type { Transaksi } from '../api/types';
import type { Ringkasan } from '../ringkasan';

const arusConfig = {
  masuk: { label: 'Pemasukan', color: 'var(--chart-1)' },
  keluar: { label: 'Pengeluaran', color: 'var(--chart-2)' }
} satisfies ChartConfig;

const namaBulan = (key: string) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString('id-ID', { month: 'short', timeZone: 'UTC' });

function Kategori({ data }: { data: Ringkasan['pengeluaran'] }) {
  if (!data.length) return <p className='text-muted-foreground text-sm'>Belum ada data.</p>;
  return (
    <ChannelBars
      data={data.map((d) => ({ name: d.name, value: d.persen, visitors: formatRupiah(d.value) }))}
    />
  );
}

export function RingkasanView({ data, terbaru }: { data: Ringkasan; terbaru: Transaksi[] }) {
  return (
    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4'>
      <Card className='from-chart-1/15 via-chart-1/5 to-card bg-gradient-to-br md:col-span-2 lg:row-span-2'>
        <CardContent className='flex flex-1 flex-col gap-4'>
          <div className='flex flex-col gap-1'>
            <span className='text-muted-foreground text-sm'>Saldo kas</span>
            <span className='text-4xl font-semibold tracking-tight tabular-nums'>
              {formatRupiah(data.kas)}
            </span>
          </div>
          <ChartContainer config={arusConfig} className='aspect-auto h-56 w-full lg:h-[15.5rem]'>
            <BarChart data={data.arus.map((b) => ({ ...b, label: namaBulan(b.key) }))}>
              <CartesianGrid vertical={false} strokeDasharray='3 3' />
              <XAxis dataKey='label' tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator='dashed' />} />
              <Bar dataKey='masuk' fill='var(--color-masuk)' radius={4} />
              <Bar dataKey='keluar' fill='var(--color-keluar)' radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <KpiCard
        kpi={{
          label: 'Pemasukan',
          value: formatRupiah(data.masuk.value),
          hint: 'bulan ini',
          icon: Icons.trendingUp,
          delta: data.masuk.delta,
          spark: data.masuk.spark
        }}
      />
      <KpiCard
        kpi={{
          label: 'Pengeluaran',
          value: formatRupiah(data.keluar.value),
          hint: 'bulan ini',
          icon: Icons.trendingDown,
          delta: data.keluar.delta,
          spark: data.keluar.spark
        }}
      />
      <KpiCard
        kpi={{
          label: 'Modal disetor',
          value: formatRupiah(data.modal),
          hint: 'modal dikurangi prive',
          icon: Icons.billing
        }}
      />
      <KpiCard
        kpi={{
          label: 'Laba bersih',
          value: formatRupiah(data.laba),
          hint: 'bulan ini',
          icon: Icons.check
        }}
      />
      <KpiCard
        kpi={{
          label: 'Total aset',
          value: formatRupiah(data.aset),
          hint: 'harta usaha',
          icon: Icons.product
        }}
      />
      <KpiCard
        kpi={{
          label: 'Kekayaan bersih',
          value: formatRupiah(data.bersih),
          hint: 'kas + aset + piutang - utang',
          icon: Icons.creditCard
        }}
      />
      <KpiCard
        kpi={{
          label: 'Utang',
          value: formatRupiah(data.hutang),
          hint: 'harus dibayar',
          icon: Icons.warning
        }}
      />
      <KpiCard
        kpi={{
          label: 'Piutang',
          value: formatRupiah(data.piutang),
          hint: 'termasuk sisa bayar pesanan',
          icon: Icons.clock
        }}
      />

      <Card className='md:col-span-2'>
        <CardHeader>
          <CardTitle>Pengeluaran per kategori</CardTitle>
          <CardDescription>Bulan ini</CardDescription>
        </CardHeader>
        <CardContent>
          <Kategori data={data.pengeluaran} />
        </CardContent>
      </Card>
      <Card className='md:col-span-2'>
        <CardHeader>
          <CardTitle>Komposisi aset</CardTitle>
          <CardDescription>Per kategori</CardDescription>
        </CardHeader>
        <CardContent>
          <Kategori data={data.komposisiAset} />
        </CardContent>
      </Card>
      <Card className='md:col-span-2 lg:col-span-4'>
        <CardHeader>
          <CardTitle>Transaksi terbaru</CardTitle>
          <CardDescription>5 terakhir</CardDescription>
          <CardAction>
            {['Pemasukan', 'Pengeluaran'].map((judul) => (
              <Link
                key={judul}
                href={`/dashboard/keuangan/${judul.toLowerCase()}`}
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                {judul}
                <Icons.arrowRight />
              </Link>
            ))}
          </CardAction>
        </CardHeader>
        <CardContent>
          {terbaru.length === 0 && <p className='text-muted-foreground text-sm'>Belum ada data.</p>}
          <ul className='flex flex-col gap-3.5'>
            {terbaru.map((t) => (
              <li key={t.id} className='flex items-center gap-3'>
                <IconChip
                  icon={t.jenis === 'masuk' ? Icons.trendingUp : Icons.trendingDown}
                  className='bg-muted text-foreground size-7'
                />
                <div className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate text-sm font-medium'>{t.keterangan}</span>
                  <span className='text-muted-foreground text-xs'>
                    {formatDate(t.tanggal)} · {t.kategori}
                  </span>
                </div>
                <span className='text-sm font-medium tabular-nums'>
                  {t.jenis === 'masuk' ? '+' : '-'}
                  {formatRupiah(t.jumlah)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
