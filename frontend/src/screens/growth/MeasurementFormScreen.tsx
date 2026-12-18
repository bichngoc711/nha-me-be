import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { colors, type } from '../../constants/theme';
import { DateField } from '../baby-profile/components';
import { useGrowth } from './GrowthContext';
import { fmtDate, fromISO, META, Metric, toISO } from './growthData';
import { Btn, Card, g, Screen } from './GrowthUI';

type Props = { id?: string; onBack?: () => void; onDone?: () => void };

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

function Stepper({
  metric,
  value,
  onChange,
  prev,
}: {
  metric: Metric;
  value: string;
  onChange: (v: string) => void;
  prev?: number;
}) {
  const m = META[metric];
  const bump = (d: number) => {
    const cur = num(value) ?? prev ?? 0;
    onChange(String(Math.max(0, Math.round((cur + d) * 10) / 10)));
  };

  return (
    <Card style={{ gap: 10 }}>
      <Text style={type.label}>{m.label}</Text>
      <View style={[g.row, { gap: 10 }]}>
        <Pressable onPress={() => bump(-m.step)} style={g.circle}>
          <Ionicons name="remove" size={20} color={colors.accent} />
        </Pressable>

        <View
          style={[
            g.row,
            { flex: 1, justifyContent: 'center', gap: 6, backgroundColor: colors.soft, borderRadius: 16, height: 52 },
          ]}
        >
          <TextInput
            value={value}
            onChangeText={onChange}
            keyboardType="decimal-pad"
            placeholder="0.0"
            placeholderTextColor={colors.placeholder}
            style={{ fontSize: 22, fontWeight: '700', color: colors.text, minWidth: 70, textAlign: 'center' }}
          />
          <Text style={type.label}>{m.unit}</Text>
        </View>

        <Pressable
          onPress={() => bump(m.step)}
          style={[g.circle, { backgroundColor: colors.primary, borderColor: colors.primary }]}
        >
          <Ionicons name="add" size={20} color={colors.onPrimary} />
        </Pressable>
      </View>
      {prev !== undefined && (
        <Text style={type.body}>
          Lần đo trước: {prev} {m.unit}
        </Text>
      )}
    </Card>
  );
}

export default function MeasurementFormScreen({ id, onBack, onDone }: Props) {
  const { items, get, add, update, remove } = useGrowth();
  const editing = id ? get(id) : undefined;
  const last = items.find((i) => i.id !== id);

  const [date, setDate] = useState<Date>(editing ? fromISO(editing.date) : new Date());
  const [w, setW] = useState(editing?.weightKg !== undefined ? String(editing.weightKg) : '');
  const [h, setH] = useState(editing?.heightCm !== undefined ? String(editing.heightCm) : '');
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (saving) return;
    const weightKg = num(w);
    const heightCm = num(h);

    if (weightKg === undefined && heightCm === undefined) {
      setError('Mẹ hãy nhập ít nhất một chỉ số (cân nặng hoặc chiều cao).');
      return;
    }
    if ((weightKg ?? 0) > 40 || (heightCm ?? 0) > 150) {
      setError('Số đo có vẻ chưa hợp lý, mẹ kiểm tra lại giúp nhé.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const payload = { date: toISO(date), weightKg, heightCm };
      if (editing) await update(editing.id, payload);
      else await add(payload);
      onDone?.();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const doRemove = async () => {
    if (!editing || saving) return;
    setSaving(true);
    try {
      await remove(editing.id);
      setConfirm(false);
      onDone?.();
    } catch (e) {
      setConfirm(false);
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title={editing ? 'Chỉnh Sửa Lần Đo' : 'Thêm Lần Đo'}
      onBack={onBack}
      footer={
        <>
          <Btn
            label={saving ? 'Đang lưu...' : editing ? 'Lưu thay đổi' : 'Lưu lần đo'}
            icon="checkmark-circle-outline"
            onPress={save}
            disabled={saving}
          />
          {editing && (
            <Btn label="Xóa lần đo" icon="trash-outline" kind="danger" onPress={() => setConfirm(true)} disabled={saving} />
          )}
        </>
      }
    >
      <Card>
        <Text style={type.label}>Ngày cân đo</Text>
        <DateField
          value={date}
          placeholder="Chọn ngày đo..."
          maximumDate={new Date()}
          onChange={(d: Date | null) => d && setDate(d)}
        />
      </Card>

      <Stepper metric="weight" value={w} onChange={setW} prev={last?.weightKg} />
      <Stepper metric="height" value={h} onChange={setH} prev={last?.heightCm} />

      {!!error && <Text style={[type.body, { color: colors.danger }]}>{error}</Text>}

      {/* Hộp xác nhận xóa */}
      <Modal visible={confirm} transparent animationType="fade" onRequestClose={() => setConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 24 }}>
          <View style={[g.card, { alignItems: 'center', gap: 12 }]}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 999,
                backgroundColor: colors.soft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="trash-outline" size={24} color={colors.accent} />
            </View>
            <Text style={type.h2}>Xóa lần đo này?</Text>
            <Text style={[type.body, { textAlign: 'center' }]}>
              Mẹ chắc chắn muốn xóa bản ghi ngày {editing ? fmtDate(editing.date) : ''} không? Thao tác này không
              thể hoàn tác.
            </Text>
            <View style={{ alignSelf: 'stretch', gap: 10 }}>
              <Btn label={saving ? 'Đang xóa...' : 'Xóa lần đo'} onPress={doRemove} disabled={saving} />
              <Btn label="Giữ lại lần đo" kind="outline" onPress={() => setConfirm(false)} disabled={saving} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}