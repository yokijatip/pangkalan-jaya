import * as z from 'zod';
import { productFormSchema, productSchema } from '@/features/products/schemas/product';
import { BUKU, METODE, type Buku } from '../api/types';

export const bukuSchema = z.enum(['pemasukan', 'pengeluaran', 'aset']);

/** What the server saves. */
export const transaksiSchema = (buku: Buku) => {
  const dasar = {
    tanggal: z.iso.date('Wajib diisi'),
    jenis: z.enum(
      BUKU[buku].jenis.map((j) => j.value),
      'Pilih jenis'
    ),
    kategori: z.enum(BUKU[buku].kategori, 'Pilih kategori'),
    keterangan: z.string().trim().min(1, 'Wajib diisi'),
    jumlah: z
      .number({ error: 'Wajib diisi' })
      .int('Harus bilangan bulat')
      .positive('Harus lebih dari 0')
      // biaya.jumlah is a 4-byte integer
      .max(buku === 'aset' ? 1e15 : 2_147_483_647, 'Terlalu besar')
  };
  // the aset table has no such columns
  if (buku === 'aset') return z.object(dasar);
  return z.object({
    ...dasar,
    pihak: z.string().trim().max(100, 'Maksimal 100 karakter'),
    metode: z.enum(['', ...METODE]),
    catatan: z.string().trim().max(500, 'Maksimal 500 karakter'),
    nota: productSchema.shape.foto
  });
};

export const transaksiFormSchema = (buku: Buku) =>
  z.intersection(transaksiSchema(buku), productFormSchema.pick({ image: true }));
