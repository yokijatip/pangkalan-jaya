import 'server-only';
import { list } from '@/features/erp/api/data';
import { tanggalWib } from '@/features/overview/dashboard';
import { buatNotifikasi } from '../notifikasi';

export async function getNotifikasi() {
  const [pesanan, motif] = await Promise.all([list('pesanan'), list('motif')]);
  return buatNotifikasi(pesanan, motif, tanggalWib(new Date()));
}
