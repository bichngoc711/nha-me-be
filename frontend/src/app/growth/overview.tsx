import { useRouter } from 'expo-router';
import OverviewScreen from '../../screens/growth/OverviewScreen';

export default function Overview() {
  const router = useRouter();
  return <OverviewScreen onBack={() => router.back()} onAdd={() => router.push('/growth/add' as never)} />;
}