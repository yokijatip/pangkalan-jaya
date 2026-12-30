import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export const getRole = cache(async (): Promise<string> => {
  const db = await createClient();
  const { data: auth } = await db.auth.getClaims();
  if (!auth) return 'nonaktif';
  const { data } = await db.from('profil').select('peran').eq('id', auth.claims.sub).single();
  return data?.peran ?? 'nonaktif';
});
