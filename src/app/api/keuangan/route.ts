import { createTransaksi, getTransaksi } from '@/features/keuangan/api/data';
import type { Buku } from '@/features/keuangan/api/types';
import { NextRequest, NextResponse } from 'next/server';

const bukuDari = (request: NextRequest): Buku =>
  request.nextUrl.searchParams.get('buku') === 'aset' ? 'aset' : 'transaksi';

const fail = (error: unknown) =>
  NextResponse.json({ message: (error as Error).message }, { status: 400 });

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  try {
    return NextResponse.json(
      await getTransaksi({
        buku: bukuDari(request),
        page: Number(searchParams.get('page') ?? 1),
        limit: Number(searchParams.get('limit') ?? 10),
        jenis: searchParams.get('jenis') ?? undefined,
        search: searchParams.get('search') ?? undefined,
        sort: searchParams.get('sort') ?? undefined
      })
    );
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await createTransaksi(bukuDari(request), await request.json());
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
