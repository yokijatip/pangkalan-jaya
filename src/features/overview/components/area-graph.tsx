'use client';

import { Card, CardContent } from '@/components/ui/card';

import type { Dashboard } from '../dashboard';
import { RevenuePanel } from './widgets';

/** The overview's hero tile: revenue over 7 days, 30 days or 12 months. */
export function AreaGraph({ data }: { data: Dashboard['omzet'] }) {
  return (
    <Card className='from-chart-1/15 via-chart-1/5 to-card h-full bg-gradient-to-br'>
      <CardContent className='flex flex-1 flex-col'>
        <RevenuePanel data={data} size='hero' chartClassName='h-56 lg:h-[15.5rem]' />
      </CardContent>
    </Card>
  );
}
