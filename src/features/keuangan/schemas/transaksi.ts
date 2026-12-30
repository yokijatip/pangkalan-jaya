import * as z from 'zod';
import { ARAH, BUKU, type Buku } from '../api/types';

export const transaksiSchema = (buku: Buku) =>
  z
    .object({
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
        .max(buku === 'transaksi' ? 2_147_483_647 : 1e15, 'Terlalu besar')
    })
    .refine((v) => !ARAH[v.kategori] || ARAH[v.kategori] === v.jenis, {
      path: ['kategori'],
      message: 'Kategori tidak cocok dengan jenis'
    });
