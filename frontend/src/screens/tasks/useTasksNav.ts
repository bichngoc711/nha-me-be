
import { useRouter } from 'expo-router';

export function useTasksNav() {
  const router = useRouter();

  return (key: string) => {
    const [name, arg] = key.split(':');

    switch (name) {
      case 'back':
        router.back();
        break;

      case 'createTask':
        router.push({
          pathname: '/tasks/create',
          params: arg ? { date: arg } : {},
        } as any);
        break;

      case 'editTask':
        if (!arg) return;
        router.push({
          pathname: '/tasks/create',
          params: { editId: arg },
        } as any);
        break;

      case 'upcoming':
        router.push('/tasks/upcoming' as any);
        break;

      case 'history':
        router.push('/tasks/history' as any);
        break;

      case 'diary':
        router.navigate('/tabs/diary' as any);
        break;

      case 'tasksHome':
        router.navigate('/tabs/tasks' as any);
        break;

      default:
        console.warn('Tasks navigation key chưa được xử lý:', key);
    }
  };
}
