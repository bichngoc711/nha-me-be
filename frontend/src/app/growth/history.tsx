import { useRouter } from 'expo-router';
import HistoryScreen from '../../screens/growth/HistoryScreen';

export default function History() {
  const router = useRouter();
  return (
    <HistoryScreen
      onBack={() => router.back()}
      onAdd={() => router.push('/growth/add' as never)}
      onEdit={(id) => router.push({ pathname: '/growth/edit', params: { id } } as never)}
    />
  );
}