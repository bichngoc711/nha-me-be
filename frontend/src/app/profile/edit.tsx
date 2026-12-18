import { useRouter } from 'expo-router';
import EditProfileScreen from '../../screens/mother-profile/EditProfileScreen';
import { useNavigate } from '../../utils/navigation';

const ROUTES = {
  avatar: '/profile/avatar',
  linkAccount: '/profile/link',
  changePhone: '/coming-soon',
  verifyEmail: '/coming-soon',
};

export default function Edit() {
  const router = useRouter();
  const navigate = useNavigate(ROUTES);
  return <EditProfileScreen onBack={() => router.back()} onNavigate={navigate} />;
}