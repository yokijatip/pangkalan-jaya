import { getDashboard } from '@/features/overview/api/data';
import { PieGraph } from '@/features/overview/components/pie-graph';

export default async function Stats() {
  const { status } = await getDashboard();
  return <PieGraph data={status} />;
}
