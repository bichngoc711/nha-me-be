import { useRouter } from 'expo-router';
import VaccineTimelineScreen from '../../screens/vaccine/VaccineTimelineScreen';
import { useVaccineNav } from '../../screens/vaccine/UseVaccineNav';

export default function Page() {
  const router = useRouter();
  return <VaccineTimelineScreen onNavigate={useVaccineNav()} onBack={() => router.back()} />;
}