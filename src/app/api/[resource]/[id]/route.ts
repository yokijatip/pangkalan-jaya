import { NextResponse } from 'next/server';
import * as z from 'zod';
import { remove, update } from '@/features/erp/api/data';
import { updateSchemas } from '@/features/erp/api/types';

type Context = { params: Promise<{ resource: string; id: string }> };

const fail = (message: string, status = 400) => NextResponse.json({ message }, { status });

async function target({ params }: Context) {
  const { resource, id } = await params;
  const n = Number(id);
  if (!Object.hasOwn(updateSchemas, resource) || !Number.isSafeInteger(n)) return null;
  return { resource: resource as keyof typeof updateSchemas, id: n };
}

export async function PATCH(req: Request, context: Context) {
  const t = await target(context);
  if (!t) return fail('Tidak ditemukan', 404);
  const body = updateSchemas[t.resource].safeParse(await req.json().catch(() => null));
  if (!body.success) return fail(z.prettifyError(body.error));
  try {
    await update(t.resource, t.id, body.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail((error as Error).message);
  }
}

export async function DELETE(_req: Request, context: Context) {
  const t = await target(context);
  if (!t) return fail('Tidak ditemukan', 404);
  try {
    await remove(t.resource, t.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail((error as Error).message);
  }
}
