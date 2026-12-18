import { useRouter } from 'expo-router';
import TodayTasksScreen from '../../screens/tasks/TodayTasksScreen';
import { useTasksNav } from '../../screens/tasks/useTasksNav';

export default function TasksIndex() {
  const router = useRouter();
  const onNavigate = useTasksNav();

  return (
    <TodayTasksScreen
      onNavigate={(key) => {
        if (key === 'back') {
          router.back();
          return;
        }
        onNavigate(key);
      }}
    />
  );
}