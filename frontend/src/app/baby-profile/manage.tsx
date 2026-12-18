import { useRouter } from 'expo-router';
import ManageProfilesScreen from '../../screens/mother-profile/ManageProfilesScreen';
import { useMother } from '../../screens/mother-profile/MotherContext';

const ROUTES: Record<string, string> = {
  addBaby: '/baby-profile/create',
  invite: '/family/invite', 
};

export default function ManageProfiles() {
  const router = useRouter();
  const { setMother } = useMother();

  return (
    <ManageProfilesScreen
      onBack={() => router.back()}
      onNavigate={(key, id) => {
        const path = ROUTES[key];
        if (path) {
          router.push(path as never);
          return;
        }
        console.warn('Chưa khai báo route cho key:', key, id);
      }}
      onLogout={() => {
        setMother(null); 
        router.replace('/auth/login');
      }}
    />
  );
}