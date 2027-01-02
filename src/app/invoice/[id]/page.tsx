import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/logo';
import { TombolCetak } from '@/components/tombol-cetak';
import { buttonVariants } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { list } from '@/features/erp/api/data';
import { total } from '@/features/erp/api/types';
import { namaProduk } from '@/features/orders/components/options';
import { formatDate, formatRupiah } from '@/lib/format';

export const metadata = { title: 'Invoice' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  // shortcut: looked up in the newest 1000 orders, same cap as the order list
  const pesanan = (await list('pesanan')).find((p) => p.id === id);
  if (!pesanan) notFound();

  const nilai = total(pesanan);
  const sisa = nilai - pesanan.dibayar;

  return (
    <main className='mx-auto flex max-w-3xl flex-col gap-4 p-4'>
      <div className='flex justify-between gap-2 print:hidden'>
        <Link href='/dashboard/pesanan' className={buttonVariants({ variant: 'outline' })}>
          Kembali
        </Link>
        <TombolCetak />
      </div>

      <article className='lembar flex flex-col gap-6 rounded-xl p-6 sm:p-10'>
        <header className='flex flex-wrap items-start justify-between gap-4'>
          <Logo height={40} />
          <div className='text-right'>
            <h1 className='text-2xl font-bold'>INVOICE #{pesanan.id}</h1>
            <p className='text-muted-foreground text-sm'>{formatDate(pesanan.dibuat_pada)}</p>
          </div>
        </header>

        <div className='text-sm'>
          <p className='text-muted-foreground'>Kepada</p>
          <p className='font-medium'>{pesanan.pembeli}</p>
          {pesanan.hp && <p>{pesanan.hp}</p>}
          {pesanan.tenggat && <p>Perkiraan selesai: {formatDate(pesanan.tenggat)}</p>}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Barang</TableHead>
              <TableHead className='text-right'>Jumlah</TableHead>
              <TableHead className='text-right'>Harga</TableHead>
              <TableHead className='text-right'>Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pesanan.pesanan_item.map((i, n) => (
              <TableRow key={n}>
                <TableCell className='whitespace-normal'>
                  {namaProduk(i.motif ?? { nama: 'Desain custom', kategori: i.kategori })}
                </TableCell>
                <TableCell className='text-right tabular-nums'>{i.jumlah}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatRupiah(i.harga)}</TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatRupiah(i.jumlah * i.harga)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <dl className='ml-auto grid grid-cols-2 gap-x-8 gap-y-1 text-right tabular-nums'>
          <dt>Total</dt>
          <dd className='font-semibold'>{formatRupiah(nilai)}</dd>
          <dt>Sudah dibayar</dt>
          <dd>{formatRupiah(pesanan.dibayar)}</dd>
          <dt className='font-bold'>{sisa > 0 ? 'Sisa bayar' : 'Status'}</dt>
          <dd className='font-bold'>{sisa > 0 ? formatRupiah(sisa) : 'LUNAS'}</dd>
        </dl>

        <p className='text-muted-foreground text-sm'>Terima kasih.</p>
      </article>
    </main>
  );
}
