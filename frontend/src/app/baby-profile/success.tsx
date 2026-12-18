import { useRouter } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import SetupSuccessScreen from '../../screens/baby-profile/SetupSuccessScreen';

export default function Success() {
  const router = useRouter();
  return (
    <RoleGuard allow="mother">
      <SetupSuccessScreen
        onStart={() => router.replace('/tabs/home')}
        onExplore={() => router.replace('/tabs/home')}
      />
    </RoleGuard>
  );
}