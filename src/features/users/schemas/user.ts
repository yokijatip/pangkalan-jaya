import * as z from 'zod';
import { TIPE_GAJI } from '../api/types';

const profile = {
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf'),
  peran: z.enum(['pemilik', 'karyawan'], 'Pilih peran'),
  status: z.enum(['aktif', 'nonaktif'], 'Pilih status'),
  telepon: z.string().trim(),
  alamat: z.string().trim(),
  bank: z.string().trim(),
  no_rekening: z.string().trim(),
  tipe_gaji: z.enum(['', ...TIPE_GAJI]),
  gaji: z.number({ error: 'Wajib diisi' }).int('Harus bilangan bulat').min(0, 'Tidak boleh minus')
};

export const userSchema = z.object({
  ...profile,
  email: z.email('Email tidak valid'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter')
});

/** Email and password belong to the login account and are not edited here. */
export const userUpdateSchema = z.object({ ...profile, email: z.string(), password: z.string() });

export type UserFormValues = z.input<typeof userUpdateSchema>;
