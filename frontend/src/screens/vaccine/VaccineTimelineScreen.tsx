import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import BabySwitcher from '../baby-profile/BabySwitcher';
import {
  applyFilters,
  countFilters,
  DEFAULT_FILTERS,
  Filters,
  groupItems,
  summarize,
  useLoadVaccines,
  useVaccineState,
  vaccineStore,
} from './VaccineData';
import VaccineFilterSheet from './VaccineFilterSheet';
import { Card, statusColor, u, VaccineCard } from './VaccineUI';

type Props = {
  onNavigate?: (key: string) => void;
  onBack?: () => void;
};

export default function VaccineTimelineScreen({ onNavigate, onBack }: Props) {
  const { profile } = useBabyProfile();
  const childID: string | undefined = (profile as any)?.id;

  useLoadVaccines(childID);
  const { items: vaccines, loading, error } = useVaccineState();

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [open, setOpen] = useState(false);

  const sum = useMemo(() => summarize(vaccines), [vaccines]);
  const shown = useMemo(() => applyFilters(vaccines, filters), [vaccines, filters]);
  const groups = useMemo(() => groupItems(shown), [shown]);
  const activeFilterCount = countFilters(filters);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <BabySwitcher onBack={onBack} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={loading && vaccines.length > 0} onRefresh={() => vaccineStore.reload()} tintColor={colors.primary} />}
        >
          {/* Tiêu đề và bộ lọc */}
          <View style={styles.headingRow}>
            <Text style={styles.heading}>Lịch tiêm chủng</Text>

            <Pressable
              onPress={() => setOpen(true)}
              style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}
            >
              <Ionicons name="options-outline" size={16} color={colors.accent} />
              <Text style={styles.filterText}>Lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</Text>
            </Pressable>
          </View>

          {/* Tiến độ tiêm chủng */}
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Đã hoàn thành {sum.done}/{sum.total} mũi</Text>
              <Text style={styles.progressPercent}>{sum.progress}%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${sum.progress}%` }]} />
            </View>
          </Card>

          {/* Trạng thái tải / lỗi */}
          {!childID && (
            <View style={styles.empty}>
              <Ionicons name="happy-outline" size={30} color={colors.accent} />
              <Text style={styles.emptyText}>Chưa có hồ sơ bé. Mẹ thêm bé để xem lịch tiêm chủng nhé.</Text>
            </View>
          )}
          {!!childID && loading && vaccines.length === 0 && <Text style={styles.emptyText}>Đang tải lịch tiêm...</Text>}
          {!!childID && !!error && (
            <Pressable onPress={() => vaccineStore.reload()} style={styles.empty}>
              <Ionicons name="refresh-outline" size={30} color={colors.accent} />
              <Text style={styles.emptyText}>{error}</Text>
              <Text style={[styles.emptyText, { color: colors.accent }]}>Chạm để thử lại</Text>
            </Pressable>
          )}

          {/* Timeline theo độ tuổi */}
          <View>
            {groups.map((g, index) => {
              const items = g.items;

              const groupStatus = items.some((v) => v.status === 'overdue')
                ? 'overdue'
                : items.every((v) => v.status === 'done')
                  ? 'done'
                  : 'upcoming';

              const isLast = index === groups.length - 1;

              return (
                <View key={g.label} style={styles.groupRow}>
                  <View style={styles.rail}>
                    <View style={[styles.dot, { backgroundColor: statusColor(groupStatus).fg }]} />
                    {!isLast && <View style={styles.line} />}
                  </View>

                  <View style={styles.groupContent}>
                    <Text style={styles.groupTitle}>{g.label}</Text>
                    {items.map((v) => (
                      <VaccineCard key={v.id} item={v} onPress={() => onNavigate?.(`vaccineDetail:${v.id}`)} />
                    ))}
                  </View>
                </View>
              );
            })}

            {!!childID && !loading && !error && shown.length === 0 && (
              <View style={styles.empty}>
                <Ionicons name="calendar-outline" size={30} color={colors.accent} />
                <Text style={styles.emptyText}>
                  {vaccines.length === 0 ? 'Chưa có mũi tiêm nào. Mẹ thêm mũi tiêm đầu tiên nhé.' : 'Không có mũi tiêm phù hợp bộ lọc'}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Bảng lọc */}
      <VaccineFilterSheet
        visible={open}
        value={filters}
        onClose={() => setOpen(false)}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 12 },
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { ...u.content, backgroundColor: colors.bg },

  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heading: { ...type.h2, fontSize: 18, color: colors.text },

  filterButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.soft,
  },
  filterButtonActive: { backgroundColor: colors.tint, borderColor: colors.primaryLight },
  filterText: { ...type.label, color: colors.accent },

  progressCard: { padding: 14, backgroundColor: colors.bg, borderColor: colors.border },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { ...type.body, color: colors.text },
  progressPercent: { ...type.caption, color: colors.accent, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.soft, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.primary },

  groupRow: { flexDirection: 'row', gap: 12 },
  rail: { width: 16, alignItems: 'center' },
  dot: {
    width: 14, height: 14, borderRadius: 7, marginTop: 4, borderWidth: 3, borderColor: colors.bg,
    shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  line: { flex: 1, width: 2, backgroundColor: colors.tint, marginTop: 4 },
  groupContent: { flex: 1, gap: 10, paddingBottom: 20 },
  groupTitle: { ...type.h2, fontSize: 15, color: colors.text },

  empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
  emptyText: { ...type.body, color: colors.muted, textAlign: 'center' },
});