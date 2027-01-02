import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Logo } from '@/components/logo';
import { TombolCetak } from '@/components/tombol-cetak';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getRole } from '@/features/erp/server';
import { getAset, getSemua, getTransaksiBulan } from '@/features/keuangan/api/data';
import { hitungLaporanBulan } from '@/features/keuangan/ringkasan';
import { formatDate, formatRupiah } from '@/lib/format';

export const metadata = { title: 'Laporan Keuangan' };

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  if ((await getRole()) !== 'pemilik') notFound();

  const { bulan: query } = await searchParams;
  const now = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 7);
  const bulan = query && /^\d{4}-(0[1-9]|1[0-2])$/.test(query) ? query : now;
  const [semua, aset, rincian] = await Promise.all([
    getSemua('biaya'),
    getAset(),
    getTransaksiBulan(bulan)
  ]);
  const l = hitungLaporanBulan(semua, aset, bulan);

  return (
    <main className='mx-auto flex max-w-4xl flex-col gap-4 p-4'>
      <div className='flex flex-wrap items-center justify-between gap-2 print:hidden'>
        <Link href='/dashboard/keuangan' className={buttonVariants({ variant: 'outline' })}>
          Kembali
        </Link>
        <form className='flex items-center gap-2'>
          <Input
            type='month'
            name='bulan'
            defaultValue={bulan}
            aria-label='Bulan'
            className='w-44'
          />
          <Button type='submit' variant='outline'>
            Tampilkan
          </Button>
        </form>
        <div className='flex gap-2'>
          <a
            href={`/api/keuangan/export?bulan=${bulan}`}
            className={buttonVariants({ variant: 'outline' })}
          >
            <Icons.download /> Excel (CSV)
          </a>
          <TombolCetak />
        </div>
      </div>

      <article className='lembar flex flex-col gap-6 rounded-xl p-6 sm:p-10'>
        <header className='flex flex-wrap items-start justify-between gap-4'>
          <Logo height={40} />
          <div className='text-right'>
            <h1 className='text-2xl font-bold'>Laporan Keuangan</h1>
            <p className='text-muted-foreground text-sm'>
              {formatDate(`${bulan}-01`, { day: undefined, month: 'long' })}
            </p>
          </div>
        </header>

        <dl className='grid max-w-sm grid-cols-2 gap-y-1 tabular-nums'>
          <dt>Kas awal</dt>
          <dd className='text-right'>{formatRupiah(l.kasAwal)}</dd>
          <dt>Uang masuk</dt>
          <dd className='text-right'>{formatRupiah(l.masuk)}</dd>
          <dt>Uang keluar</dt>
          <dd className='text-right'>{formatRupiah(l.keluar)}</dd>
          <dt className='font-bold'>Kas akhir</dt>
          <dd className='text-right font-bold'>{formatRupiah(l.kasAkhir)}</dd>
          <dt className='font-bold'>Laba bersih</dt>
          <dd className='text-right font-bold'>{formatRupiah(l.laba)}</dd>
        </dl>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Keterangan</TableHead>
              <TableHead className='text-right'>Masuk</TableHead>
              <TableHead className='text-right'>Keluar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rincian.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className='text-muted-foreground py-8 text-center'>
                  Belum ada transaksi di bulan ini.
                </TableCell>
              </TableRow>
            )}
            {rincian.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{formatDate(r.tanggal, { month: 'short' })}</TableCell>
                <TableCell className='whitespace-normal'>
                  {r.keterangan}
                  <span className='text-muted-foreground block text-xs'>{r.kategori}</span>
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {r.jenis === 'masuk' ? formatRupiah(r.jumlah) : ''}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {r.jenis === 'keluar' ? formatRupiah(r.jumlah) : ''}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </article>
    </main>
  );
}
