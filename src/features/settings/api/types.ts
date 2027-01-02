import * as z from 'zod';

export const profilSchema = z.object({
  nama: z.string().trim().min(1, 'Wajib diisi').max(50, 'Maksimal 50 huruf'),
  telepon: z
    .string()
    .trim()
    .regex(/^[0-9+ -]{0,20}$/, 'Hanya angka'),
  foto: z.string().nullable()
});

export type UbahProfil = z.infer<typeof profilSchema>;

export type Profil = {
  id: string;
  nama: string;
  email: string | null;
  telepon: string | null;
  peran: string;
  foto: string | null;
};
