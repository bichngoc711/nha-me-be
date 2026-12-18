import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';
import FamilyBabyScreen from '../../screens/family/FamilyBabyScreen';
import { useFamily } from '../../screens/family/FamilyContext';
import FamilyWaitingScreen from '../../screens/family/FamilyWaitingScreen';
import HomeScreen from '../../screens/home/HomeScreen';
import { useMother } from '../../screens/mother-profile/MotherContext';

const ROUTES: Record<string, string> = {
  vaccine: '/tabs/vaccine',
  babyDiary: '/tabs/diary?tab=baby',
  momDiary: '/tabs/diary?tab=mom',
  chatbot: '/chatbot',
  reminders: '/tasks',
  growth: '/growth',
  vaccineSchedule: '/tabs/vaccine',
  todayLog: '/tabs/diary',
  growthChart: '/growth/chart',
  notifications: '/notifications',
  addBaby: '/baby-profile/create',
  manageBaby: '/baby-profile/manage',
};

const FAMILY_ROUTES: Record<string, string> = {
  vaccination: '/tabs/vaccine',
  growth: '/growth',
  diaries: '/tabs/diary',
};

export default function Home() {
  const router = useRouter();
  const { role, roleReady } = useMother();
  const { connection, refresh } = useFamily();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!roleReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (role === 'relative') {
    if (connection.status !== 'approved') {
      return <FamilyWaitingScreen onConnect={() => router.push('/family/connect' as never)} />;
    }
    return (
      <FamilyBabyScreen
        onNavigate={(key) => {
          const path = FAMILY_ROUTES[key];
          if (path) router.push(path as never);
          else console.warn('Chưa khai báo route xem cho mục:', key);
        }}
      />
    );
  }


  return (
    <HomeScreen
      onNavigate={(key) => {
        const path = ROUTES[key];
        if (path) router.push(path as never);
        else console.warn('Chưa khai báo route cho key:', key);
      }}
    />
  );
}