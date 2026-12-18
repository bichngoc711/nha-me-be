import { useLocalSearchParams, useRouter } from 'expo-router';
import { useVaccines } from '../../screens/vaccine/VaccineData';
import VaccineDetailScreen from '../../screens/vaccine/VaccineDetailScreen';
import VaccineRecordScreen from '../../screens/vaccine/VaccineRecordScreen';
import { useVaccineNav } from '../../screens/vaccine/UseVaccineNav';

export default function Page() {
  const router = useRouter();
  const navigate = useVaccineNav();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useVaccines().find((v) => v.id === id);
  const props = { id, onNavigate: navigate, onBack: () => router.back() };


  return item?.status === 'done' ? <VaccineRecordScreen {...props} /> : <VaccineDetailScreen {...props} />;
}