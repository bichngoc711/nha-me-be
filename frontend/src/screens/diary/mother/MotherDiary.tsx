import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { restorePhone } from '../../../utils/phone';
import DetailSheet from '../DetailSheet';
import { getErrorMessage } from '../../../api/client';
import { healthExamApi, Rec } from '../../../api/extrasApi';
import SwipeToDelete from '../../../components/SwipeToDelete';
import { syncExamReminders } from '../../../services/reminders';
import { Card, IconBubble, layout, Link, SectionHeader } from '../../../components/common';
import { ICONS } from '../../../constants/icons';
import { accentAt, colors, radius, shadow, type } from '../../../constants/theme';
import EntryCard from './EntryCard';
import { MOM_QUICK, MomEntry } from '../types';

type Props = {
  entries: MomEntry[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onOpen: (key: string) => void;
  userId?: string | null;
  onDelete?: (id: string) => void;
  onAddExam?: () => void;
};

const fmtDay = (v: unknown) => {
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? '—' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export default function MotherDiary({ entries, loading, error, onRetry, onOpen, userId, onDelete, onAddExam }: Props) {
  const [exams, setExams] = useState<Rec[]>([]);
  const [pickedExam, setPickedExam] = useState<Rec | null>(null);

  const loadExams = useCallback(() => {
    if (!userId) return;
    healthExamApi
      .list(userId)
      .then((rows) => {
        const now = Date.now() - 86400000;
        const upcoming = rows.filter((x) => new Date(x.scheduledDate).getTime() >= now);
        upcoming.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
        setExams(upcoming);
        void syncExamReminders(rows as any);
      })
      .catch(() => {});
  }, [userId]);
  useFocusEffect(loadExams);

  const removeExam = (x: Rec) =>
    Alert.alert('Xóa lịch khám?', `"${x.title}" sẽ bị xóa.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await healthExamApi.remove(userId!, String(x.ID));
            loadExams();
          } catch (e) {
            Alert.alert('Không xóa được', getErrorMessage(e));
          }
        },
      },
    ]);

  return (
    <>
      <View style={{ gap: 10 }}>
        <SectionHeader title="Ghi chép nhanh 💗" />
        <View style={[layout.row, { gap: 10 }]}>
          {MOM_QUICK.map((q, i) => (
            <Pressable key={q.route} onPress={() => onOpen(q.route)} style={({ pressed }) => [s.quick, pressed && s.pressed]}>
              <IconBubble emoji={q.emoji} size={50} square bg={accentAt(i).bg} />
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{q.label}</Text>
              <Text style={[type.body, s.sub]} numberOfLines={2}>{q.sub}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeader title="Nhật ký gần đây 📒" right={<Link label="Xem tất cả" onPress={() => onOpen('all')} />} />

        {error ? (
          <Pressable onPress={onRetry}>
            <Card style={s.empty}>
              <Text style={[type.body, { textAlign: 'center' }]}>{error}</Text>
              <Text style={[type.label, { color: colors.accent }]}>Chạm để thử lại</Text>
            </Card>
          </Pressable>
        ) : loading && entries.length === 0 ? (
          <Card style={s.empty}>
            <Text style={type.body}>Đang tải nhật ký...</Text>
          </Card>
        ) : entries.length === 0 ? (
          <Card style={s.empty}>
            <IconBubble emoji={ICONS.note} size={64} bg={colors.soft} />
            <Text style={[type.h2, { fontSize: 15 }]}>Chưa có nhật ký nào</Text>
            <Text style={[type.body, { textAlign: 'center' }]}>
              Mẹ hãy ghi chép đầu tiên nhé, mỗi ngày một chút thôi cũng được ✨
            </Text>
          </Card>
        ) : (
          entries.slice(0, 3).map((e) => <EntryCard key={e.id} entry={e} onDelete={onDelete} />)
        )}
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeader title="Lịch khám của mẹ 🩺" right={<Link label="+ Tạo lịch khám" onPress={() => onAddExam?.()} />} />
        {exams.length === 0 ? (
          <Pressable onPress={() => onAddExam?.()}>
            <Card style={s.empty}>
              <Text style={[type.h2, { fontSize: 15 }]}>Chưa có lịch khám sắp tới</Text>
              <Text style={[type.body, { textAlign: 'center' }]}>Chạm để tạo lịch khám và nhận nhắc trước ngày khám.</Text>
            </Card>
          </Pressable>
        ) : (
          exams.slice(0, 3).map((x) => (
            <SwipeToDelete key={String(x.ID)} onDelete={() => removeExam(x)}>
              <Pressable onPress={() => setPickedExam(x)}>
                <Card style={{ padding: 12, gap: 4 }}>
                  <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{x.title}</Text>
                  <Text style={type.body}>{fmtDay(x.scheduledDate)} · {x.examinationSite}</Text>
                  {x.reminder ? <Text style={[type.caption, { color: colors.accent }]}>Có nhắc lịch</Text> : null}
                </Card>
              </Pressable>
            </SwipeToDelete>
          ))
        )}
      </View>
      {pickedExam && (
        <DetailSheet
          emoji="🩺"
          title={String(pickedExam.title ?? 'Lịch khám')}
          subtitle={fmtDay(pickedExam.scheduledDate)}
          rows={[
            { label: 'Ngày khám', value: fmtDay(pickedExam.scheduledDate) },
            { label: 'Nơi khám', value: pickedExam.examinationSite },
            { label: 'Bác sĩ', value: pickedExam.doctorName },
            { label: 'Liên hệ', value: pickedExam.medicalContactPhoneNumber ? restorePhone(pickedExam.medicalContactPhoneNumber) : null },
            { label: 'Mục đích', value: pickedExam.purpose },
            { label: 'Kết quả', value: pickedExam.result },
            { label: 'Nhắc lịch', value: pickedExam.reminder ? 'Có (trước 2 ngày)' : 'Không' },
          ]}
          onClose={() => setPickedExam(null)}
        />
      )}
    </>
  );
}

const s = StyleSheet.create({
  quick: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 6,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.9 },
  sub: { fontSize: 10, lineHeight: 14, textAlign: 'center' },
  empty: { padding: 20, alignItems: 'center', gap: 8 },
});