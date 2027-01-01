import { deleteProduct, getProductById, updateProduct } from '@/features/products/api/data';
import { NextRequest, NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

async function respond(run: () => Promise<unknown>) {
  try {
    return NextResponse.json((await run()) ?? null);
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(() => getProductById(Number(id)));
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(async () => updateProduct(Number(id), await request.json()));
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return respond(() => deleteProduct(Number(id)));
}
