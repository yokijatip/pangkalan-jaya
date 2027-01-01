import { NextRequest, NextResponse } from 'next/server';
import * as z from 'zod';
import { kosongkanDatabase } from '@/features/settings/api/data';

const schema = z.object({ sandi: z.string().min(1) });

export async function POST(request: NextRequest) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ message: 'Sandi wajib diisi' }, { status: 400 });
  try {
    await kosongkanDatabase(body.data.sandi);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
