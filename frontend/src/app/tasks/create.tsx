import { useLocalSearchParams, useRouter } from 'expo-router';
import CreateTaskScreen from '../../screens/tasks/CreateTaskScreen';
import { useTasksNav } from '../../screens/tasks/useTasksNav';

export default function Page() {
  const router = useRouter();
  const { editId, date } = useLocalSearchParams<{ editId?: string; date?: string }>();
  const onNavigate = useTasksNav();

  return (
    <CreateTaskScreen
      editId={editId}
      initialDate={date}
      onNavigate={onNavigate}
      onBack={() => router.back()}
    />
  );
}