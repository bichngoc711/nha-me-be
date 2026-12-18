import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { getUserId } from '../../api/session';
import { uploadUserAvatar } from '../../api/userApi';
import AvatarScreen from '../../screens/mother-profile/AvatarScreen';
import { firstName, useMother } from '../../screens/mother-profile/MotherContext';

const isLocalUri = (u?: string) => !!u && !/^https?:\/\//i.test(u);

export default function Avatar() {
  const router = useRouter();
  const { mother, refresh } = useMother();

  return (
    <AvatarScreen
      initialUri={mother?.avatarUri}
      displayName={firstName(mother?.fullName) || mother?.fullName || undefined}
      onBack={() => router.back()}
      onSave={async (uri) => {
        const userId = getUserId();
        if (!userId || !isLocalUri(uri)) {
          router.back();
          return;
        }
        try {
          await uploadUserAvatar(userId, uri!);
          await refresh();
          router.back();
        } catch (e) {
          Alert.alert('Không lưu được ảnh đại diện', getErrorMessage(e));
        }
      }}
    />
  );
}
