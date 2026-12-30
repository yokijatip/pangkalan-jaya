import { mutationOptions, queryOptions } from '@tanstack/react-query';
import {
  createTransaksi,
  deleteTransaksi,
  getTransaksi,
  setTutupBuku,
  updateTransaksi
} from './service';
import type { Buku, TransaksiFilters, TransaksiPayload } from './types';

export const transaksiQueries = {
  all: () => ['keuangan'] as const,
  list: (filters: TransaksiFilters) =>
    queryOptions({
      queryKey: [...transaksiQueries.all(), 'list', filters] as const,
      queryFn: () => getTransaksi(filters)
    })
};

export const transaksiMutations = {
  tutupBuku: (bulan: string, tutup: boolean) =>
    mutationOptions({
      mutationFn: () => setTutupBuku(bulan, tutup)
    }),
  create: (buku: Buku) =>
    mutationOptions({
      mutationFn: (data: TransaksiPayload) => createTransaksi(buku, data)
    }),
  update: (buku: Buku) =>
    mutationOptions({
      mutationFn: ({ id, values }: { id: number; values: TransaksiPayload }) =>
        updateTransaksi(buku, id, values)
    }),
  delete: (buku: Buku) =>
    mutationOptions({
      mutationFn: (id: number) => deleteTransaksi(buku, id)
    })
};
