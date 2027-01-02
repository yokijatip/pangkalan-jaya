import { NextRequest, NextResponse } from 'next/server';
import { getRole } from '@/features/erp/server';
import { getTransaksiBulan } from '@/features/keuangan/api/data';
import { keCsv } from '@/features/keuangan/csv';

export async function GET(request: NextRequest) {
  if ((await getRole()) !== 'pemilik') {
    return NextResponse.json({ message: 'Tidak punya akses' }, { status: 403 });
  }
  const bulan = request.nextUrl.searchParams.get('bulan') ?? '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) {
    return NextResponse.json({ message: 'Bulan tidak valid' }, { status: 400 });
  }
  try {
    return new NextResponse(keCsv(await getTransaksiBulan(bulan)), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="keuangan-${bulan}.csv"`
      }
    });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
