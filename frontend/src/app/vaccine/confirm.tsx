import { useLocalSearchParams, useRouter } from 'expo-router';
import ConfirmVaccineScreen from '../../screens/vaccine/ConfirmVaccineScreen';
import { useVaccineNav } from '../../screens/vaccine/UseVaccineNav';

export default function Page() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ConfirmVaccineScreen id={id} onNavigate={useVaccineNav()} onBack={() => router.back()} />;
}