import 'server-only';
import { createClient } from '@/lib/supabase/server';

/** Role and password are checked inside the database function. Accounts are kept. */
export async function kosongkanDatabase(sandi: string) {
  const db = await createClient();
  const { error } = await db.rpc('kosongkan_database', { p_sandi: sandi });
  if (error) throw new Error(error.message);

  for (const bucket of ['produk', 'nota']) await kosongkanBucket(db.storage.from(bucket));
}

async function kosongkanBucket(
  foto: ReturnType<Awaited<ReturnType<typeof createClient>>['storage']['from']>
) {
  for (;;) {
    const { data, error: gagalBaca } = await foto.list('', { limit: 1000 });
    if (gagalBaca) throw new Error(`Data terhapus, tetapi foto gagal: ${gagalBaca.message}`);
    if (!data.length) return;
    const hapus = await foto.remove(data.map((f) => f.name));
    // storage reports a forbidden delete as "nothing removed", which would loop forever
    if (hapus.error || !hapus.data.length) {
      throw new Error('Data terhapus, tetapi foto gagal dihapus');
    }
  }
}
