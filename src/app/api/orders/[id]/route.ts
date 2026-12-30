import { deleteOrder, updateOrder } from '@/features/orders/api/data';
import { NextRequest, NextResponse } from 'next/server';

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
  return respond(async () => updateOrder(Number(id), await request.json()));
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(() => deleteOrder(Number(id)));
}
