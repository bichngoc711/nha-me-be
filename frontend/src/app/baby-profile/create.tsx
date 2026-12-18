import { router } from 'expo-router';
import RoleGuard from '../../components/RoleGuard';
import CreateBabyProfileScreen from '../../screens/baby-profile/CreateBabyProfileScreen';

export default function CreateBabyRoute() {
  const afterSaved = () => router.replace('/');
  const toHome = () => router.replace('/tabs/home');

  return (
    <RoleGuard allow="mother">
      <CreateBabyProfileScreen
        onBack={() => (router.canGoBack() ? router.back() : toHome())}
        onSaved={afterSaved}
        onSkip={toHome}
      />
    </RoleGuard>
  );
}