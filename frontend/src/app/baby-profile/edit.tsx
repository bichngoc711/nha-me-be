import { useRouter } from 'expo-router';
import { useBabyProfile } from '../../screens/baby-profile/BabyProfileContext';
import EditBabyProfileScreen from '../../screens/baby-profile/EditBabyProfileScreen';

export default function Edit() {
  const router = useRouter();
  const { babies } = useBabyProfile();

  return (
    <EditBabyProfileScreen
      onBack={() => router.back()}
      onSaved={() => router.back()}
      onDeleted={() => {
        if (babies.length > 1) router.replace('/tabs/home');
        else router.replace('/baby-profile/create');
      }}
    />
  );
}