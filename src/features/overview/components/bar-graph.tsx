'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Dashboard } from '../dashboard';
import { WeeklyBars } from './widgets';

/** Items sold per day, catalogue vs custom, as a stacked bar chart. */
export function BarGraph({ data }: { data: Dashboard['mingguan'] }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Item terjual</CardTitle>
        <CardDescription>Katalog dan custom, 7 hari terakhir</CardDescription>
      </CardHeader>
      <CardContent>
        <WeeklyBars data={data} className='h-44' />
      </CardContent>
    </Card>
  );
}
