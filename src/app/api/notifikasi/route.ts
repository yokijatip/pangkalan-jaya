import { NextResponse } from 'next/server';
import { getNotifikasi } from '@/features/notifications/api/data';

export async function GET() {
  try {
    return NextResponse.json(await getNotifikasi());
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
