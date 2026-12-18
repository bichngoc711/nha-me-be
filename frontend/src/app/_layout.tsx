import { Stack, useRouter, useSegments } from 'expo-router';
import { ReactNode, useEffect } from 'react';
import { Alert, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppLockGate from '../components/AppLockGate';
import { OfflineBanner } from '../components/OfflineBanner';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ThemeBoundary, ThemeProvider } from '../context/ThemeContext';
import { OfflineProvider } from '../provider/OfflineProvider';
import { BabyProfileProvider } from '../screens/baby-profile/BabyProfileContext';
import { FamilyProvider } from '../screens/family/FamilyContext';
import { GrowthProvider } from '../screens/growth/GrowthContext';
import { startNotificationPolling, stopNotificationPolling } from '../services/notifications/backgroundNotify';
import { taskStore } from '../screens/tasks/taskData';
import { LinksProvider } from '../screens/mother-profile/LinksContext';
import { MotherProvider } from '../screens/mother-profile/MotherContext';


let Notifs: any = null;
try {
  Notifs = require('expo-notifications');
} catch {
  Notifs = null;
}
let coldTapHandled = false;
if (!__DEV__) {
  console.log = () => {};
}

const PROTECTED = new Set([
  'tabs', 'baby-profile', 'family', 'growth', 'diary', 'vaccine', 'tasks',
  'chatbot', 'profile', 'notifications', 'admin',
]);

function AuthGate() {
  const { ready, userId, sessionExpired } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const first = String(segments[0] ?? '');

  useEffect(() => {
    if (!ready || userId) return;
    if (PROTECTED.has(first)) router.replace('/auth/login' as never);
  }, [ready, userId, first, router]);

  useEffect(() => {
    if (sessionExpired) {
      Alert.alert('Phiên đăng nhập đã hết hạn', 'Vui lòng đăng nhập lại. Dữ liệu chưa đồng bộ vẫn được giữ lại.');
    }
  }, [sessionExpired]);

  return null;
}

function NotificationPoller() {
  const { userId } = useAuth();
  useEffect(() => {
    if (userId) {
      startNotificationPolling();
      void taskStore.refresh();
    } else stopNotificationPolling();
    return () => {
      stopNotificationPolling();
    };
  }, [userId]);
  return null;
}

function NotificationTapHandler() {
  const router = useRouter();
  const { userId } = useAuth();

  useEffect(() => {
    if (!Notifs || !userId) return;

    const open = (resp: any) => {
      const d = resp?.notification?.request?.content?.data ?? {};
      const route = d.route ?? (d.kind === 'server-notification' ? '/notifications' : undefined);
      if (typeof route !== 'string' || !route.startsWith('/')) return;
      setTimeout(() => {
        try {
          router.push(route as never);
        } catch {}
      }, 0);
    };

    if (!coldTapHandled) {
      coldTapHandled = true;
      Notifs.getLastNotificationResponseAsync?.()
        .then((r: any) => r && open(r))
        .catch(() => {});
    }
    const sub = Notifs.addNotificationResponseReceivedListener?.(open);
    return () => sub?.remove?.();
  }, [userId, router]);

  return null;
}

function BabyScope({ children }: { children: ReactNode }) {
  const { userId } = useAuth();

  return (
    <BabyProfileProvider userId={userId}>
      <GrowthProvider>{children}</GrowthProvider>
    </BabyProfileProvider>
  );
}

function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <OfflineProvider>
        <ThemeProvider>
          <MotherProvider>
            <LinksProvider>
              <FamilyProvider>
                <BabyScope>
                  <ThemeBoundary>
                  <View style={{ flex: 1 }}>
                  <AuthGate />
                  <NotificationPoller />
                  <NotificationTapHandler />
                  <OfflineBanner />
                  <AppLockGate />
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="auth/register" />
                    <Stack.Screen name="auth/login" />
                    <Stack.Screen name="auth/otp" />
                    <Stack.Screen name="auth/register-success" />
                    <Stack.Screen name="baby-profile/create" />
                    <Stack.Screen name="baby-profile/success" />
                    <Stack.Screen name="family/connect" />
                    <Stack.Screen name="family/invite" />
                    <Stack.Screen name="tabs" />
                    <Stack.Screen name="notifications" />
                    <Stack.Screen name="coming-soon" />
                  </Stack>
                  </View>
                  </ThemeBoundary>
                </BabyScope>
              </FamilyProvider>
            </LinksProvider>
          </MotherProvider>
        </ThemeProvider>
        </OfflineProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

export default RootLayout;
