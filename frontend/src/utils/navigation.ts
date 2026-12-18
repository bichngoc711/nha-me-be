import { useRouter } from 'expo-router';
import { Linking } from 'react-native';

export function useNavigate(routes: Record<string, string>) {
  const router = useRouter();

  return (key: string, id?: string) => {
    const path = routes[key];

    if (!path) {
      console.warn('Chưa khai báo route cho key:', key);
      return;
    }

    if (path.startsWith('tel:')) {
      Linking.openURL(path);
      return;
    }

    router.push((id ? { pathname: path, params: { id } } : path) as never);
  };
}