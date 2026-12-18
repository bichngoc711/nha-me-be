import { Ionicons } from '@expo/vector-icons';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Circle, Pill, SectionHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { GENDER_LABEL, ageLabel, useBabyProfile } from '../baby-profile/BabyProfileContext';
import { FamilyPermission, PERMISSIONS, useFamily } from './FamilyContext';

type Props = { onNavigate?: (key: string) => void };
const ACCESS: Partial<Record<FamilyPermission, string>> = {
  vaccination: 'Xem và thêm mũi tiêm',
  growth: 'Xem và thêm số đo',
  diaries: 'Chỉ xem mục mẹ chia sẻ',
  notes: 'Chỉ xem',
};
const SHOWN: FamilyPermission[] = ['vaccination', 'growth', 'diaries', 'notes'];

export default function FamilyBabyScreen({ onNavigate }: Props) {
  const { can } = useFamily();
  const { babies, profile, switchBaby, loading, error } = useBabyProfile();

  const allowed = can('babyInfo');

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 8 }}>
          <SectionHeader title={`Các bé của mẹ (${allowed ? babies.length : 0})`} />

          {!allowed ? (
            <Card style={{ padding: 16, gap: 6, alignItems: 'center' }}>
              <Circle size={56} bg={colors.tint}>
                <Ionicons name="lock-closed-outline" size={26} color={colors.icon} />
              </Circle>
              <Text style={[type.body, { textAlign: 'center' }]}>Mẹ chưa cho phép xem thông tin bé.</Text>
            </Card>
          ) : babies.length === 0 ? (
            <Card style={{ padding: 16, gap: 6, alignItems: 'center' }}>
              <Circle size={56} bg={colors.tint}>
                <Ionicons name="happy-outline" size={30} color={colors.icon} />
              </Circle>
              <Text style={[type.body, { textAlign: 'center' }]}>
                {loading
                  ? 'Đang tải...'
                  : error
                    ? `Chưa tải được danh sách bé: ${error}`
                    : 'Mẹ đã thêm bạn vào gia đình. Mẹ chưa tạo hồ sơ bé nào để hiển thị.'}
              </Text>
            </Card>
          ) : (
            <Card style={{ paddingHorizontal: 12 }}>
              {babies.map((b, i) => {
                const selected = b.id === profile?.id;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => switchBaby(b.id)}
                    style={[s.row, i < babies.length - 1 && s.divider]}
                  >
                    <Circle size={40} bg={colors.tint}>
                      <Ionicons name="happy-outline" size={22} color={colors.icon} />
                    </Circle>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[type.input, { fontSize: 14 }]} numberOfLines={1}>
                        {b.nickname || b.fullName}
                      </Text>
                      <Text style={type.body}>
                        {ageLabel(b)} • {GENDER_LABEL[b.gender]}
                      </Text>
                    </View>
                    {selected ? <Pill label="Đang xem" solid /> : <Pill label="Chế độ chỉ xem" />}
                  </Pressable>
                );
              })}
            </Card>
          )}
          <Text style={[type.body, { fontSize: 11, textAlign: 'center' }]}>
            Người nhà chỉ xem được hồ sơ bé, không thêm, sửa hay xóa bé.
          </Text>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Thông tin mẹ chia sẻ" />
          <Card style={{ paddingHorizontal: 12 }}>
            {PERMISSIONS.filter((p) => SHOWN.includes(p.key)).map((p, i, arr) => {
              const ok = can(p.key);
              return (
                <Pressable
                  key={p.key}
                  disabled={!ok}
                  onPress={() => onNavigate?.(p.key)}
                  style={[s.row, i < arr.length - 1 && s.divider, !ok && { opacity: 0.55 }]}
                >
                  <Circle size={32} bg={colors.tint}>
                    <Ionicons name={p.icon} size={16} color={colors.icon} />
                  </Circle>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[type.input, { fontSize: 13 }]}>{p.title}</Text>
                    <Text style={[type.body, { fontSize: 10 }]}>
                      {ok ? ACCESS[p.key] : 'Mẹ chưa cho phép xem mục này'}
                    </Text>
                  </View>
                  <Ionicons name={ok ? 'chevron-forward' : 'lock-closed-outline'} size={16} color={colors.muted} />
                </Pressable>
              );
            })}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});