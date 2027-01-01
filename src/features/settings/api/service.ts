import { apiClient } from '@/lib/api-client';

export const kosongkanDatabase = (sandi: string) =>
  apiClient('/kosongkan', { method: 'POST', body: JSON.stringify({ sandi }) });
