import PageContainer from '@/components/layout/page-container';
import {
  KpiTile,
  PembayaranTile,
  StokTile,
  SumberTile,
  TopProductsTile
} from '@/features/overview/components/overview-tiles';
import { getDashboard } from '@/features/overview/api/data';
import React from 'react';

// Bento grid: 1 column on phones, 2 on tablets, 4 on desktop. The four slots (revenue,
// order status, recent orders, items sold) stream in through parallel routes with their own
// skeletons; they share one read with the other tiles. grid-flow-dense packs tiles around
// the 2x2 revenue tile.
export default async function OverViewLayout({
  sales,
  pie_stats,
  bar_stats,
  area_stats
}: {
  sales: React.ReactNode;
  pie_stats: React.ReactNode;
  bar_stats: React.ReactNode;
  area_stats: React.ReactNode;
}) {
  const { uang, produksi, item, pembayaran, pesanan, sumber, stok, terlaris } =
    await getDashboard();

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Selamat datang</h2>
          <p className='text-muted-foreground text-sm'>Kondisi usaha Anda saat ini.</p>
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4'>
          <div className='md:col-span-2 lg:row-span-2'>{area_stats}</div>
          {uang ? (
            <>
              <KpiTile jenis='kas' data={uang.kas} />
              <KpiTile jenis='laba' data={uang.laba} />
            </>
          ) : (
            <>
              <KpiTile jenis='produksi' data={produksi} />
              <KpiTile jenis='item' data={item} />
            </>
          )}
          <PembayaranTile data={pembayaran} />
          <KpiTile jenis='pesanan' data={pesanan} bars />

          <SumberTile data={sumber} className='md:col-span-2' />
          <div>{pie_stats}</div>
          <div>{sales}</div>

          <div className='md:col-span-2'>{bar_stats}</div>
          <StokTile data={stok} />
          <TopProductsTile data={terlaris} />
        </div>
      </div>
    </PageContainer>
  );
}
