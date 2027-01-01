import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/** Receipts are private: storage only signs a link for the owner, valid for one minute. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const db = await createClient();
  const { data, error } = await db.storage.from('nota').createSignedUrl(file, 60);
  if (error) return NextResponse.json({ message: 'Nota tidak ditemukan' }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
