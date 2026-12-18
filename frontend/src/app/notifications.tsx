import { useRouter } from 'expo-router';
import NotificationScreen from '../screens/notification/NotificationScreen';
import { useBabyProfile } from '../screens/baby-profile/BabyProfileContext';

export default function NotificationsRoute() {
  const router = useRouter();
  const { userId, profile } = useBabyProfile();
  const childId = (profile as any)?.id as string | undefined;

  return (
    <NotificationScreen
      userId={userId}
      childId={childId}
      onBack={() => router.back()}
      onOpenVaccine={() => router.push('/tabs/vaccine' as never)}
      onOpenTasks={() => router.push('/tasks' as never)}
      onOpenExam={() => router.push('/diary/health-exam' as never)}
      onOpenVaccineDetail={(id) => router.push({ pathname: '/vaccine/detail', params: { id } } as never)}
    />
  );
}