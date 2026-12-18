import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useGrowth } from './GrowthContext';
import { fmtDate, fmtNum, fromISO } from './growthData';
import { Btn, Chip, g, Screen } from './GrowthUI';

type Props = { onBack?: () => void; onAdd?: () => void; onEdit?: (id: string) => void };

const FILTERS = [
  { label: 'Tất cả', months: 0 },
  { label: '3 tháng gần đây', months: 3 },
  { label: '6 tháng gần đây', months: 6 },
];

export default function HistoryScreen({ onBack, onAdd, onEdit }: Props) {
  const { items } = useGrowth();
  const [f, setF] = useState(0);

  const groups = useMemo(() => {
    const m = FILTERS[f].months;
    const from = new Date();
    from.setMonth(from.getMonth() - m);
    const list = m ? items.filter((i) => fromISO(i.date) >= from) : items;

    const map = new Map<string, typeof items>();
    list.forEach((i) => {
      const d = fromISO(i.date);
      const k = `Tháng ${String(d.getMonth() + 1).padStart(2, '0')}, ${d.getFullYear()}`;
      map.set(k, [...(map.get(k) ?? []), i]);
    });
    return [...map.entries()];
  }, [items, f]);

  return (
    <Screen title="Lịch Sử Số Đo" onBack={onBack} footer={<Btn label="Thêm lần đo mới" icon="add" onPress={onAdd} />}>
      <View style={[g.row, { gap: 8, flexWrap: 'wrap' }]}>
        {FILTERS.map((x, i) => (
          <Chip key={x.label} label={x.label} active={f === i} onPress={() => setF(i)} />
        ))}
      </View>

      {groups.length === 0 && (
        <View style={g.empty}>
          <Ionicons name="analytics-outline" size={28} color={colors.icon} />
          <Text style={type.body}>Chưa có lần đo nào.</Text>
        </View>
      )}

      {groups.map(([month, list]) => (
        <View key={month} style={{ gap: 10 }}>
          <View style={g.between}>
            <View style={[g.row, { gap: 8 }]}>
              <View style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: colors.icon }} />
              <Text style={[type.label, { color: colors.text }]}>{month}</Text>
            </View>
            <Text style={type.body}>{list.length} lần đo</Text>
          </View>

          {list.map((m) => (
            <Pressable key={m.id} onPress={() => onEdit?.(m.id)} style={g.card}>
              <View style={g.between}>
                <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{fmtDate(m.date)}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.accent} />
              </View>
              <View style={[g.row, { gap: 8 }]}>
                {[
                  { l: 'Cân nặng', v: m.weightKg, u: 'kg' },
                  { l: 'Chiều cao', v: m.heightCm, u: 'cm' },
                ].map((x) => (
                  <View key={x.l} style={[g.box, { flex: 1, alignItems: 'center' }]}>
                    <Text style={[type.label, { fontSize: 14 }]}>
                      {x.v !== undefined ? `${fmtNum(x.v)} ${x.u}` : '—'}
                    </Text>
                    <Text style={[type.body, { fontSize: 10 }]}>{x.l}</Text>
                  </View>
                ))}
              </View>
            </Pressable>
          ))}
        </View>
      ))}
    </Screen>
  );
}