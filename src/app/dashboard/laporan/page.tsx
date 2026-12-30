import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { hitungLaporan, type ReportOrder } from '@/features/erp/report';
import { getRole } from '@/features/erp/server';
import { formatRupiah } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Laporan' };

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  if ((await getRole()) !== 'pemilik') notFound();

  const { bulan: query } = await searchParams;
  // shortcut: month boundaries are WIB; make configurable if the shop is in another zone.
  const now = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 7);
  const bulan = query && /^\d{4}-(0[1-9]|1[0-2])$/.test(query) ? query : now;
  const [year, month] = bulan.split('-').map(Number);
  const next = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);

  const db = await createClient();
  const [orders, costs] = await Promise.all([
    db
      .from('pesanan')
      .select('dibayar, pesanan_item(jumlah, harga, item_modal(modal_per_lembar))')
      .gte('dibuat_pada', `${bulan}-01T00:00:00+07:00`)
      .lt('dibuat_pada', `${next}T00:00:00+07:00`),
    db
      .from('biaya')
      .select('jumlah')
      .eq('jenis', 'keluar')
      .gte('tanggal', `${bulan}-01`)
      .lt('tanggal', next)
  ]);
  if (orders.error || costs.error) throw orders.error ?? costs.error;

  const r = hitungLaporan(orders.data as unknown as ReportOrder[], costs.data);
  const rows = [
    ['Omzet', r.omzet],
    ['Modal bahan', r.modal],
    ['Biaya lain', r.biaya],
    ['Untung', r.untung],
    ['Belum dibayar', r.piutang]
  ] as const;

  return (
    <PageContainer pageTitle='Laporan' pageDescription='Ringkasan per bulan.'>
      <form className='mb-4 flex gap-2'>
        <Input type='month' name='bulan' defaultValue={bulan} aria-label='Bulan' className='w-48' />
        <Button type='submit'>Tampilkan</Button>
      </form>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {rows.map(([label, value]) => (
          <Card key={label}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className='text-2xl tabular-nums'>{formatRupiah(value)}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
}
