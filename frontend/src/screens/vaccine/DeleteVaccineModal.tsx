import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { VaccineItem } from './VaccineData';
import { P, u } from './VaccineUI';

type Props = { visible: boolean; item?: VaccineItem; onCancel: () => void; onConfirm: () => void };

export default function DeleteVaccineModal({ visible, item, onCancel, onConfirm }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <View style={s.iconWrap}>
            <Ionicons name="trash-outline" size={26} color={P.text2} />
          </View>
          <Text style={[type.h2, { fontSize: 18, textAlign: 'center' }]}>Xóa bản ghi tiêm chủng?</Text>
          <Text style={[type.body, { textAlign: 'center' }]}>
            Mẹ có chắc muốn xóa mũi tiêm này khỏi sổ tiêm chủng của bé không? Thao tác này không thể hoàn tác.
          </Text>

          {item && (
            <View style={s.summary}>
              <Text style={[type.label, { color: colors.text }]} numberOfLines={2}>
                {item.name}
              </Text>
              {item.purpose ? <Text style={type.body}>{item.purpose}</Text> : null}
              {item.date ? <Text style={type.body}>{item.date}</Text> : null}
            </View>
          )}

          <View style={u.note}>
            <View style={u.noteIcon}>
              <Ionicons name="alert-circle-outline" size={16} color={P.text2} />
            </View>
            <Text style={[type.body, { flex: 1, color: colors.label }]}>Ghi chú theo dõi của mũi tiêm này cũng sẽ bị xóa.</Text>
          </View>

          <Pressable onPress={onConfirm} style={({ pressed }) => [s.deleteBtn, pressed && { opacity: 0.85 }]}>
            <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
            <Text style={s.deleteText}>Xóa bản ghi</Text>
          </Pressable>
          <Pressable onPress={onCancel} style={({ pressed }) => [s.keepBtn, pressed && { opacity: 0.85 }]}>
            <Text style={u.outlineBtnText}>Giữ lại bản ghi</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: colors.surface, borderRadius: 28, padding: 20, gap: 12, borderWidth: 1, borderColor: P.border, shadowColor: P.glow, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 24, elevation: 10 },
  iconWrap: { alignSelf: 'center', width: 56, height: 56, borderRadius: 28, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
  summary: { padding: 12, borderRadius: 16, backgroundColor: P.pageBg, borderWidth: 1, borderColor: P.border, gap: 2 },
  deleteBtn: { height: 50, borderRadius: 25, backgroundColor: P.text2, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  deleteText: { ...type.button, color: '#FFFFFF' },
  keepBtn: { height: 50, borderRadius: 25, borderWidth: 1.5, borderColor: P.borderStrong, alignItems: 'center', justifyContent: 'center' },
});