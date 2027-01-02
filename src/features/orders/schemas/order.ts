import * as z from 'zod';
import { createSchemas, hp, STATUS, SUMBER, tenggat, total } from '@/features/erp/api/types';

const LEBIH = { path: ['dibayar'], message: 'Melebihi total pesanan' };

export const orderSchema = createSchemas.pesanan.refine(
  (v) => v.dibayar <= total({ pesanan_item: v.items }),
  LEBIH
);

/** Items are left out once shipped: their stock has already been taken. */
export const orderUpdateSchema = z
  .object({
    pembeli: z.string().trim().min(1, 'Wajib diisi'),
    sumber: z.enum(SUMBER, 'Wajib dipilih'),
    status: z.enum(STATUS, 'Wajib dipilih'),
    dibayar: z
      .number({ error: 'Wajib diisi' })
      .int('Harus bilangan bulat')
      .min(0, 'Tidak boleh minus'),
    tenggat,
    hp,
    items: createSchemas.pesanan.shape.items.optional()
  })
  .refine((v) => !v.items || v.dibayar <= total({ pesanan_item: v.items }), LEBIH);
