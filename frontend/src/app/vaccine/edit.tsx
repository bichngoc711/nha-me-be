import { useLocalSearchParams, useRouter } from 'expo-router';
import EditVaccineScreen from '../../screens/vaccine/EditVaccineScreen';
import { useVaccineNav } from '../../screens/vaccine/UseVaccineNav';

export default function Page() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditVaccineScreen id={id} onNavigate={useVaccineNav()} onBack={() => router.back()} />;
}