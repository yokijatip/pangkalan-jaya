import { NextRequest, NextResponse } from 'next/server';
import { ubahProfil } from '@/features/settings/api/data';
import { profilSchema } from '@/features/settings/api/types';

export async function PUT(request: NextRequest) {
  const body = profilSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ message: 'Data profil tidak valid' }, { status: 400 });
  }
  try {
    await ubahProfil(body.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
