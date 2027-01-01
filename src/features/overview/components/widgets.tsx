'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  XAxis
} from 'recharts';

import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Dashboard } from '../dashboard';

export type Range = keyof Dashboard['omzet'];

const statusConfig = {
  jumlah: { label: 'Pesanan' },
  baru: { label: 'Baru', color: 'var(--chart-1)' },
  diproses: { label: 'Diproses', color: 'var(--chart-2)' },
  siap: { label: 'Siap', color: 'var(--chart-3)' },
  dikirim: { label: 'Dikirim', color: 'var(--chart-4)' }
} satisfies ChartConfig;

const weeklyConfig = {
  katalog: { label: 'Katalog', color: 'var(--chart-1)' },
  custom: { label: 'Custom', color: 'var(--chart-2)' }
} satisfies ChartConfig;

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

// ---------- small pieces ----------

export function Delta({ value, className }: { value: number; className?: string }) {
  const up = value >= 0;
  return (
    <Badge
      variant='outline'
      className={cn('gap-1 tabular-nums', !up && 'text-destructive', className)}
    >
      {up ? <Icons.trendingUp /> : <Icons.trendingDown />}
      {up ? '+' : ''}
      {value}%
    </Badge>
  );
}

export function IconChip({
  icon: Icon,
  className
}: {
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg',
        className
      )}
    >
      <Icon className='size-4' />
    </span>
  );
}

const sparkConfig = { v: { label: 'Value', color: 'var(--chart-1)' } } satisfies ChartConfig;

export function Sparkline({
  data,
  type = 'area',
  className
}: {
  data: number[];
  type?: 'area' | 'bar';
  className?: string;
}) {
  const points = data.map((v, i) => ({ i, v }));
  const id = `spark-${data.join('-').slice(0, 24)}`;
  return (
    <ChartContainer config={sparkConfig} className={cn('aspect-auto h-10 w-full', className)}>
      {type === 'bar' ? (
        // Past periods faded, the current one in full colour: two series on one stack,
        // each zero where the other has the value
        <BarChart
          data={points.map(({ i, v }) => ({
            i,
            past: i < points.length - 1 ? v : 0,
            now: i === points.length - 1 ? v : 0
          }))}
          margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
        >
          <Bar dataKey='past' stackId='v' fill='var(--color-v)' fillOpacity={0.35} radius={2} />
          <Bar dataKey='now' stackId='v' fill='var(--color-v)' radius={2} />
        </BarChart>
      ) : (
        <AreaChart data={points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor='var(--color-v)' stopOpacity={0.35} />
              <stop offset='100%' stopColor='var(--color-v)' stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            dataKey='v'
            type='monotone'
            stroke='var(--color-v)'
            strokeWidth={2}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </ChartContainer>
  );
}

const revenueConfig = {
  revenue: { label: 'Omzet', color: 'var(--chart-1)' }
} satisfies ChartConfig;

export function RangeToggle({
  value,
  onChange,
  className
}: {
  value: Range;
  onChange: (range: Range) => void;
  className?: string;
}) {
  return (
    <ToggleGroup
      variant='outline'
      size='sm'
      spacing={0}
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as Range)}
      className={className}
    >
      <ToggleGroupItem value='7d'>7 hari</ToggleGroupItem>
      <ToggleGroupItem value='30d'>30 hari</ToggleGroupItem>
      <ToggleGroupItem value='12m'>12 bulan</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function RevenueChart({
  data,
  className,
  axis = true
}: {
  data: Dashboard['omzet'][Range]['data'];
  className?: string;
  axis?: boolean;
}) {
  return (
    <ChartContainer config={revenueConfig} className={cn('aspect-auto w-full', className)}>
      <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
        <defs>
          <linearGradient id='lab-revenue' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='var(--color-revenue)' stopOpacity={0.4} />
            <stop offset='100%' stopColor='var(--color-revenue)' stopOpacity={0} />
          </linearGradient>
        </defs>
        {axis && <CartesianGrid vertical={false} strokeDasharray='3 3' />}
        {axis && (
          <XAxis dataKey='label' tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        )}
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator='line' />} />
        <Area
          dataKey='revenue'
          type='monotone'
          stroke='var(--color-revenue)'
          strokeWidth={2}
          fill='url(#lab-revenue)'
        />
      </AreaChart>
    </ChartContainer>
  );
}

/** Revenue headline + range toggle + chart, sharing one range state. */
export function RevenuePanel({
  data,
  chartClassName,
  size = 'default',
  axis = true
}: {
  data: Dashboard['omzet'];
  chartClassName?: string;
  size?: 'default' | 'hero';
  axis?: boolean;
}) {
  const [range, setRange] = useState<Range>('12m');
  const { total, delta, data: points } = data[range];
  return (
    <div className='flex flex-1 flex-col gap-4'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='flex flex-col gap-1'>
          <span className='text-muted-foreground text-sm'>Omzet</span>
          <div className='flex flex-wrap items-center gap-2'>
            <span
              className={cn(
                'font-semibold tracking-tight tabular-nums',
                size === 'hero' ? 'text-4xl md:text-5xl' : 'text-3xl'
              )}
            >
              {formatRupiah(total)}
            </span>
            {delta !== null && <Delta value={delta} />}
          </div>
        </div>
        <RangeToggle value={range} onChange={setRange} />
      </div>
      <RevenueChart data={points} className={chartClassName} axis={axis} />
    </div>
  );
}

export function GoalRing({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('relative mx-auto aspect-square w-full max-w-40', className)}>
      <ChartContainer
        config={{ goal: { label: 'Dibayar', color: 'var(--chart-1)' } }}
        className='aspect-square w-full'
      >
        <RadialBarChart
          data={[{ goal: value, fill: 'var(--color-goal)' }]}
          innerRadius='78%'
          outerRadius='100%'
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type='number' domain={[0, 100]} tick={false} />
          <RadialBar dataKey='goal' background={{ fill: 'var(--muted)' }} cornerRadius={99} />
        </RadialBarChart>
      </ChartContainer>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <span className='text-2xl font-semibold tabular-nums'>{value}%</span>
        <span className='text-muted-foreground text-xs'>dibayar</span>
      </div>
    </div>
  );
}

export function ChannelBars({
  data
}: {
  data: { name: string; value: number; visitors: string }[];
}) {
  const max = Math.max(1, ...data.map((c) => c.value));
  return (
    <ul className='flex flex-col gap-3'>
      {data.map((c) => (
        <li key={c.name} className='flex flex-col gap-1.5'>
          <div className='flex items-center justify-between text-sm'>
            <span>{c.name}</span>
            <span className='text-muted-foreground tabular-nums'>
              {c.visitors} · {c.value}%
            </span>
          </div>
          <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
            <div
              className='bg-chart-1 h-full rounded-full'
              style={{ width: `${(c.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

const Kosong = () => <p className='text-muted-foreground text-sm'>Belum ada data.</p>;

export function StatusDonut({
  data,
  className
}: {
  data: Dashboard['status'];
  className?: string;
}) {
  const total = data.reduce((sum, d) => sum + d.jumlah, 0);
  return (
    <div className='flex flex-col gap-4'>
      <div className={cn('relative mx-auto aspect-square w-full max-w-44', className)}>
        <ChartContainer config={statusConfig} className='aspect-square w-full'>
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey='status' hideLabel />} />
            <Pie
              data={data
                .filter((d) => d.jumlah > 0)
                .map((d) => ({ ...d, fill: `var(--color-${d.status})` }))}
              dataKey='jumlah'
              nameKey='status'
              innerRadius='68%'
              outerRadius='100%'
              paddingAngle={3}
              cornerRadius={6}
              stroke='none'
            />
          </PieChart>
        </ChartContainer>
        <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
          <span className='text-xl font-semibold tabular-nums'>{total}</span>
          <span className='text-muted-foreground text-xs'>aktif</span>
        </div>
      </div>
      <ul className='grid grid-cols-4 gap-2 text-xs'>
        {data.map((d) => (
          <li key={d.status} className='flex flex-col items-center gap-0.5'>
            <span className='flex items-center gap-1.5 capitalize'>
              <span
                className='size-2 rounded-full'
                style={{ background: statusConfig[d.status].color }}
              />
              {d.status}
            </span>
            <span className='text-muted-foreground tabular-nums'>{d.jumlah}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WeeklyBars({
  data,
  className
}: {
  data: Dashboard['mingguan'];
  className?: string;
}) {
  return (
    <ChartContainer config={weeklyConfig} className={cn('aspect-auto w-full', className)}>
      <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray='3 3' />
        <XAxis dataKey='day' tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator='dashed' />} />
        <Bar dataKey='custom' stackId='a' fill='var(--color-custom)' radius={[0, 0, 4, 4]} />
        <Bar dataKey='katalog' stackId='a' fill='var(--color-katalog)' radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

export function SalesList({ data }: { data: Dashboard['terbaru'] }) {
  if (!data.length) return <Kosong />;
  return (
    <ul className='flex flex-col gap-4'>
      {data.map((s) => (
        <li key={s.id} className='flex items-center gap-3'>
          <Avatar className='size-9'>
            <AvatarFallback className='text-xs'>{initials(s.pembeli)}</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-sm font-medium'>{s.pembeli}</span>
            <span className='text-muted-foreground truncate text-xs capitalize'>
              #{s.id} · {s.status}
            </span>
          </div>
          <span className='text-sm font-medium tabular-nums'>{formatRupiah(s.nilai)}</span>
        </li>
      ))}
    </ul>
  );
}

export function StokProduk({ data }: { data: { nama: string; stok: number }[] }) {
  if (!data.length) return <Kosong />;
  return (
    <ul className='flex flex-col gap-3.5'>
      {data.map((b) => (
        <li key={b.nama} className='flex items-center gap-3'>
          <IconChip icon={Icons.product} className='bg-muted text-foreground size-7' />
          <span className='min-w-0 flex-1 truncate text-sm'>{b.nama}</span>
          <span className='text-muted-foreground shrink-0 text-xs'>
            {b.stok > 0 ? `sisa ${b.stok.toLocaleString('id-ID')}` : 'habis'}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TopProducts({ data }: { data: Dashboard['terlaris'] }) {
  if (!data.length) return <Kosong />;
  return (
    <ul className='flex flex-col gap-3'>
      {data.map((p, i) => (
        <li key={p.name} className='flex items-center gap-3'>
          <span className='text-muted-foreground w-4 text-xs tabular-nums'>{i + 1}</span>
          <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
            <div className='flex items-center justify-between gap-2 text-sm'>
              <span className='truncate'>{p.name}</span>
              <span className='text-muted-foreground tabular-nums'>
                {p.sold.toLocaleString('id-ID')}
              </span>
            </div>
            <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
              <div className='bg-chart-2 h-full rounded-full' style={{ width: `${p.share}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
