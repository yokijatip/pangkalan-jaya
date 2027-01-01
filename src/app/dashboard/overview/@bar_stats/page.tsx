import { getDashboard } from '@/features/overview/api/data';
import { BarGraph } from '@/features/overview/components/bar-graph';

export default async function BarStats() {
  const { mingguan } = await getDashboard();
  return <BarGraph data={mingguan} />;
}
