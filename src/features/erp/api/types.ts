import * as z from 'zod';

export const SUMBER = ['whatsapp', 'marketplace', 'facebook', 'lainnya'] as const;
export const STATUS = ['baru', 'diproses', 'siap', 'dikirim', 'selesai'] as const;

const teks = z.string().trim().min(1, 'Wajib diisi');
const angka = z.number({ error: 'Wajib diisi' }).min(0, 'Tidak boleh minus');
const bulat = angka.int('Harus bilangan bulat');
const pilihId = z.coerce.number().int().positive('Wajib dipilih');

/** '' from an empty date input means no due date. */
export const tenggat = z
  .union([z.iso.date('Tanggal tidak valid'), z.literal('')])
  .transform((v) => v || null);
export const hp = z
  .string()
  .trim()
  .max(20, 'Maksimal 20 karakter')
  .regex(/^[0-9+ -]*$/, 'Hanya angka');

const item = z
  .object({
    motif_id: z.coerce.number().int().min(0),
    /** Only for custom designs; a catalogue product brings its own. */
    kategori_id: z.coerce.number().int().min(0),
    desain_url: z.union([z.url('Tautan tidak valid'), z.literal('')]),
    jumlah: bulat.positive('Minimal 1'),
    harga: bulat
  })
  .refine((i) => i.motif_id || i.kategori_id, {
    path: ['kategori_id'],
    message: 'Wajib dipilih',
    // by default zod skips this check while another field is invalid
    when: ({ value }) => !!value
  })
  .transform((i) => ({
    ...i,
    motif_id: i.motif_id || null,
    kategori_id: i.kategori_id || null,
    desain_url: i.desain_url || null
  }));

export const createSchemas = {
  motif: z.object({ nama: teks, harga: bulat, stok: bulat }),
  kategori: z.object({ nama: teks }),
  produksi: z.object({ motif_id: pilihId, jumlah: bulat.positive('Minimal 1') }),
  pesanan: z.object({
    pembeli: teks,
    sumber: z.enum(SUMBER, 'Wajib dipilih'),
    dibayar: bulat,
    tenggat: tenggat.default(null),
    hp: hp.default(''),
    items: z.array(item).min(1, 'Minimal satu item')
  }),
  biaya: z.object({
    keterangan: teks,
    jumlah: bulat,
    tanggal: z.iso.date('Wajib diisi')
  })
};

export const updateSchemas = {
  motif: createSchemas.motif,
  pesanan: z.object({ status: z.enum(STATUS), dibayar: bulat }),
  biaya: createSchemas.biaya
};

export type Resource = keyof typeof createSchemas;

export interface Motif {
  id: number;
  nama: string;
  kategori: { nama: string } | null;
  harga: number;
  stok: number;
}
export interface Kategori {
  id: number;
  nama: string;
}
export interface Produksi {
  id: number;
  jumlah: number;
  dibuat_pada: string;
  motif: Pick<Motif, 'nama' | 'kategori'>;
}
export interface Pesanan {
  id: number;
  pembeli: string;
  sumber: (typeof SUMBER)[number];
  status: (typeof STATUS)[number];
  dibayar: number;
  dibuat_pada: string;
  tenggat: string | null;
  hp: string;
  pesanan_item: {
    jumlah: number;
    harga: number;
    desain_url: string | null;
    motif_id: number | null;
    kategori_id: number | null;
    kategori: { nama: string } | null;
    motif: Pick<Motif, 'nama' | 'kategori'> | null;
  }[];
}
export interface Biaya {
  id: number;
  keterangan: string;
  jumlah: number;
  tanggal: string;
}

export interface Rows {
  motif: Motif;
  kategori: Kategori;
  produksi: Produksi;
  pesanan: Pesanan;
  biaya: Biaya;
}

export const total = (p: { pesanan_item: { jumlah: number; harga: number }[] }) =>
  p.pesanan_item.reduce((sum, i) => sum + i.jumlah * i.harga, 0);
