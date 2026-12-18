import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useBabyProfile } from '../../screens/baby-profile/BabyProfileContext';
import ManageProfilesScreen from '../../screens/mother-profile/ManageProfilesScreen';

export default function Manage() {
  const router = useRouter();
  const { switchBaby } = useBabyProfile();
  const { logout } = useAuth();

  return (
    <ManageProfilesScreen
      onBack={() => router.back()}
      onNavigate={(key, id) => {
        switch (key) {
          case 'addBaby':
            router.push('/baby-profile/create');
            break;
          case 'babyProfile':
          case 'babyShared':
            if (id) switchBaby(id); 
            router.push('/baby-profile/detail');
            break;
          case 'switchBaby':
            if (id) switchBaby(id);
            break;
          case 'invite':
            router.push('/family/invite' as never);
            break;
          default:
            router.push('/coming-soon' as never);
        }
      }}
      onLogout={async () => {
        await logout(); 
        router.replace('/auth/login' as never);
      }}
    />
  );
}