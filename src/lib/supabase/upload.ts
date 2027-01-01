import { createClient } from './client';

/** Straight from the browser to storage; each bucket's policy only lets the owner upload. */
export async function unggahFoto(bucket: 'produk' | 'nota', file: File) {
  const nama = `${Date.now()}.${file.type.split('/')[1]}`;
  const { error } = await createClient().storage.from(bucket).upload(nama, file);
  if (error) throw new Error(`Foto gagal diunggah: ${error.message}`);
  return nama;
}
