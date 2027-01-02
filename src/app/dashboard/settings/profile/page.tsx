import { getProfil } from '@/features/settings/api/data';
import { ProfileSettings } from '@/features/settings/components/profile-settings';

export const metadata = {
  title: 'Dashboard: Profil'
};

export default async function Page() {
  return <ProfileSettings profil={await getProfil()} />;
}
