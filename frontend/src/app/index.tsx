import { useFocusEffect, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback } from 'react';
import { View } from 'react-native';
import BrandLoading from '../components/BrandLoading';
import { useAuth } from '../context/AuthContext';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import { resolveNextRoute } from '../services/nextRoute';

export default function Index() {
  const router = useRouter();
  const { ready, userId } = useAuth();

  useFocusEffect(
    useCallback(() => {
      if (!ready || !userId) return;
      let cancelled = false;
      resolveNextRoute(userId).then((route) => {
        if (!cancelled) router.replace(route as any);
      });
      return () => {
        cancelled = true;
      };
    }, [ready, userId, router]),
  );

  if (!ready || userId) return <BrandLoading />;

  return (
    <View style={{ flex: 1 }} onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
      <WelcomeScreen
        onRegisterPress={() => router.push('/auth/register')}
        onLoginPress={() => router.push('/auth/login')}
      />
    </View>
  );
}