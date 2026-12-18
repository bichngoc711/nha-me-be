import { useRouter } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import AdminHomeScreen from '../../screens/admin/AdminHomeScreen';

export default function Page() {
  const router = useRouter();
  return (
    <RoleGuard allow="admin">
      <AdminHomeScreen onBack={() => router.canGoBack() ? router.back() : router.replace('/admin' as never)} />
    </RoleGuard>
  );
}
