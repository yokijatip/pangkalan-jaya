import type { Motif } from '@/features/erp/api/types';

export const options = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

/** "Bisban · Katun 2 cm" */
export const namaProduk = ({ nama, kategori }: Pick<Motif, 'nama' | 'kategori'>) =>
  kategori ? `${kategori.nama} · ${nama}` : nama;
