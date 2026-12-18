import { useRouter } from 'expo-router';
import AddVaccineScreen from '../../screens/vaccine/AddVaccineScreen';

export default function Page() {
  const router = useRouter();
  return <AddVaccineScreen onBack={() => router.back()} />;
}