import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, IconBubble, layout, Pill, SectionHeader } from '../../../components/common';
import { accentAt, colors, radius, shadow, type } from '../../../constants/theme';
import { fmtDuration } from '../../../utils/date';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';
import { Eyebrow, WideButton } from '../shared';
import { BABY_QUICK, BabyActivity } from '../types';
import DetailSheet from '../DetailSheet';
import { useBabyDay } from './useBabyDay';

type Props = { onNavigate?: (key: string) => void };


export default function BabyCareDiary({ onNavigate }: Props) {
  const { profile } = useBabyProfile();
  const { activities, summary: sm, loading, error, reload } = useBabyDay(profile?.id);
  const go = (key: string) => () => onNavigate?.(key);
  const [picked, setPicked] = useState<BabyActivity | null>(null);

  const overview = [
    { label: 'Ăn / bú', emoji: '🍼', value: `${sm.feedMl} ml`, sub: `${sm.feedCount} cữ hôm nay` },
    {
      label: 'Giấc ngủ',
      emoji: '🌙',
      value: sm.sleepMin > 0 ? fmtDuration(sm.sleepMin) : '0 phút',
      sub: `${sm.sleepCount} giấc`,
    },
    { label: 'Thay tã', emoji: '💧', value: `${sm.diaperCount} lần`, sub: `${sm.wet} ướt, ${sm.dirty} bẩn` },
  ];

  return (
    <>
      <View style={{ gap: 10 }}>
        <Eyebrow right={<Text style={[type.body, { fontSize: 10 }]}>{loading ? 'Đang tải...' : 'Hôm nay'}</Text>}>
          Tổng quan hôm nay
        </Eyebrow>
        <View style={[layout.row, { gap: 8 }]}>
          {overview.map((o, i) => (
            <Card key={o.label} style={s.overview}>
              <IconBubble emoji={o.emoji} size={32} bg={accentAt(i).bg} />
              <Text style={s.ovLabel} numberOfLines={1}>
                {o.label}
              </Text>
              <Text style={s.ovValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {o.value}
              </Text>
              <Text style={s.ovSub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {o.sub}
              </Text>
            </Card>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeader title="Ghi nhanh cữ mới" emoji="✨" />
        <View style={s.quickGrid}>
          {BABY_QUICK.map((q, i) => (
            <Pressable
              key={q.route}
              onPress={() => onNavigate?.(q.route)}
              style={({ pressed }) => [s.quick, pressed && s.pressed]}
            >
              <IconBubble emoji={q.emoji} size={46} square bg={accentAt(i).bg} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.label, { color: colors.text, fontSize: 13 }]} numberOfLines={1}>
                  {q.label}
                </Text>
                <Text style={[type.body, { fontSize: 10, lineHeight: 14 }]} numberOfLines={1}>
                  {q.sub}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeader
          title="Hoạt động hôm nay"
          emoji="🧸"
          right={
            <View style={[layout.row, { gap: 8 }]}>
              <Pill label="Mới nhất" tone="yellow" />
              <Text style={[type.body, { fontSize: 10 }]}>{activities.length} hoạt động</Text>
            </View>
          }
        />

        {!profile ? (
          <Card style={s.empty}>
            <Text style={[type.body, { textAlign: 'center' }]}>Mẹ hãy tạo hồ sơ bé để bắt đầu ghi nhật ký nhé.</Text>
          </Card>
        ) : error ? (
          <Pressable onPress={reload}>
            <Card style={s.empty}>
              <Text style={[type.body, { textAlign: 'center' }]}>{error}</Text>
              <Text style={[type.label, { color: colors.accent }]}>Chạm để thử lại</Text>
            </Card>
          </Pressable>
        ) : activities.length === 0 ? (
          <Card style={s.empty}>
            <Text style={[type.body, { textAlign: 'center' }]}>
              {loading ? 'Đang tải nhật ký...' : 'Hôm nay mẹ chưa ghi hoạt động nào. Thử ghi nhanh một cữ nhé ✨'}
            </Text>
          </Card>
        ) : (
          activities.slice(0, 5).map((a) => (
            <Pressable key={`${a.group}-${a.id}`} onPress={() => setPicked(a)} style={({ pressed }) => pressed && s.pressed}>
              <Card style={s.activity}>
                <IconBubble emoji={a.emoji} size={46} bg={colors.soft} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.caption, { color: colors.muted }]}>
                    {a.time} • {a.kind}
                  </Text>
                  <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{a.title}</Text>
                  {!!a.note && <Text style={type.body}>{a.note}</Text>}
                </View>
                <Ionicons name="chevron-forward" size={14} color={colors.accent} />
              </Card>
            </Pressable>
          ))
        )}
      </View>

      {picked && (
        <DetailSheet
          emoji={picked.emoji}
          title={picked.title}
          subtitle={`${picked.time} • ${picked.kind}`}
          rows={[
            { label: 'Giờ', value: picked.time },
            { label: 'Loại', value: picked.kind },
            { label: 'Lượng', value: picked.ml ? `${picked.ml} ml` : null },
            { label: 'Thời lượng', value: picked.minutes ? fmtDuration(picked.minutes) : null },
            { label: 'Ghi chú', value: picked.note },
          ]}
          onClose={() => setPicked(null)}
          footerLabel="Xem toàn bộ nhật ký hôm nay"
          onFooter={() => {
            setPicked(null);
            onNavigate?.('summary');
          }}
        />
      )}
      <WideButton label="Xem toàn bộ nhật ký hôm nay" onPress={go('summary')} />
    </>
  );
}

const s = StyleSheet.create({
  overview: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  ovLabel: { ...type.label, fontSize: 11, lineHeight: 15, color: colors.muted, marginTop: 4 },
  ovValue: { ...type.h2, fontSize: 14, lineHeight: 20 },
  ovSub: { ...type.body, fontSize: 9, lineHeight: 12, textAlign: 'center' },

  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quick: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  activity: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  empty: { padding: 20, alignItems: 'center', gap: 8 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
});