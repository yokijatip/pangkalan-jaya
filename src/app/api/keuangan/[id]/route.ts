import { deleteTransaksi, updateTransaksi } from '@/features/keuangan/api/data';
import { bukuSchema } from '@/features/keuangan/schemas/transaksi';
import { NextRequest, NextResponse } from 'next/server';

const bukuDari = (request: NextRequest) =>
  bukuSchema.parse(request.nextUrl.searchParams.get('buku'));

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
  return respond(async () => deleteTransaksi(bukuDari(request), Number(id)));
}
