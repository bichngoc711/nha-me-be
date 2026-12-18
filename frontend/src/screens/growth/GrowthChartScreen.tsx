import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { EmptyState } from '../../components/ui';
import { useTheme } from '../../context/ThemeContext';
import { haptics } from '../../utils/haptics';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import GrowthChart from './GrowthChart';
import { useGrowth } from './GrowthContext';
import { META, Metric } from './growthData';
import { Btn, Card, g, MetricTabs, Screen } from './GrowthUI';

type Props = { onBack?: () => void; onAdd?: () => void };

const TIPS = [
  'Đo mỗi tháng một lần, vào cùng một thời điểm trong ngày.',
  'Nhập đúng đơn vị: kg và cm.',
  'Chạm hoặc kéo ngang trên biểu đồ để xem từng lần đo.',
  'Vùng xanh là khoảng P3–P97 của WHO; nét đứt giữa là P50 (trung vị).',
];

export default function GrowthChartScreen({ onBack, onAdd }: Props) {
  const { colors, type } = useTheme();
  const { profile } = useBabyProfile();
  const { items } = useGrowth();
  const [metric, setMetric] = useState<Metric>('weight');

  const key = META[metric].key;
  const count = items.filter((i) => typeof i[key] === 'number').length;
  const birth = profile?.birthDate ? new Date(profile.birthDate) : null;

  const changeMetric = (m: Metric) => {
    if (m !== metric) haptics.select();
    setMetric(m);
  };

  return (
    <Screen title="Biểu đồ tăng trưởng" onBack={onBack} footer={<Btn label="Thêm lần đo" icon="add" onPress={onAdd} />}>
      <MetricTabs value={metric} onChange={changeMetric} />

      <Card>
        {count >= 2 ? (
          <GrowthChart metric={metric} birth={birth} records={items} />
        ) : (
          <EmptyState
            emoji="🌱"
            title={count === 0 ? 'Chưa có lần đo nào' : 'Cần thêm một lần đo nữa'}
            message={`Thêm ít nhất 2 lần đo ${META[metric].label.toLowerCase()} để thấy bé đang lớn lên thế nào so với chuẩn WHO.`}
          />
        )}
      </Card>

      {!birth && count >= 2 && (
        <Card>
          <View style={[g.row, { gap: 8 }]}>
            <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
            <Text style={[type.body, { flex: 1 }]}>
              Thêm ngày sinh của bé trong hồ sơ để hiện đường percentile WHO trên biểu đồ.
            </Text>
          </View>
        </Card>
      )}

      <Card>
        <Text style={type.label}>Mẹo đo đúng</Text>
        {TIPS.map((t) => (
          <View key={t} style={[g.row, { gap: 8, alignItems: 'flex-start' }]}>
            <Ionicons name="checkmark-circle-outline" size={16} color={colors.icon} style={{ marginTop: 2 }} />
            <Text style={[type.body, { flex: 1 }]}>{t}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
