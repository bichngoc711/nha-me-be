import { useRouter } from 'expo-router';
import GrowthScreen from '../../screens/growth/GrowthScreen';

export default function GrowthRoute() {
  const router = useRouter();
  return (
    <GrowthScreen
      onBack={() => router.back()}
      onAdd={() => router.push('/growth/add' as never)}
      onHistory={() => router.push('/growth/history' as never)}
      onChart={() => router.push('/growth/chart' as never)}
      onOverview={() => router.push('/growth/overview' as never)}
      onEdit={(id) => router.push({ pathname: '/growth/edit', params: { id } } as never)}
    />
  );
}