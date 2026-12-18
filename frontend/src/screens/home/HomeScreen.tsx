import { Ionicons } from '@expo/vector-icons';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { healthExamApi } from '../../api/extrasApi';
import { syncDiaryReminder, syncExamReminders } from '../../services/reminders';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, IconBubble, Pill, PressableScale, SectionHeader, Skeleton } from '../../components/ui';
import { Theme } from '../../constants/theme';
import { useStyles, useTheme } from '../../context/ThemeContext';
import { useHomeData } from '../../hooks/useHomeData';
import { useVaccineReminders } from '../../hooks/useVaccineReminders';
import BabySwitcher from '../baby-profile/BabySwitcher';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import { useGrowth } from '../growth/GrowthContext';
import { monthsBetween } from '../growth/growthData';
import { fmtPercentile, fmtZ, toneColors, ZAssessment } from '../growth/whoZScore';
import { firstName, useMother } from '../mother-profile/MotherContext';
import { lateText, occurrencesOn, overdueOccurrences, useTasks, useTaskSync } from '../tasks/taskData';
import TodayDetailSheet, { TodayGroup } from './TodayDetailSheet';

type Props = { motherName?: string; onNavigate?: (key: string) => void };

const QUICK = [
  { emoji: '💉', label: 'Tiêm chủng', route: 'vaccine' },
  { emoji: '🌱', label: 'Tăng trưởng', route: 'growth' },
  { emoji: '🧸', label: 'Nhật ký con', route: 'babyDiary' },
  { emoji: '💗', label: 'Nhật ký mẹ', route: 'momDiary' },
  { emoji: '🤖', label: 'Hỏi chatbot', route: 'chatbot' },
  { emoji: '⏰', label: 'Nhắc việc', route: 'reminders' },
];

const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

const pad = (n: number) => String(n).padStart(2, '0');
const fmtDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const fmtDuration = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${pad(m)}p` : `${m}p`;
};
const fmtNum = (n: number | null, unit: string) => (n == null ? '—' : `${n}`);
const DAY_MS = 86400000;

const greeting = (d: Date) => {
  const h = d.getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
};

type Tone = { bg: string; bubble: string; fg: string };
const TONES: Record<'feed' | 'sleep' | 'diaper', { light: Tone; dark: Tone }> = {
  feed: {
    light: { bg: '#FFD3E0', bubble: '#FF8FB1', fg: '#B8264F' },
    dark: { bg: '#4A2433', bubble: '#F2709A', fg: '#FFB3CB' },
  },
  sleep: {
    light: { bg: '#FFE69A', bubble: '#FFC933', fg: '#7A5200' },
    dark: { bg: '#4A3D14', bubble: '#F5B700', fg: '#FFE08A' },
  },
  diaper: {
    light: { bg: '#C5E6FF', bubble: '#5BB6F5', fg: '#0B5C94' },
    dark: { bg: '#1E3A50', bubble: '#4AA8E8', fg: '#A8DAFF' },
  },
};

type MetricItem = {
  emoji: string; label: string; value: string; sub: string; group: TodayGroup;
  tone: 'feed' | 'sleep' | 'diaper';
};
type ReminderItem = {
  key: string;
  title: string; badge: string; solid?: boolean; desc: string;
  footer?: string; action?: string; route?: string;
};

const Link = ({ label, onPress }: { label: string; onPress?: () => void }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} hitSlop={10} style={s.row} accessibilityRole="link">
      <Text style={s.linkText}>{label}</Text>
      <Ionicons name="chevron-forward" size={14} color={colors.accent} />
    </Pressable>
  );
};

const MetricTile = ({
  emoji, label, value, sub, tone, loading, onPress, onAdd,
}: MetricItem & { loading: boolean; onPress: () => void; onAdd: () => void }) => {
  const { isDark } = useTheme();
  const s = useStyles(makeStyles);
  const t = TONES[tone][isDark ? 'dark' : 'light'];
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Xem chi tiết ${label}: ${value}`}
      style={[s.metric, { backgroundColor: t.bg }]}
    >
      <View style={s.between}>
        <View style={[s.metricIcon, { backgroundColor: t.bubble }]}>
          <Text style={s.metricEmoji}>{emoji}</Text>
        </View>
     
      </View>
      {loading ? (
        <Skeleton width={56} height={22} />
      ) : (
        <Text style={[s.metricValue, { color: t.fg }]}>{value}</Text>
      )}
      <View style={{ gap: 1 }}>
        <Text style={s.metricLabel}>{label}</Text>
        {loading ? (
          <Skeleton width={40} height={10} radius={5} style={{ marginTop: 3 }} />
        ) : (
          <Text style={s.metricSub} numberOfLines={1}>{sub}</Text>
        )}
      </View>
    </PressableScale>
  );
};

const Reminder = memo(({
  title, badge, solid, desc, footer, action, route, go,
}: Omit<ReminderItem, 'key'> & { go: (k?: string) => () => void }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const accent = solid ? colors.danger : colors.secondaryDark;
  return (
    <PressableScale
      onPress={go(route)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${badge}`}
      style={[s.reminder, { borderLeftColor: accent }]}
    >
      <View style={s.between}>
        <View style={[s.row, { flex: 1, marginRight: 8, gap: 10 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.reminderTitle} numberOfLines={1}>{title}</Text>
            {!!desc && <Text style={s.reminderDesc} numberOfLines={1}>{desc}</Text>}
          </View>
        </View>
        <Pill label={badge} solid={solid} tone={solid ? 'pink' : 'yellow'} />
      </View>
      {!!footer && (
        <View style={[s.between, { marginTop: 8 }]}>
          <View style={[s.row, { gap: 6 }]}>
            <Ionicons name="time-outline" size={14} color={colors.muted} />
            <Text style={s.reminderFoot}>{footer}</Text>
          </View>
          {!!action && (
            <View style={s.row}>
              <Text style={s.linkText}>{action}</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.accent} />
            </View>
          )}
        </View>
      )}
    </PressableScale>
  );
});

const GrowthStat = ({
  label, value, unit, tag, fill, color, caption,
}: { label: string; value: string; unit: string; tag?: string; fill?: number; color: string; caption?: string }) => {
  const s = useStyles(makeStyles);
  return (
    <View style={s.growthCol}>
      <View style={s.between}>
        <Text style={s.metricLabel}>{label}</Text>
        {!!tag && (
          <View style={[s.tag, { backgroundColor: color }]}>
            <Text style={s.tagText}>{tag}</Text>
          </View>
        )}
      </View>
      <View style={[s.row, { alignItems: 'flex-end', gap: 3 }]}>
        <Text style={s.growthValue}>{value}</Text>
        <Text style={s.growthUnit}>{unit}</Text>
      </View>
      {fill !== undefined && (
        <View
          style={s.barTrack}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${label}: ${caption ?? ''}`}
        >
          <View style={[s.barFill, { width: `${fill}%`, backgroundColor: color }]} />
        </View>
      )}
      {!!caption && <Text style={s.metricSub}>{caption}</Text>}
    </View>
  );
};

export default function HomeScreen({ motherName, onNavigate }: Props) {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const { mother } = useMother();
  const { profile, userId } = useBabyProfile();
  useVaccineReminders();
  useEffect(() => {
    void syncDiaryReminder();
    if (userId) healthExamApi.list(userId).then((r) => syncExamReminders(r as any)).catch(() => {});
  }, [userId]);
  const { data, loading, error } = useHomeData(profile?.id ?? null);
  const { assessAt } = useGrowth();
  const [sheet, setSheet] = useState<TodayGroup | null>(null);

  useTaskSync();
  const taskState = useTasks();

  const go = useCallback((key?: string) => () => key && onNavigate?.(key), [onNavigate]);
  const greetName = firstName(motherName || mother?.fullName);
  const now = useMemo(() => new Date(), [data, taskState]);

  const firstLoad = loading && !data;
  const metrics: MetricItem[] = [
    {
      emoji: '🍼', label: 'Cữ bú', group: 'feed', tone: 'feed',
      value: `${data ? data.eating.count : 0} cữ`,
      sub: data?.eating.sub ?? 'Hôm nay',
    },
    {
      emoji: '🌙', label: 'Giấc ngủ', group: 'sleep', tone: 'sleep',
      value: data ? fmtDuration(data.sleep.minutes) : '0p',
      sub: `${data?.sleep.naps ?? 0} giấc`,
    },
    {
      emoji: '💧', label: 'Thay tã', group: 'diaper', tone: 'diaper',
      value: `${data ? data.diaper.count : 0} lần`,
      sub: `${data?.diaper.wet ?? 0} ướt • ${data?.diaper.dirty ?? 0} bẩn`,
    },
  ];

  const reminders = useMemo(() => {
  const reminders: ReminderItem[] = [];
  const overdue = overdueOccurrences(taskState, now);
  const upcoming = occurrencesOn(taskState, now).filter(
    (o) => !o.done && !overdue.some((x) => x.key === o.key),
  );

  const taskReminders: ReminderItem[] = [
    ...overdue.map((o) => ({
      key: `task-${o.key}`,
      title: o.task.title,
      badge: lateText(o.lateMin),
      solid: true,
      desc: o.task.desc ?? '',
      footer: `Hẹn: ${o.time} • ${o.dateStr}`,
      action: 'Xem nhiệm vụ',
      route: 'reminders',
    })),
    ...upcoming.map((o) => ({
      key: `task-${o.key}`,
      title: o.task.title,
      badge: `Lúc ${o.time}`,
      solid: false,
      desc: o.task.desc ?? '',
      footer: `Hẹn: ${o.time} • ${o.dateStr}`,
      action: 'Xem nhiệm vụ',
      route: 'reminders',
    })),
  ].slice(0, 5);
  reminders.push(...taskReminders);

  if (data?.vaccine) {
    const v = data.vaccine;
    const badge =
      v.daysLeft == null ? 'Sắp tới' : v.daysLeft <= 0 ? 'Hôm nay' : `Còn ${v.daysLeft} ngày`;
    reminders.push({
      key: 'vaccine',
      title: 'Tiêm chủng', badge, solid: v.daysLeft != null && v.daysLeft <= 3,
      desc: v.desc,
      footer: v.date ? `Ngày tiêm: ${fmtDate(v.date)}` : undefined,
      action: 'Xem lịch tiêm', route: 'vaccineSchedule',
    });
  }
  return reminders;
  }, [taskState, data?.vaccine, now]);

  const growth = data?.growth;
  const isFresh = !!growth?.date && now.getTime() - growth.date.getTime() < 7 * DAY_MS;

  const birthDate = profile?.birthDate;
  const { weightStat, heightStat } = useMemo(() => {
  const birth = birthDate ? new Date(birthDate) : null;
  const assessGrowth = (metric: 'weight' | 'height', v: number | null | undefined) =>
    growth?.date && birth && !Number.isNaN(birth.getTime()) && v != null
      ? assessAt(metric, v, monthsBetween(birth, growth.date))
      : undefined;
  const statProps = (a: ZAssessment | undefined, fallbackTag?: string) => {
    if (!a) return { tag: fallbackTag, fill: undefined, color: colors.muted, caption: undefined };
    const c = toneColors(colors, a.cls.tone);
    return {
      tag: a.cls.label,
      fill: Math.min(100, Math.max(3, a.percentile)),
      color: c.fg,
      caption: `${fmtPercentile(a.percentile)} • Z ${fmtZ(a.z)}`,
    };
  };
  return {
    weightStat: statProps(assessGrowth('weight', growth?.weight), isFresh ? 'Mới đo' : undefined),
    heightStat: statProps(assessGrowth('height', growth?.height)),
  };
  }, [growth, birthDate, assessAt, colors, isFresh]);
  const remindersLoading = (loading || taskState.loading) && reminders.length === 0;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <BabySwitcher
          right={
            <PressableScale
              onPress={go('notifications')}
              style={s.bell}
              accessibilityRole="button"
              accessibilityLabel="Thông báo"
            >
              <Ionicons name="notifications-outline" size={20} color={colors.accent} />
              <View style={s.bellDot} />
            </PressableScale>
          }
        />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 4, gap: 2 }}>
          <Text style={s.greet}>
            {greeting(now)}{greetName ? `, mẹ ${greetName}` : ''}
          </Text>
          <Text style={s.date}>
            {WEEKDAY[now.getDay()]}, {now.getDate()} tháng {now.getMonth() + 1}
          </Text>
        </View>

        {!profile ? (
          <Card style={{ padding: 8 }}>
            <EmptyState
              emoji="🍼"
              title="Chưa có hồ sơ cho bé"
              message="Tạo hồ sơ để theo dõi nhật ký, tăng trưởng và lịch tiêm của bé."
              actionLabel="Tạo hồ sơ cho bé"
              onAction={go('addBaby')}
            />
          </Card>
        ) : (
          <>
            {!!error && (
              <View style={s.errorBox}>
                <Ionicons name="cloud-offline-outline" size={18} color={colors.danger} />
                <Text style={[s.reminderDesc, { flex: 1 }]}>Chưa tải được đầy đủ dữ liệu: {error}</Text>
              </View>
            )}

            {/* Hero: Hôm nay của bé */}
            <View style={s.hero}>
              <View style={s.between}>
                <Text style={s.heroTitle}>Hôm nay của bé</Text>
                {loading ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <View style={s.dateChip}>
                    <Ionicons name="calendar-outline" size={13} color={colors.accent} />
                    <Text style={s.heroDate}>{pad(now.getDate())}/{pad(now.getMonth() + 1)}</Text>
                  </View>
                )}
              </View>
              <View style={s.row3}>
                {metrics.map((m) => (
                  <MetricTile
                    key={m.label}
                    {...m}
                    loading={firstLoad}
                    onPress={() => setSheet(m.group)}
                    onAdd={go('todayLog')}
                  />
                ))}
              </View>
              <View style={{ alignItems: 'center' }}>
                <Link label="Xem nhật ký hôm nay" onPress={go('todayLog')} />
              </View>
            </View>

            {/* Cần lưu ý */}
            <View style={{ gap: 10 }}>
              <SectionHeader
                title="Cần lưu ý"
                right={reminders.length > 0 ? <Text style={s.countText}>{reminders.length} việc</Text> : undefined}
              />
              {remindersLoading ? (
                <View style={{ gap: 10 }}>
                  <Skeleton height={78} radius={16} />
                  <Skeleton height={78} radius={16} />
                </View>
              ) : reminders.length === 0 ? (
                <View style={s.allDone}>
                  <Text style={{ fontSize: 22 }}>🌿</Text>
                  <Text style={[s.reminderDesc, { flex: 1 }]}>
                    Hôm nay chưa có việc nào cần lưu ý. Mẹ nghỉ ngơi nhé.
                  </Text>
                </View>
              ) : (
                reminders.map(({ key, ...r }) => <Reminder key={key} {...r} go={go} />)
              )}
            </View>

            {/* Tăng trưởng */}
            <Card style={{ padding: 16, gap: 12 }}>
              <View style={s.between}>
                <View style={{ gap: 2 }}>
                  <View style={[s.row, { gap: 8 }]}>
                    <Text style={s.cardTitle}>Tăng trưởng</Text>
                  </View>
                </View>
                <Link label="Xem biểu đồ" onPress={go('growthChart')} />
              </View>
              {growth ? (
                <>
                  <Text style={s.metricSub}>
                    Đo gần nhất: {growth.date ? fmtDate(growth.date) : '—'}
                  </Text>
                  <View style={s.growthRow}>
                    <GrowthStat
                      label="Cân nặng"
                      value={fmtNum(growth.weight, 'kg')}
                      unit="kg"
                      {...weightStat}
                    />
                    <GrowthStat
                      label="Chiều cao"
                      value={fmtNum(growth.height, 'cm')}
                      unit="cm"
                      {...heightStat}
                    />
                  </View>
                </>
              ) : loading ? (
                <Skeleton height={80} radius={16} />
              ) : (
                <View style={[s.growthRow, { flexDirection: 'column', alignItems: 'center', gap: 6 }]}>
                  <Text style={s.reminderDesc}>Chưa có lần đo nào.</Text>
                  <Link label="Thêm lần đo" onPress={go('growth')} />
                </View>
              )}
            </Card>
          </>
        )}

        {/* Truy cập nhanh */}
        <View style={{ gap: 12 }}>
          <SectionHeader title="Truy cập nhanh" />
          <View style={s.grid}>
            {QUICK.map((q, i) => (
              <QuickTile key={q.route} index={i} emoji={q.emoji} label={q.label} onPress={go(q.route)} />
            ))}
          </View>
        </View>
      </ScrollView>

      {!!profile && sheet && (
        <TodayDetailSheet
          group={sheet}
          childId={profile.id}
          onClose={() => setSheet(null)}
          onOpenAll={() => {
            setSheet(null);
            go('todayLog')();
          }}
        />
      )}
    </SafeAreaView>
  );
}

const QuickTile = ({
  index, emoji, label, onPress,
}: { index: number; emoji: string; label: string; onPress: () => void }) => {
  const { accentAt } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={s.quick}>
      <IconBubble emoji={emoji} size={52} square bg={accentAt(index).bg} />
      <Text style={s.quickLabel}>{label}</Text>
    </PressableScale>
  );
};

const makeStyles = ({ colors, radius, shadow, type, isDark }: Theme) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 16, paddingBottom: 28, gap: 20 },
    header: { paddingHorizontal: 20, paddingVertical: 12 },

    row: { flexDirection: 'row', alignItems: 'center' },
    row3: { flexDirection: 'row', gap: 8 },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

    greet: { ...type.title, fontSize: 22, lineHeight: 30 },
    date: { ...type.body },
    countText: { ...type.label, color: colors.muted },
    linkText: { ...type.label, color: colors.accent, fontSize: 13, fontWeight: '700' },
    cardTitle: { ...type.h2, fontSize: 16, lineHeight: 22, letterSpacing: -0.3 },

    bell: {
      width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
      alignItems: 'center', justifyContent: 'center', ...shadow.soft,
    },
    bellDot: {
      position: 'absolute', top: 10, right: 11, width: 10, height: 10, borderRadius: radius.pill,
      backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.surface,
    },

    hero: {
  padding: 16, gap: 14, borderRadius: radius.xl,
  backgroundColor: colors.surface,
  borderWidth: 1, borderColor: isDark ? colors.border : '#FFC9D9',
},
    heroTitle: { ...type.h2, fontSize: 17, letterSpacing: -0.3 },
    dateChip: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill,
      backgroundColor: colors.surface,
    },
    heroDate: { ...type.label, color: colors.accent, fontWeight: '700' },

    metric: {
      flex: 1, gap: 8, padding: 12, borderRadius: radius.md,
      minHeight: 128, justifyContent: 'space-between',
    },
    metricIcon: {
      width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    },
    metricEmoji: { fontSize: 17, lineHeight: 22, includeFontPadding: false },
    plus: {
      width: 26, height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
    },
    metricValue: { ...type.metric, fontSize: 20, lineHeight: 26 },
    metricLabel: { ...type.label, fontWeight: '600', color: colors.text, fontSize: 12 },
    metricSub: { ...type.body, fontSize: 12, lineHeight: 16 },

    reminder: {
      gap: 2, paddingVertical: 14, paddingHorizontal: 14, borderRadius: radius.md,
      backgroundColor: colors.surface, borderLeftWidth: 5,
      borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
      ...(isDark ? null : shadow.soft),
    },
    check: { width: 22, height: 22, borderRadius: radius.pill, borderWidth: 2 },
    reminderTitle: { ...type.label, fontWeight: '700', fontSize: 15, color: colors.text },
    reminderDesc: { ...type.body, color: colors.muted },
    reminderFoot: { ...type.body, fontSize: 12 },

    errorBox: {
      flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12,
      borderRadius: radius.md, backgroundColor: colors.dangerBg,
    },
    allDone: {
      flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
      borderRadius: radius.md, backgroundColor: colors.soft,
    },

    growthRow: { flexDirection: 'row', gap: 12 },
    growthCol: {
      flex: 1, gap: 6, padding: 12,
      borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    growthValue: { ...type.metric, fontSize: 24, lineHeight: 30 },
    growthUnit: { ...type.label, color: colors.muted, marginBottom: 4 },
    tag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.pill },
    tagText: { ...type.caption, color: '#fff', fontSize: 10, lineHeight: 14, letterSpacing: 0.2 },
    barTrack: {
      height: 6, borderRadius: radius.pill, overflow: 'hidden',
      backgroundColor: isDark ? colors.border : '#EBDDE2',
    },
    barFill: { height: 6, borderRadius: radius.pill },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    quick: {
      flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 8, paddingVertical: 14,
      borderRadius: radius.lg, backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
      ...(isDark ? null : shadow.soft),
    },
    quickLabel: { ...type.label, color: colors.text, fontSize: 12 },
  });