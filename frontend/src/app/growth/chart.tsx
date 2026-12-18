import { useRouter } from 'expo-router';
import GrowthChartScreen from '../../screens/growth/GrowthChartScreen';

export default function Chart() {
  const router = useRouter();
  return <GrowthChartScreen onBack={() => router.back()} onAdd={() => router.push('/growth/add' as never)} />;
}