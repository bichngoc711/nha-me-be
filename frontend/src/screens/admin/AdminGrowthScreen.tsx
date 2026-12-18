import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { adminApi, Rec } from '../../api/adminApi';
import { getErrorMessage } from '../../api/client';
import { Card, layout, Link } from '../../components/common';
import { Chips, FormScreen, Input, Labeled, Notice, Section } from '../../components/form';
import { colors, type } from '../../constants/theme';

const SD = [
  ['_3SD', '+3SD'], ['_2SD', '+2SD'], ['_1SD', '+1SD'], ['_minus1SD', '-1SD'], ['_minus2SD', '-2SD'], ['_minus3SD', '-3SD'],
] as const;
const GROUPS = [
  { prefix: 'weight', std: 'standardWeight', title: 'Cân nặng (kg)' },
  { prefix: 'height', std: 'standardHeight', title: 'Chiều cao (cm)' },
] as const;
const NUMERIC = ['monthOld', ...GROUPS.flatMap((g) => [g.std, ...SD.map(([k]) => `${g.prefix}${k}`)])];
const GENDERS = [{ key: 'male', label: 'Bé trai' }, { key: 'female', label: 'Bé gái' }];

const toForm = (r?: Rec) => Object.fromEntries(NUMERIC.map((k) => [k, r && r[k] != null ? String(r[k]) : '']));

export default function AdminGrowthScreen({ onBack }: { onBack?: () => void }) {
  const [gender, setGender] = useState('male');
  const [list, setList] = useState<Rec[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Rec | 'new' | null>(null);
  const [f, setF] = useState<Record<string, string>>(toForm());
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const rows = [...(await adminApi.who(gender))];
      rows.sort((a, b) => Number(a.monthOld) - Number(b.monthOld));
      setList(rows);
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [gender]);
  useEffect(() => {
    load();
  }, [load]);

  const open = (r: Rec | 'new') => {
    setEditing(r);
    setF(toForm(r === 'new' ? undefined : r));
  };

  const save = async () => {
    if (saving) return;
    const body: Rec = { gender };
    for (const k of NUMERIC) {
      const n = Number(String(f[k]).trim().replace(',', '.'));
      if (f[k].trim() === '' || !Number.isFinite(n)) return Alert.alert('Thiếu số liệu', 'Hãy nhập đủ và đúng định dạng số cho tất cả các ô.');
      body[k] = n;
    }
    if (!Number.isInteger(body.monthOld) || body.monthOld < 0) return Alert.alert('Sai tháng tuổi', 'Tháng tuổi phải là số nguyên ≥ 0.');
    const id = editing === 'new' ? null : String((editing as Rec).ID);
    if (list.some((r) => String(r.ID) !== id && Number(r.monthOld) === body.monthOld))
      return Alert.alert('Trùng tháng tuổi', `Tháng ${body.monthOld} đã có dữ liệu, hãy sửa dòng đó.`);
    for (const g of GROUPS) {
      const keys = ['_minus3SD', '_minus2SD', '_minus1SD', '', '_1SD', '_2SD', '_3SD'].map((k) => (k ? `${g.prefix}${k}` : g.std));
      if (body[keys[0]] <= 0 || keys.some((k, n) => n > 0 && body[k] <= body[keys[n - 1]]))
        return Alert.alert('Số liệu chưa hợp lý', `${g.title}: cần số dương và tăng dần từ -3SD đến +3SD.`);
    }
    setSaving(true);
    try {
      await adminApi.saveWho(id, body);
      setEditing(null);
      await load();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = (r: Rec) =>
    Alert.alert('Xóa dòng chuẩn?', `Tháng ${r.monthOld} (${gender === 'male' ? 'bé trai' : 'bé gái'}) sẽ bị xóa.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.removeWho(String(r.ID), gender);
            setEditing(null);
            await load();
          } catch (e) {
            Alert.alert('Không xóa được', getErrorMessage(e));
          }
        },
      },
    ]);

  if (editing) {
    const isNew = editing === 'new';
    const field = (k: string, label: string) => (
      <View key={k} style={{ flexBasis: '47%', flexGrow: 1 }}>
        <Labeled label={label}>
          <Input value={f[k]} onChangeText={(v) => setF((p) => ({ ...p, [k]: v }))} keyboardType="decimal-pad" placeholder="0" />
        </Labeled>
      </View>
    );
    return (
      <FormScreen
        title={`${isNew ? 'Thêm' : 'Sửa'} chỉ số WHO – ${gender === 'male' ? 'bé trai' : 'bé gái'}`}
        save={{ label: saving ? 'Đang lưu...' : 'Lưu', icon: 'save-outline', onPress: save, disabled: saving }}
      >
        <Link label="‹ Quay lại" onPress={() => setEditing(null)} />
        <Section icon="calendar-outline" title="Tháng tuổi">
          <Input value={f.monthOld} onChangeText={(v) => setF((p) => ({ ...p, monthOld: v }))} keyboardType="number-pad" placeholder="0 – 60" />
        </Section>
        {GROUPS.map((g) => (
          <Section key={g.prefix} icon="analytics-outline" title={g.title}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {field(g.std, 'Trung vị (chuẩn)')}
              {SD.map(([k, l]) => field(`${g.prefix}${k}`, l))}
            </View>
          </Section>
        ))}
        {!isNew && (
          <Pressable onPress={() => remove(editing as Rec)} style={{ alignItems: 'center', padding: 12 }}>
            <Text style={[type.label, { color: colors.accent }]}>Xóa dòng này</Text>
          </Pressable>
        )}
      </FormScreen>
    );
  }

  const months = new Set(list.map((r) => Number(r.monthOld)));
  const missing = Array.from({ length: 61 }, (_, m) => m).filter((m) => !months.has(m));
  const shown = query.trim() ? list.filter((r) => String(Number(r.monthOld)) === query.trim()) : list;

  return (
    <FormScreen title="Cân nặng & chiều cao chuẩn">
      <Link label="‹ Quay lại" onPress={onBack} />
      <Chips options={GENDERS} value={gender} onChange={setGender} />
      <Pressable onPress={() => open('new')} style={[layout.row, { gap: 6, justifyContent: 'center', padding: 12, borderRadius: 14, backgroundColor: colors.soft }]}>
        <Text style={[type.label, { color: colors.accent }]}>+ Thêm tháng tuổi</Text>
      </Pressable>
      {!!err && <Notice tone="warn">{err}</Notice>}
      <Input icon="search-outline" value={query} onChangeText={setQuery} keyboardType="number-pad" placeholder="Tìm theo tháng tuổi" />
      {!err && !loading && list.length > 0 && (
        <Notice>
          {list.length} dòng. {missing.length === 0 ? 'Đủ mốc 0–60 tháng.' : `Thiếu ${missing.length} mốc: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '...' : ''}`}
        </Notice>
      )}
      {!!query.trim() && list.length > 0 && shown.length === 0 && <Text style={[type.body, { textAlign: 'center' }]}>Không có tháng này.</Text>}
      {!err && !loading && list.length === 0 && <Text style={[type.body, { textAlign: 'center' }]}>Chưa có dữ liệu cho giới tính này.</Text>}
      {loading && list.length === 0 && <Text style={[type.body, { textAlign: 'center' }]}>Đang tải...</Text>}
      {shown.map((r) => (
        <Pressable key={String(r.ID)} onPress={() => open(r)}>
          <Card style={{ padding: 12, gap: 2 }}>
            <View style={layout.between}>
              <Text style={[type.h2, { fontSize: 15 }]}>Tháng {r.monthOld}</Text>
              <Text style={[type.caption, { color: colors.accent }]}>Sửa</Text>
            </View>
            <Text style={type.body}>Cân nặng {r.standardWeight} kg ({r.weight_minus2SD} – {r.weight_2SD})</Text>
            <Text style={type.body}>Chiều cao {r.standardHeight} cm ({r.height_minus2SD} – {r.height_2SD})</Text>
          </Card>
        </Pressable>
      ))}
    </FormScreen>
  );
}
