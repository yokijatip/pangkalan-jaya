import { apiClient } from '@/lib/api-client';
import type { UbahProfil } from './types';

export const kosongkanDatabase = (sandi: string) =>
  apiClient('/kosongkan', { method: 'POST', body: JSON.stringify({ sandi }) });

export const ubahProfil = (values: UbahProfil) =>
  apiClient('/profil', { method: 'PUT', body: JSON.stringify(values) });
