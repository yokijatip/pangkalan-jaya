import { getDashboard } from '@/features/overview/api/data';
import { AreaGraph } from '@/features/overview/components/area-graph';

export default async function AreaStats() {
  const { omzet } = await getDashboard();
  return <AreaGraph data={omzet} />;
}
