import { useRouter } from 'expo-router';
import RegisterSuccessScreen from '../../screens/auth/RegisterSuccessScreen';
import { useMother } from '../../screens/mother-profile/MotherContext';

const maskPhone = (phone = '') =>
  phone.length > 4 ? `${phone.slice(0, 2)}••••••••${phone.slice(-2)}` : phone;

export default function RegisterSuccess() {
  const router = useRouter();
  const { mother } = useMother();

  return (
    <RegisterSuccessScreen
      maskedPhone={maskPhone(mother?.phone)}
      onBackPress={() => router.replace('/')}
      onLaterPress={() => router.replace('/tabs/home')}
      onSetupBabyPress={() => router.replace('/baby-profile/create')}
    />
  );
}