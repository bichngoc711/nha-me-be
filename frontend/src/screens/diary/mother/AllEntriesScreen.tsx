import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import EntryCard from './EntryCard';
import { MOM_KINDS, MomEntry } from '../types';

const FILTERS = [{ key: 'all', label: 'Tất cả' }, ...Object.entries(MOM_KINDS).map(([key, label]) => ({ key, label }))];

type Props = { entries: MomEntry[]; onBack: () => void; onDelete?: (id: string) => void };

export default function AllEntriesScreen({ entries, onBack, onDelete }: Props) {
  const [filter, setFilter] = useState('all');
  const list = entries.filter((e) => filter === 'all' || e.kind === filter);

  return (
    <SafeAreaView style={s.safe}>
      <View style={[layout.row, s.header]}>
        <Pressable onPress={onBack} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={type.h2}>Tất cả nhật ký</Text>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={[layout.row, { gap: 8, flexWrap: 'wrap' }]}>
          {FILTERS.map((f) => {
            const active = f.key === filter;
            return (
              <Pressable key={f.key} onPress={() => setFilter(f.key)} style={[s.chip, active && s.chipActive]}>
                <Text style={[type.label, { color: active ? colors.onPrimary : colors.muted }]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {list.length === 0 ? (
          <Card style={{ padding: 16, alignItems: 'center' }}>
            <Text style={type.body}>Chưa có nhật ký nào ở mục này.</Text>
          </Card>
        ) : (
          list.map((e) => <EntryCard key={e.id} entry={e} onDelete={onDelete} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  content: { padding: 16, paddingTop: 4, paddingBottom: 24, gap: 12 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});