import * as z from 'zod';
import { createSchemas } from '@/features/erp/api/types';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** What the server saves. */
export const productSchema = createSchemas.motif.extend({
  kategori_id: z.coerce.number().int().positive('Wajib dipilih'),
  deskripsi: z.string().trim().max(500, 'Maksimal 500 karakter'),
  foto: z
    .string()
    .regex(/^[\w-]+\.\w+$/)
    .nullable()
});

export const productFormSchema = productSchema.extend({
  image: z
    .array(z.instanceof(File))
    .max(1, 'Maksimal satu foto')
    .refine((files) => files.every((f) => f.size <= MAX_FILE_SIZE), 'Ukuran foto maksimal 5MB')
    .refine(
      (files) => files.every((f) => ACCEPTED_IMAGE_TYPES.includes(f.type)),
      'Foto harus .jpg, .png, atau .webp'
    )
});

export type ProductFormValues = {
  image: File[];
  nama: string;
  kategori_id: string;
  harga: number | undefined;
  stok: number | undefined;
  deskripsi: string;
  foto: string | null;
};
