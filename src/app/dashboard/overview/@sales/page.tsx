import { getDashboard } from '@/features/overview/api/data';
import { RecentSales } from '@/features/overview/components/recent-sales';

export default async function Sales() {
  const { terbaru, pesanan } = await getDashboard();
  return <RecentSales data={terbaru} bulanIni={pesanan.value} />;
}
