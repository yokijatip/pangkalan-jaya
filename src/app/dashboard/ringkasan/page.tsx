import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { list } from '@/features/erp/api/data';
import { STATUS, total } from '@/features/erp/api/types';
import { DataList } from '@/features/erp/components/data-list';
import { formatRupiah } from '@/lib/format';

export const metadata = { title: 'Ringkasan' };

export default async function Page() {
  const [orders, bahan] = await Promise.all([list('pesanan'), list('bahan')]);
  const open = orders.filter((o) => o.status !== 'selesai');

  return (
    <PageContainer pageTitle='Ringkasan' pageDescription='Pekerjaan yang sedang berjalan.'>
      <div className='flex flex-col gap-6'>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {STATUS.filter((s) => s !== 'selesai').map((status) => (
            <Card key={status}>
              <CardHeader>
                <CardDescription className='capitalize'>{status}</CardDescription>
                <CardTitle className='text-2xl tabular-nums'>
                  {orders.filter((o) => o.status === status).length}
                </CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
        <section className='flex flex-col gap-2'>
          <Link href='/dashboard/pesanan' className='font-medium underline'>
            Pesanan belum selesai
          </Link>
          <DataList
            head={['No', 'Pembeli', 'Status', 'Sisa bayar']}
            rows={open
              .slice(0, 10)
              .map((o) => [o.id, o.pembeli, o.status, formatRupiah(total(o) - o.dibayar)])}
          />
        </section>
        <section className='flex flex-col gap-2'>
          <Link href='/dashboard/bahan' className='font-medium underline'>
            Stok bahan
          </Link>
          <DataList
            head={['Bahan', 'Stok']}
            rows={bahan.map((b) => [b.nama, `${b.stok} ${b.satuan}`])}
          />
        </section>
      </div>
    </PageContainer>
  );
}
