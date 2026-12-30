import { apiClient, toSearchParams } from '@/lib/api-client';
import type { Buku, TransaksiFilters, TransaksiPayload, TransaksiResponse } from './types';

export async function getTransaksi(filters: TransaksiFilters): Promise<TransaksiResponse> {
  return apiClient<TransaksiResponse>(`/keuangan?${toSearchParams(filters)}`);
}

export async function setTutupBuku(bulan: string, tutup: boolean) {
  return apiClient(`/keuangan/tutup-buku?bulan=${bulan}`, { method: tutup ? 'POST' : 'DELETE' });
}

export async function createTransaksi(buku: Buku, data: TransaksiPayload) {
  return apiClient(`/keuangan?buku=${buku}`, { method: 'POST', body: JSON.stringify(data) });
}

export async function updateTransaksi(buku: Buku, id: number, data: TransaksiPayload) {
  return apiClient(`/keuangan/${id}?buku=${buku}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteTransaksi(buku: Buku, id: number) {
  return apiClient(`/keuangan/${id}?buku=${buku}`, { method: 'DELETE' });
}
