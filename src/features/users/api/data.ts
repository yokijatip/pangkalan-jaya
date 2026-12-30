import 'server-only';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import type * as z from 'zod';
import { getRole } from '@/features/erp/server';
import { createClient } from '@/lib/supabase/server';
import { userSchema, userUpdateSchema } from '../schemas/user';
import type { UserFilters, UsersResponse, UserMutationPayload } from './types';

const COLUMNS = 'id, nama, email, peran, telepon, alamat, bank, no_rekening, tipe_gaji, gaji';

/** The form's "status" is stored as the 'nonaktif' role, which RLS already locks out. */
function toRow({ status, peran, tipe_gaji, ...row }: z.output<typeof userUpdateSchema>) {
  const { email: _email, password: _password, ...profile } = row;
  return {
    ...profile,
    peran: status === 'nonaktif' ? 'nonaktif' : peran,
    tipe_gaji: tipe_gaji || null
  };
}

const SORTABLE: Record<string, string> = { name: 'nama', role: 'peran' };

export async function getUsers({
  page = 1,
  limit = 10,
  roles,
  search,
  sort
}: UserFilters): Promise<UsersResponse> {
  const db = await createClient();
  let query = db.from('profil').select(COLUMNS, { count: 'exact' });
  if (search) query = query.ilike('nama', `%${search}%`);
  if (roles) query = query.in('peran', roles.split(','));
  const [by] = sort ? (JSON.parse(sort) as { id: string; desc: boolean }[]) : [];
  query = query.order(SORTABLE[by?.id ?? ''] ?? 'nama', { ascending: !by?.desc });
  const { data, count, error } = await query.range((page - 1) * limit, page * limit - 1);
  if (error) throw new Error(error.message);
  return { total_users: count ?? 0, users: data as unknown as UsersResponse['users'] };
}

async function assertOwner() {
  if ((await getRole()) !== 'pemilik') throw new Error('Tidak punya akses');
}

export async function createUser(payload: UserMutationPayload) {
  // The admin client below bypasses RLS, so this check is the only guard.
  await assertOwner();
  const values = userSchema.parse(payload);
  const { email, password } = values;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('SUPABASE_SECRET_KEY belum diisi di .env.local');
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false }
  });
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });
  if (error) throw new Error(error.message);
  const saved = await admin.from('profil').update(toRow(values)).eq('id', data.user.id);
  if (saved.error) throw new Error(saved.error.message);
}

export async function updateUser(id: string, payload: UserMutationPayload) {
  await assertOwner();
  const row = toRow(userUpdateSchema.parse(payload));
  const db = await createClient();
  const { data: auth } = await db.auth.getClaims();
  // the owner must not be able to lock themselves out
  if (auth?.claims.sub === id && row.peran !== 'pemilik') {
    throw new Error('Anda tidak bisa mengubah peran akun sendiri');
  }
  const { data, error } = await db.from('profil').update(row).eq('id', id).select('id');
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('Karyawan tidak ditemukan');
}
