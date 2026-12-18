import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import SwipeToDelete from '../../components/SwipeToDelete';
import { healthExamApi, Rec } from '../../api/extrasApi';
import { storage } from '../../services/offline/storage';
import { getErrorMessage } from '../../api/client';
import { notificationsApi } from '../../api/notificationApi';
import { getUserId } from '../../api/session';
import { colors, type } from '../../constants/theme';
import { parseDate, useLoadVaccines, useVaccineState } from '../vaccine/VaccineData';
import { addDays, dayLabel, occurrencesOn, startOfDay, useTasks, useTaskSync } from '../tasks/taskData';

type Props = {
  userId?: string | null;
  childId?: string;
  onOpenVaccineDetail?: (id: string) => void;
  onOpenTasks?: () => void;
  onOpenExam?: () => void;
  onBack?: () => void;
  onOpenSettings?: () => void;
  onOpenVaccine?: () => void;
};

type Kind = 'vaccine' | 'reminder' | 'growth' | 'other';

type Noti = {
  id: string;
  title: string;
  body: string;
  kind: Kind;
  createdAt: Date | null;
  unread: boolean;
  timeText?: string;
  linkLabel?: string;
};

const PINK_BG = '#FFF0F3';
const PAGE_BG = '#FFF5F7';
const BTN = '#EE6C8B';
const GLOW = '#FFB5C3';


const pick = (...vals: any[]) => vals.find((v) => v !== undefined && v !== null);

const kindOf = (t: string): Kind => {
  const s = t.toLowerCase();
  if (s.includes('vaccin') || s.includes('injection') || s.includes('tiem')) return 'vaccine';
  if (s.includes('remind') || s.includes('task') || s.includes('schedule') || s.includes('examination')) return 'reminder';
  if (s.includes('grow')) return 'growth';
  return 'other';
};

const TITLE_BY_TYPE: Record<string, string> = {
  injection: 'Nhắc lịch tiêm chủng',
  'health examination': 'Nhắc lịch khám sức khỏe',
  'scheduled task': 'Nhắc công việc',
  system: 'Thông báo hệ thống',
};

const toNoti = (r: Record<string, any>): Noti => {
  const created = pick(r.createdAt, r.datetime, r.sentAt, r.date);
  const d = created ? new Date(created) : null;
  const status = String(pick(r.status, '')).toLowerCase();
  const read = pick(r.isRead, r.read, r.seen) ?? (status === 'read' || status === 'seen');
  return {
    id: String(pick(r.ID, r.id, r.notificationID)),
    title: String(pick(r.title, r.subject, TITLE_BY_TYPE[String(r.type ?? '').toLowerCase()], 'Thông báo')),
    body: String(pick(r.content, r.body, r.message, r.description, '')),
    kind: kindOf(String(pick(r.type, r.category, ''))),
    createdAt: d && !Number.isNaN(d.getTime()) ? d : null,
    unread: !read,
  };
};

const p2 = (n: number) => String(n).padStart(2, '0');
const isToday = (d: Date | null) => {
  if (!d) return false;
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
};
const timeLabel = (d: Date | null) => {
  if (!d) return '';
  return isToday(d) ? `${p2(d.getHours())}:${p2(d.getMinutes())}` : `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const isValidId = (id?: string | null): id is string => !!id && id !== 'undefined' && id !== 'null';

const ICON: Record<Kind, { lib: 'ion' | 'mc'; name: any }> = {
  vaccine: { lib: 'mc', name: 'needle' },
  reminder: { lib: 'ion', name: 'alarm' },
  growth: { lib: 'mc', name: 'ruler' },
  other: { lib: 'ion', name: 'notifications' },
};

export default function NotificationScreen({ userId: userIdProp, childId, onBack, onOpenSettings, onOpenVaccine, onOpenVaccineDetail, onOpenTasks, onOpenExam }: Props) {
  const rawId = userIdProp ?? getUserId();
  const userId = rawId == null ? null : String(rawId);
  const validUser = isValidId(userId);

  const [items, setItems] = useState<Noti[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exams, setExams] = useState<Rec[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const hiddenKey = `notify:hidden:${userId}`;

  const load = useCallback(async () => {
    if (!isValidId(userId)) return;
    setLoading(true);
    setError(null);
    healthExamApi.list(userId).then(setExams).catch(() => {});
    try {
      const list = (await notificationsApi.listOfUser(userId)).map(toNoti);
      list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      setItems(list);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!validUser) return;
    storage.get<string[]>(hiddenKey).then((v) => setHidden(new Set(v ?? []))).catch(() => {});
  }, [validUser, hiddenKey]);

  const hide = (id: string) =>
    setHidden((prev) => {
      const next = new Set(prev).add(id);
      storage.set(hiddenKey, Array.from(next).slice(-300)).catch(() => {});
      return next;
    });

  const removeOne = async (id: string) => {
    const target = items.find((n) => n.id === id);
    if (!target) return;
    setItems((prev) => prev.filter((n) => n.id !== id));
    try {
      await notificationsApi.remove([id]);
    } catch (e) {
      setItems((prev) => [...prev, target].sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)));
      Alert.alert('Không xóa được', getErrorMessage(e));
    }
  };

  const removeAll = () => {
    if (!items.length) return;
    Alert.alert('Xóa tất cả thông báo?', 'Các thông báo từ hệ thống sẽ bị xóa và không khôi phục được.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa tất cả',
        style: 'destructive',
        onPress: async () => {
          const ids = items.map((n) => n.id);
          const backup = items;
          setItems([]);
          try {
            await notificationsApi.remove(ids);
          } catch (e) {
            setItems(backup);
            Alert.alert('Không xóa được', getErrorMessage(e));
          }
        },
      },
    ]);
  };

  useLoadVaccines(childId);
  const { items: vaccines } = useVaccineState();
  const appts = useMemo(
    () =>
      vaccines
        .filter((v) => v.date && v.status !== 'done')
        .map((v) => ({ v, d: parseDate(v.date!) }))
        .filter((x) => !!x.d)
        .sort((a, b) => a.d!.getTime() - b.d!.getTime())
        .slice(0, 5)
        .map(({ v, d }) => ({
          vaccineId: v.id,
          n: {
            id: `appt:${v.id}`,
            title: `${v.status === 'overdue' ? 'Trễ hẹn tiêm' : 'Lịch hẹn tiêm'}: ${v.name}`,
            body: `Ngày hẹn ${v.date}${v.purpose ? ` · ${v.purpose}` : ''}`,
            kind: 'vaccine' as Kind,
            createdAt: d,
            unread: false,
            timeText: `Hẹn ${v.date}`,
          } as Noti,
        }))
        .filter((x) => !hidden.has(x.n.id)),
    [vaccines, hidden],
  );

  useTaskSync();
  const taskState = useTasks();
  const taskItems = useMemo(() => {
    const now = new Date();
    const hhmm = `${p2(now.getHours())}:${p2(now.getMinutes())}`;
    const out: { n: Noti; at: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const day = addDays(startOfDay(now), i);
      for (const o of occurrencesOn(taskState, day)) {
        if (o.done) continue;
        if (i === 0 && o.time < hhmm) continue;
        out.push({
          at: day.getTime(),
          n: {
            id: `task:${o.key}`,
            title: o.task.title || 'Nhắc việc',
            body: o.task.desc || '',
            kind: 'reminder',
            createdAt: day,
            unread: false,
            timeText: `${dayLabel(day)} · ${o.time}`,
            linkLabel: 'Xem công việc',
          },
        });
      }
    }
    return out.map((x) => x.n).filter((n) => !hidden.has(n.id)).slice(0, 5);
  }, [taskState, hidden]);

  const examItems = useMemo(() => {
    const start = startOfDay(new Date()).getTime();
    return exams
      .map((x) => ({ x, d: new Date(String(x.scheduledDate)) }))
      .filter(({ d }) => !Number.isNaN(d.getTime()) && d.getTime() >= start)
      .sort((a, b) => a.d.getTime() - b.d.getTime())
      .map(({ x, d }) => ({
        id: `exam:${x.ID}@${x.scheduledDate}`,
        title: `Lịch khám: ${x.title ?? 'Khám sức khỏe'}`,
        body: [x.examinationSite, x.doctorName].filter(Boolean).join(' · '),
        kind: 'reminder' as Kind,
        createdAt: d,
        unread: false,
        timeText: `Hẹn ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`,
        linkLabel: 'Xem lịch khám',
      }))
      .filter((n) => !hidden.has(n.id))
      .slice(0, 5) as Noti[];
  }, [exams, hidden]);

  const today = useMemo(() => items.filter((n) => isToday(n.createdAt)), [items]);
  const earlier = useMemo(() => items.filter((n) => !isToday(n.createdAt)), [items]);
  const newCount = today.filter((n) => n.unread).length;
  const unreadTotal = items.filter((n) => n.unread).length;

  const setUnread = (ids: string[], unread: boolean) =>
    setItems((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, unread } : n)));


  const markRead = async (id: string) => {
    const target = items.find((n) => n.id === id);
    if (!target?.unread) return;
    setUnread([id], false);
    try {
      await notificationsApi.markRead([id]);
    } catch {
      setUnread([id], true);
    }
  };

  const markAllRead = async () => {
    if (!isValidId(userId) || unreadTotal === 0) return;
    const ids = items.filter((n) => n.unread).map((n) => n.id);
    setUnread(ids, false);
    try {
      await notificationsApi.markAllRead(userId);
    } catch {
      setUnread(ids, true);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <Pressable onPress={onBack} hitSlop={10} style={s.topBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[type.h2, s.topTitle]}>Thông Báo</Text>
        <Pressable onPress={onOpenSettings} hitSlop={10} style={[s.topBtn, { alignItems: 'flex-end' }]}>
          <Ionicons name="settings-outline" size={22} color={colors.icon} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && items.length > 0} onRefresh={load} tintColor={BTN} />}
      >
        {items.length > 0 && (
          <View style={s.actions}>
            <Pressable onPress={removeAll} style={[s.readAll, { alignSelf: 'auto' }]} hitSlop={8}>
              <Ionicons name="trash-outline" size={16} color={BTN} />
              <Text style={s.readAllText}>Xóa tất cả</Text>
            </Pressable>
            {unreadTotal > 0 ? (
              <Pressable onPress={markAllRead} style={[s.readAll, { alignSelf: 'auto' }]} hitSlop={8}>
                <Ionicons name="checkmark-done-outline" size={16} color={BTN} />
                <Text style={s.readAllText}>Đánh dấu tất cả đã đọc</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        {!validUser && <Text style={[type.body, s.center]}>Mẹ đăng nhập để xem thông báo nhé.</Text>}
        {validUser && loading && items.length === 0 && <Text style={[type.body, s.center]}>Đang tải thông báo...</Text>}
        {validUser && !!error && (
          <Pressable onPress={load} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={[type.body, s.center]}>{error}</Text>
            <Text style={[type.label, { color: BTN }]}>Chạm để thử lại</Text>
          </Pressable>
        )}

        {appts.length > 0 && (
          <>
            <View style={s.sectionRow}>
              <View style={s.sectionLeft}>
                <View style={[s.dot, { backgroundColor: BTN }]} />
                <Text style={s.sectionText}>LỊCH HẸN TIÊM SẮP TỚI</Text>
              </View>
            </View>

            {appts.map(({ n, vaccineId }) => (
              <SwipeToDelete key={n.id} onDelete={() => hide(n.id)}>
                <NotiCard
                  item={n}
                  onPress={() => onOpenVaccineDetail?.(vaccineId)}
                  onLink={() => onOpenVaccineDetail?.(vaccineId)}
                />
              </SwipeToDelete>
            ))}
          </>
        )}

        {taskItems.length > 0 && (
          <>
            <View style={s.sectionRow}>
              <View style={s.sectionLeft}>
                <View style={[s.dot, { backgroundColor: BTN }]} />
                <Text style={s.sectionText}>LỊCH CÔNG VIỆC SẮP TỚI</Text>
              </View>
            </View>

            {taskItems.map((n) => (
              <SwipeToDelete key={n.id} onDelete={() => hide(n.id)}>
                <NotiCard item={n} onPress={() => onOpenTasks?.()} onLink={() => onOpenTasks?.()} />
              </SwipeToDelete>
            ))}
          </>
        )}

        {examItems.length > 0 && (
          <>
            <View style={s.sectionRow}>
              <View style={s.sectionLeft}>
                <View style={[s.dot, { backgroundColor: BTN }]} />
                <Text style={s.sectionText}>LỊCH KHÁM CỦA MẸ</Text>
              </View>
            </View>

            {examItems.map((n) => (
              <SwipeToDelete key={n.id} onDelete={() => hide(n.id)}>
                <NotiCard item={n} onPress={() => onOpenExam?.()} onLink={() => onOpenExam?.()} />
              </SwipeToDelete>
            ))}
          </>
        )}

        {today.length > 0 && (
          <View style={s.sectionRow}>
            <View style={s.sectionLeft}>
              <View style={[s.dot, { backgroundColor: BTN }]} />
              <Text style={s.sectionText}>HÔM NAY</Text>
            </View>
            {newCount > 0 && <Text style={s.newText}>{newCount} mới</Text>}
          </View>
        )}

        {today.map((n) => (
          <SwipeToDelete key={n.id} onDelete={() => removeOne(n.id)}>
            <NotiCard
              item={n}
              onPress={() => markRead(n.id)}
              onLink={() => {
                markRead(n.id);
                onOpenVaccine?.();
              }}
            />
          </SwipeToDelete>
        ))}

        {earlier.length > 0 && (
          <>
            <View style={[s.sectionRow, { marginTop: 8 }]}>
              <View style={s.sectionLeft}>
                <View style={[s.dot, { backgroundColor: colors.placeholder, opacity: 0.5 }]} />
                <Text style={[s.sectionText, { color: colors.muted }]}>TRƯỚC ĐÓ</Text>
              </View>
            </View>

            {earlier.map((n) => (
              <SwipeToDelete key={n.id} onDelete={() => removeOne(n.id)}>
                <NotiCard
                  item={n}
                  onPress={() => markRead(n.id)}
                  onLink={() => {
                    markRead(n.id);
                    onOpenVaccine?.();
                  }}
                />
              </SwipeToDelete>
            ))}
          </>
        )}

        {validUser && !loading && !error && items.length === 0 && appts.length === 0 && taskItems.length === 0 && examItems.length === 0 && (
          <Text style={[type.body, s.center]}>Chưa có thông báo nào</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function NotiCard({ item, onPress, onLink }: { item: Noti; onPress: () => void; onLink?: () => void }) {
  const icon = ICON[item.kind];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.92 }]}>
      <View style={s.cardTop}>
        <View style={s.iconBox}>
          {icon.lib === 'ion' ? (
            <Ionicons name={icon.name} size={20} color={BTN} />
          ) : (
            <MaterialCommunityIcons name={icon.name} size={20} color={BTN} />
          )}
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
          {item.body ? (
            <Text style={type.body} numberOfLines={3}>
              {item.body}
            </Text>
          ) : null}
        </View>

        {item.unread && <View style={s.unreadDot} />}
      </View>

      <View style={s.cardBottom}>
        <View style={s.meta}>
          <Ionicons name="time-outline" size={13} color={colors.muted} />
          <Text style={[type.body, { fontSize: 11 }]} numberOfLines={1}>
            {item.timeText ?? timeLabel(item.createdAt)}
          </Text>
        </View>

        {(item.kind === 'vaccine' || !!item.linkLabel) && (
          <Pressable onPress={onLink} style={s.linkBtn}>
            <Text style={s.linkText}>{item.linkLabel ?? 'Xem lịch tiêm'}</Text>
            <Ionicons name="arrow-forward" size={13} color={BTN} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const glow = {
  shadowColor: GLOW,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.25,
  shadowRadius: 16,
  elevation: 3,
} as const;

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PAGE_BG },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 14 },
  center: { textAlign: 'center', paddingVertical: 24 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topBtn: { width: 40 },
  topTitle: { flex: 1, textAlign: 'center' },

  readAll: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', paddingHorizontal: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  readAllText: { ...type.label, color: BTN },

  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  sectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 999 },
  sectionText: { ...type.label, fontSize: 11, letterSpacing: 0.6, color: colors.text },
  newText: { ...type.body, fontSize: 11 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 16,
    gap: 14,
    ...glow,
  },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: PINK_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { ...type.label, fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.text },
  unreadDot: { width: 9, height: 9, borderRadius: 999, backgroundColor: BTN, marginTop: 4 },

  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },

  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: PINK_BG,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: { ...type.label, color: BTN },
});