'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Dashboard } from '../dashboard';
import { StatusDonut } from './widgets';

/** Open orders by status as a donut chart with a legend. */
export function PieGraph({ data }: { data: Dashboard['status'] }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Status pesanan</CardTitle>
        <CardDescription>Belum selesai</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <StatusDonut data={data} className='max-w-36' />
      </CardContent>
    </Card>
  );
}
