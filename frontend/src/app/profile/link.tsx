import { useRouter } from 'expo-router';
import LinkAccountScreen from '../../screens/mother-profile/LinkAccountScreen';

export default function Link() {
  const router = useRouter();

  return <LinkAccountScreen onBack={() => router.back()} />;
}