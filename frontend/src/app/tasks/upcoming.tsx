import { useRouter } from 'expo-router';
import UpcomingTasksScreen from '../../screens/tasks/UpcomingTasksScreen';
import { useTasksNav } from '../../screens/tasks/useTasksNav';

export default function Page() {
  const router = useRouter();
  const onNavigate = useTasksNav();
  return <UpcomingTasksScreen onNavigate={onNavigate} onBack={() => router.back()} />;
}