import { bukaBuku, tutupBuku } from '@/features/keuangan/api/data';
import { NextRequest, NextResponse } from 'next/server';
import * as z from 'zod';

const schema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Bulan tidak valid');

async function respond(request: NextRequest, run: (bulan: string) => Promise<void>) {
  try {
    await run(schema.parse(request.nextUrl.searchParams.get('bulan')));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}

export const POST = (request: NextRequest) => respond(request, tutupBuku);
export const DELETE = (request: NextRequest) => respond(request, bukaBuku);
