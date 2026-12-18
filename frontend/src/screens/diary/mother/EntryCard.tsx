import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import DetailSheet from '../DetailSheet';
import SwipeToDelete from '../../../components/SwipeToDelete';
import { Card, layout, Pill } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import { MOM_KINDS, MomEntry } from '../types';

const EMOJI = { meal: '🥗', mood: '🌸', note: '📝' } as const;

export default function EntryCard({ entry, onDelete }: { entry: MomEntry; onDelete?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const card = (
    <Pressable onPress={() => setOpen(true)}>
    <Card style={{ padding: 12, gap: 6 }}>
      <View style={layout.between}>
        <View style={[layout.row, { gap: 8 }]}>
          <Pill label={MOM_KINDS[entry.kind]} solid />
          <Text style={[type.caption, { color: colors.muted }]}>{entry.time}</Text>
        </View>
        {!!entry.tag && <Pill label={entry.tag} />}
      </View>
      <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{entry.title}</Text>
      <Text style={type.body} numberOfLines={2}>{entry.text}</Text>
    </Card>
    {open && (
      <DetailSheet
        emoji={EMOJI[entry.kind]}
        title={entry.title}
        subtitle={`${MOM_KINDS[entry.kind]} • ${entry.time}`}
        rows={[
          { label: 'Loại', value: MOM_KINDS[entry.kind] },
          { label: 'Giờ', value: entry.time },
          { label: 'Nhãn', value: entry.tag },
          { label: 'Nội dung', value: entry.text },
        ]}
        onClose={() => setOpen(false)}
      />
    )}
    </Pressable>
  );
  if (!onDelete) return card;
  return (
    <SwipeToDelete
      onDelete={() =>
        Alert.alert('Xóa nhật ký?', 'Mục này sẽ bị xóa khỏi nhật ký của mẹ.', [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Xóa', style: 'destructive', onPress: () => onDelete(entry.id) },
        ])
      }
    >
      {card}
    </SwipeToDelete>
  );
}