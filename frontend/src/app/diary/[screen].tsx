import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ComponentType } from 'react';
import { FormProps } from '../../components/form';
import { useDiaryNavigate } from '../../hooks/useDiaryNavigate';
import AddDiaperScreen from '../../screens/diary/baby/AddDiaperScreen';
import AddFeedingScreen from '../../screens/diary/baby/AddFeedingScreen';
import AddSleepScreen from '../../screens/diary/baby/AddSleepScreen';
import DailySummaryScreen from '../../screens/diary/baby/DailySummaryScreen';
import HealthExamScreen from '../../screens/diary/mother/HealthExamScreen';

const SCREENS: Record<string, ComponentType<FormProps>> = {
  'add-feeding': AddFeedingScreen,
  'add-sleep': AddSleepScreen,
  'add-diaper': AddDiaperScreen,
  summary: DailySummaryScreen,
  'health-exam': HealthExamScreen,
};

export default function DiaryDetail() {
  const { screen } = useLocalSearchParams<{ screen: string }>();
  const router = useRouter();
  const navigate = useDiaryNavigate();
  const Screen = screen ? SCREENS[screen] : undefined;

  if (!Screen) {
    console.warn('[DiaryDetail] không có màn:', screen);
    return <Redirect href={'/tabs/diary' as any} />;
  }
  return <Screen onBack={() => router.back()} onSaved={() => router.back()} onNavigate={navigate} />;
}