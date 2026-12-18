import { useRouter } from 'expo-router';
import TaskHistoryScreen from '../../screens/tasks/TaskHistoryScreen';
import { useTasksNav } from '../../screens/tasks/useTasksNav';

export default function Page() {
  const router = useRouter();
  const onNavigate = useTasksNav();
  return <TaskHistoryScreen onNavigate={onNavigate} onBack={() => router.back()} />;
}