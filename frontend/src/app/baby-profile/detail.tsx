import { useRouter } from 'expo-router';
import BabyProfileDetailScreen from '../../screens/baby-profile/BabyProfileDetailScreen';

export default function Detail() {
  const router = useRouter();
  return (
    <BabyProfileDetailScreen
      onBack={() => router.back()}
      onEdit={() => router.push('/baby-profile/edit')}
    />
  );
}