import { useRouter } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import AdminVaccineScreen from '../../screens/admin/AdminVaccineScreen';

export default function Page() {
  const router = useRouter();
  return (
    <RoleGuard allow="admin">
      <AdminVaccineScreen onBack={() => router.canGoBack() ? router.back() : router.replace('/admin' as never)} />
    </RoleGuard>
  );
}
