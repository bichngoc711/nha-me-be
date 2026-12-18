import { useRouter } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import AdminGrowthScreen from '../../screens/admin/AdminGrowthScreen';

export default function Page() {
  const router = useRouter();
  return (
    <RoleGuard allow="admin">
      <AdminGrowthScreen onBack={() => router.canGoBack() ? router.back() : router.replace('/admin' as never)} />
    </RoleGuard>
  );
}
