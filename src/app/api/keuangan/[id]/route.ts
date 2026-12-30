import { deleteTransaksi, updateTransaksi } from '@/features/keuangan/api/data';
import type { Buku } from '@/features/keuangan/api/types';
import { NextRequest, NextResponse } from 'next/server';

const bukuDari = (request: NextRequest): Buku =>
  request.nextUrl.searchParams.get('buku') === 'aset' ? 'aset' : 'transaksi';

type Params = { params: Promise<{ id: string }> };

async function respond(run: () => Promise<void>) {
  try {
    await run();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(async () => updateTransaksi(bukuDari(request), Number(id), await request.json()));
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(() => deleteTransaksi(bukuDari(request), Number(id)));
}
