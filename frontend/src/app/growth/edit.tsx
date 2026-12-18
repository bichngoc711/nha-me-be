import { useLocalSearchParams, useRouter } from 'expo-router';
import MeasurementFormScreen from '../../screens/growth/MeasurementFormScreen';

export default function EditMeasurement() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MeasurementFormScreen id={id} onBack={() => router.back()} onDone={() => router.back()} />;
}