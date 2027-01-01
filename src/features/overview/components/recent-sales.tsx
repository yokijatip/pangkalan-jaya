'use client';

import { Icons } from '@/components/icons';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

import type { Dashboard } from '../dashboard';
import { SalesList } from './widgets';

export function RecentSales({ data, bulanIni }: { data: Dashboard['terbaru']; bulanIni: number }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Pesanan terbaru</CardTitle>
        <CardDescription>{bulanIni} pesanan bulan ini</CardDescription>
        <CardAction>
          <Link
            href='/dashboard/pesanan'
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            Semua
            <Icons.arrowRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <SalesList data={data} />
      </CardContent>
    </Card>
  );
}
