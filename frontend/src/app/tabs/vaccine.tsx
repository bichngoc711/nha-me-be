import { useRouter } from 'expo-router';
import { useVaccineNav } from '../../screens/vaccine/UseVaccineNav';
import VaccineScheduleScreen from '../../screens/vaccine/VaccineScheduleScreen';

export default function Vaccine() {
  const router = useRouter();
  const navigate = useVaccineNav();

  return (
    <VaccineScheduleScreen
      onBack={() => router.back()}
      onNavigate={navigate}
    />
  );
}