import { NextResponse } from 'next/server';
import * as z from 'zod';
import { create, list } from '@/features/erp/api/data';
import { createSchemas, type Resource } from '@/features/erp/api/types';

type Context = { params: Promise<{ resource: string }> };

const isResource = (r: string): r is Resource => Object.hasOwn(createSchemas, r);
const fail = (message: string, status = 400) => NextResponse.json({ message }, { status });

export async function GET(_req: Request, { params }: Context) {
  const { resource } = await params;
  if (!isResource(resource)) return fail('Tidak ditemukan', 404);
  try {
    return NextResponse.json(await list(resource));
  } catch (error) {
    return fail((error as Error).message);
  }
}

export async function POST(req: Request, { params }: Context) {
  const { resource } = await params;
  if (!isResource(resource)) return fail('Tidak ditemukan', 404);
  const body = createSchemas[resource].safeParse(await req.json().catch(() => null));
  if (!body.success) return fail(z.prettifyError(body.error));
  try {
    await create(resource, body.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return fail((error as Error).message);
  }
}
