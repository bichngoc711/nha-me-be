import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { IconButton, layout } from '../../components/common';
import { colors, type } from '../../constants/theme';
import { useDiaryNavigate } from '../../hooks/useDiaryNavigate';
import { todayLabel } from '../../utils/date';
import BabySwitcher from '../baby-profile/BabySwitcher';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import BabyCareDiary from './baby/BabyCareDiary';
import AllEntriesScreen from './mother/AllEntriesScreen';
import MealLogScreen from './mother/MealLogScreen';
import MoodLogScreen from './mother/MoodLogScreen';
import MotherDiary from './mother/MotherDiary';
import NoteScreen from './mother/NoteScreen';
import { MomEntry } from './types';
import { useMotherDiary } from './useMotherDiary';

type Tab = 'mom' | 'baby';
type Sub = null | 'meal' | 'mood' | 'note' | 'all';
type Props = { onNavigate?: (key: string) => void };

const SEGMENTS: { key: Tab; label: string }[] = [
  { key: 'mom', label: 'Nhật ký của mẹ' },
  { key: 'baby', label: 'Nhật ký chăm con' },
];

export default function DiaryScreen({ onNavigate }: Props) {
  const router = useRouter();
  const defaultNavigate = useDiaryNavigate();
  const navigate = onNavigate ?? defaultNavigate;
  const { userId } = useBabyProfile();
  const { entries, loading, error, reload, add, remove } = useMotherDiary(userId);
  const removeEntry = async (id: string) => {
    try {
      await remove(id);
    } catch (err) {
      Alert.alert('Không xóa được', getErrorMessage(err));
    }
  };

  const [tab, setTab] = useState<Tab>('mom');
  const [sub, setSub] = useState<Sub>(null);
  const go = (key: string) => () => navigate(key);

  const back = () => setSub(null);
  const save = async (e: MomEntry) => {
    try {
      await add(e);
      setSub(null);
    } catch (err) {
      Alert.alert('Không lưu được', getErrorMessage(err));
    }
  };

  if (sub === 'meal') return <MealLogScreen onBack={back} onSave={save} />;
  if (sub === 'mood') return <MoodLogScreen onBack={back} onSave={save} />;
  if (sub === 'note') return <NoteScreen onBack={back} onSave={save} />;
  if (sub === 'all') return <AllEntriesScreen entries={entries} onBack={back} onDelete={removeEntry} />;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <BabySwitcher
          extra={
            <View style={[layout.row, { gap: 4 }]}>
              <Ionicons name="calendar-outline" size={12} color={colors.muted} />
              <Text style={type.body}>{todayLabel()}</Text>
            </View>
          }
          right={
            <>
              <IconButton name="trending-up" onPress={go('growth')} />
              <IconButton name="notifications-outline" onPress={go('notifications')} dot />
            </>
          }
        />

        <View style={s.segment}>
          {SEGMENTS.map((seg) => {
            const active = seg.key === tab;
            return (
              <Pressable key={seg.key} onPress={() => setTab(seg.key)} style={[s.segItem, active && s.segActive]}>
                <Text style={[s.segText, { color: active ? colors.onPrimary : colors.muted }]}>{seg.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {tab === 'baby' ? (
          <BabyCareDiary onNavigate={navigate} />
        ) : (
          <MotherDiary
            entries={entries}
            loading={loading}
            error={error}
            onRetry={reload}
            onOpen={(key) => setSub(key as Sub)}
            userId={userId}
            onDelete={removeEntry}
            onAddExam={() => router.push('/diary/health-exam' as any)}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 24, gap: 16 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: colors.soft },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  segActive: { backgroundColor: colors.primary },
  segText: { ...type.label, fontSize: 13 },
});