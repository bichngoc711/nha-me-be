import { useRouter } from 'expo-router';
import { changePassword } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import ProfileScreen from '../../screens/mother-profile/ProfileScreen';
import { useNavigate } from '../../utils/navigation';
import { useMother } from '../../screens/mother-profile/MotherContext';
const ROUTES: Record<string, string> = {
  editProfile: '/profile/edit',
  motherInfo: '/profile/edit',
  accountManage: '/profile/manage',
  manageBaby: '/profile/manage',
  addBaby: '/baby-profile/create',
  switchBaby: '/profile/manage',
  babyShared: '/profile/manage',
  invite: '/family/invite',
  familyConnect: '/family/connect',
  hotline: 'tel:18006869',
  displaySettings: '/coming-soon',
  privacy: '/coming-soon',
  terms: '/coming-soon',
  policy: '/coming-soon',
  feedback: '/coming-soon',
  notifications: '/notifications',
  settings: '/coming-soon',
  linkAccount: '/profile/link',
  deleteAccount: '/coming-soon',
};

export default function Profile() {
  const router = useRouter();
  const navigate = useNavigate(ROUTES);
  const { setMother } = useMother();
  const { userId, logout } = useAuth();

  return (
    <ProfileScreen
      onNavigate={(key, params) => navigate(key, params?.id)}
      onChangePassword={async (oldPassword, newPassword) => {
        if (!userId) throw new Error('Chưa đăng nhập.');
        await changePassword(String(userId), oldPassword, newPassword);
      }}
      onLogout={async () => {
        await logout(); 
        setMother(null);
        router.replace('/auth/login' as never);
      }}
    />
  );
}
