import { createProduct, getProducts } from '@/features/products/api/data';
import { NextRequest, NextResponse } from 'next/server';

const fail = (error: unknown) =>
  NextResponse.json({ message: (error as Error).message }, { status: 400 });

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  try {
    return NextResponse.json(
      await getProducts({
        page: Number(searchParams.get('page') ?? 1),
        limit: Number(searchParams.get('limit') ?? 10),
        categories: searchParams.get('categories') ?? undefined,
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
    await createProduct(await request.json());
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
