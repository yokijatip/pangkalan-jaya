import { NextRequest, NextResponse } from 'next/server';
import { getRole } from '@/features/erp/server';
import { getTransaksiRentang } from '@/features/keuangan/api/data';
import { keCsv } from '@/features/keuangan/csv';
import { bacaPeriode } from '@/features/keuangan/periode';

export async function GET(request: NextRequest) {
  if ((await getRole()) !== 'pemilik') {
    return NextResponse.json({ message: 'Tidak punya akses' }, { status: 403 });
  }
  const query = request.nextUrl.searchParams;
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const { dari, sampai } = bacaPeriode(query.get('dari'), query.get('sampai'), today);
  try {
    return new NextResponse(keCsv(await getTransaksiRentang(dari, sampai)), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="keuangan-${dari}_${sampai}.csv"`
      }
    });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
