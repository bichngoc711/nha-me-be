import { useRouter } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import FamilyConnectScreen from '../../screens/family/FamilyConnectScreen';

export default function FamilyConnect() {
  const router = useRouter();
  return (
    <RoleGuard allow="relative">
      <FamilyConnectScreen
        onBack={router.canGoBack() ? () => router.back() : undefined}
        onDone={() => router.replace('/tabs/home')}
      />
    </RoleGuard>
  );
}