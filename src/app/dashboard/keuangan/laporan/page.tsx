import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { getAset, getSemua, getTutupBuku } from '@/features/keuangan/api/data';
import { TutupBukuButton } from '@/features/keuangan/components/tutup-buku-button';
import { hitungLaporanBulan } from '@/features/keuangan/ringkasan';
import { formatRupiah } from '@/lib/format';

export const metadata = { title: 'Laporan Keuangan' };

type Baris = [label: string, nilai: number, tebal?: boolean];

function Laporan({ judul, ket, baris }: { judul: string; ket: string; baris: Baris[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{judul}</CardTitle>
        <CardDescription>{ket}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableBody>
            {baris.map(([label, nilai, tebal]) => (
              <TableRow key={label} className={tebal ? 'font-semibold' : undefined}>
                <TableCell>{label}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatRupiah(nilai)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  if ((await getRole()) !== 'pemilik') notFound();

  const { bulan: query } = await searchParams;
  const now = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 7);
  const bulan = query && /^\d{4}-(0[1-9]|1[0-2])$/.test(query) ? query : now;
  const [transaksi, aset, riwayat] = await Promise.all([
    getSemua('transaksi'),
    getAset(),
    getTutupBuku()
  ]);

  const live = hitungLaporanBulan(transaksi, aset, bulan);
  const tutup = riwayat.find((r) => r.bulan === bulan);
  // a closed month keeps the figures it was closed with
  const neraca = tutup
    ? { kas: tutup.kas_akhir, aset: tutup.aset, hutang: tutup.hutang, piutang: tutup.piutang }
    : { kas: live.kasAkhir, aset: live.aset, hutang: live.hutang, piutang: live.piutang };
  const harta = neraca.kas + neraca.piutang + neraca.aset;
  const terakhir = riwayat[0]?.bulan ?? '';

  return (
    <PageContainer
      pageTitle='Laporan Keuangan'
      pageDescription='Laba rugi, arus kas, neraca, dan tutup buku per bulan.'
      pageHeaderAction={
        bulan > terakhir && bulan <= now ? (
          <TutupBukuButton bulan={bulan} tutup />
        ) : bulan === terakhir ? (
          <TutupBukuButton bulan={bulan} tutup={false} />
        ) : undefined
      }
    >
      <div className='flex flex-col gap-4'>
        <form className='flex items-center gap-2'>
          <Input
            type='month'
            name='bulan'
            defaultValue={bulan}
            aria-label='Bulan'
            className='w-48'
          />
          <Button type='submit'>Tampilkan</Button>
          {tutup && <Badge variant='secondary'>Sudah ditutup</Badge>}
        </form>
        <div className='grid gap-4 lg:grid-cols-3'>
          <Laporan
            judul='Laba rugi'
            ket='Berdasarkan uang yang diterima dan dibayar'
            baris={[
              ...live.pendapatan.map((k): Baris => [k.name, k.value]),
              ...live.beban.map((k): Baris => [k.name, -k.value]),
              ['Laba bersih', live.laba, true]
            ]}
          />
          <Laporan
            judul='Arus kas'
            ket={bulan}
            baris={[
              ['Kas awal', live.kasAwal],
              ['Uang masuk', live.masuk],
              ['Uang keluar', -live.keluar],
              ['Kas akhir', live.kasAkhir, true]
            ]}
          />
          <Laporan
            judul='Neraca'
            ket={`Posisi akhir ${bulan}`}
            baris={[
              ['Kas', neraca.kas],
              ['Piutang', neraca.piutang],
              ['Aset', neraca.aset],
              ['Total harta', harta, true],
              ['Utang', neraca.hutang],
              ['Modal bersih', harta - neraca.hutang, true]
            ]}
          />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Riwayat tutup buku</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {['Bulan', 'Kas awal', 'Masuk', 'Keluar', 'Kas akhir', 'Laba'].map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {riwayat.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className='text-muted-foreground py-8 text-center'>
                      Belum ada bulan yang ditutup.
                    </TableCell>
                  </TableRow>
                )}
                {riwayat.map((r) => (
                  <TableRow key={r.bulan} className='tabular-nums'>
                    <TableCell>{r.bulan}</TableCell>
                    {[r.kas_awal, r.masuk, r.keluar, r.kas_akhir, r.laba].map((v, i) => (
                      <TableCell key={i}>{formatRupiah(v)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
