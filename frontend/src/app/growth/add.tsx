import { useRouter } from 'expo-router';
import MeasurementFormScreen from '../../screens/growth/MeasurementFormScreen';

export default function AddMeasurement() {
  const router = useRouter();
  return <MeasurementFormScreen onBack={() => router.back()} onDone={() => router.back()} />;
}