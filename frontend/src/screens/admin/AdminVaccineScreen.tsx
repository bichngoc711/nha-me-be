import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { adminApi } from '../../api/adminApi';
import { getErrorMessage } from '../../api/client';
import { Card, layout, Link } from '../../components/common';
import { Chips, FormScreen, Input, Labeled, Notice, Section, Stepper } from '../../components/form';
import { colors, type } from '../../constants/theme';
import type { RecInjection, RecVaccine } from '../../utils/recommendations';

const EMPTY = { vaccineID: '', name: '', purpose: '', seq: 1, from: 0, to: 0 };
const AGES = [
  { key: 'all', label: 'Tất cả', min: 0, max: 9999 },
  { key: 'a', label: '0–6 tháng', min: 0, max: 6 },
  { key: 'b', label: '7–12 tháng', min: 7, max: 12 },
  { key: 'c', label: '13–24 tháng', min: 13, max: 24 },
  { key: 'd', label: 'Trên 24 tháng', min: 25, max: 9999 },
];
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
const range = (i: RecInjection) =>
  i.recommendedMonthOldBegin === i.recommededMonthOldEnd
    ? `Tháng ${i.recommendedMonthOldBegin}`
    : `Tháng ${i.recommendedMonthOldBegin} – ${i.recommededMonthOldEnd}`;
const nextSeq = (v?: RecVaccine) => Math.max(0, ...(v?.injections.map((i) => i.sequentialNumber) ?? [])) + 1;

export default function AdminVaccineScreen({ onBack }: { onBack?: () => void }) {
  const [list, setList] = useState<RecVaccine[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [age, setAge] = useState('all');
  const [openID, setOpenID] = useState<string | null>(null);
  const [editing, setEditing] = useState<RecInjection | 'new' | null>(null);
  const [f, setF] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      setList(await adminApi.vaccines());
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const add = (v: RecVaccine) => {
    setF({ ...EMPTY, vaccineID: v.ID, purpose: v.purpose.slice(0, 30), seq: nextSeq(v) });
    setEditing('new');
  };
  const edit = (i: RecInjection) => {
    setF({ vaccineID: i.vaccineID, name: i.injectionName, purpose: i.purpose.slice(0, 30), seq: i.sequentialNumber || 1, from: i.recommendedMonthOldBegin || 0, to: i.recommededMonthOldEnd || 0 });
    setEditing(i);
  };

  const save = async () => {
    if (saving || !editing) return;
    const name = f.name.trim();
    const purpose = f.purpose.trim();
    if (!name || name.length > 30) return Alert.alert('Thiếu thông tin', 'Tên mũi tiêm bắt buộc, tối đa 30 ký tự.');
    if (!purpose || purpose.length > 30) return Alert.alert('Thiếu thông tin', 'Mục đích bắt buộc, tối đa 30 ký tự.');
    if (f.to < f.from) return Alert.alert('Sai khoảng tuổi', 'Tháng kết thúc phải lớn hơn hoặc bằng tháng bắt đầu.');
    const id = editing === 'new' ? null : editing.ID;
    const vaccine = list.find((v) => v.ID === f.vaccineID);
    if (vaccine?.injections.some((i) => i.ID !== id && i.sequentialNumber === f.seq))
      return Alert.alert('Trùng thứ tự', `Vắc xin này đã có mũi số ${f.seq}.`);
    setSaving(true);
    try {
      await adminApi.saveInjection(id, {
        injectionName: name,
        purpose,
        sequentialNumber: f.seq,
        recommendedMonthOldBegin: f.from,
        recommededMonthOldEnd: f.to,
        recommendedVaccineID: f.vaccineID,
      });
      setOpenID(f.vaccineID);
      setEditing(null);
      await load();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = (i: RecInjection) =>
    Alert.alert('Xóa mũi tiêm?', `"${i.injectionName}" sẽ bị xóa khỏi bảng khuyến nghị.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.removeInjection(i.ID);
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
    return (
      <FormScreen
        title={isNew ? 'Thêm mũi tiêm' : 'Sửa mũi tiêm'}
        save={{ label: saving ? 'Đang lưu...' : 'Lưu', icon: 'save-outline', onPress: save, disabled: saving }}
      >
        <Link label="‹ Quay lại" onPress={() => setEditing(null)} />
        <Section icon="medkit-outline" title="Thuộc vắc xin">
          <Chips options={list.map((v) => ({ key: v.ID, label: v.vaccineName }))} value={f.vaccineID} onChange={(k) => setF((p) => ({ ...p, vaccineID: k }))} />
        </Section>
        <Section icon="create-outline" title="Thông tin mũi tiêm">
          <Labeled label={`Tên mũi tiêm (${f.name.length}/30)`}><Input value={f.name} onChangeText={(v) => setF((p) => ({ ...p, name: v }))} placeholder="Viêm gan A - Mũi 1" maxLength={30} /></Labeled>
          <Labeled label={`Mục đích (${f.purpose.length}/30)`}><Input value={f.purpose} onChangeText={(v) => setF((p) => ({ ...p, purpose: v }))} placeholder="Phòng viêm gan A" maxLength={30} /></Labeled>
          <Labeled label="Thứ tự mũi"><Stepper value={f.seq} onChange={(n) => setF((p) => ({ ...p, seq: n }))} min={1} max={20} unit="" /></Labeled>
          <Labeled label="Từ tháng tuổi"><Stepper value={f.from} onChange={(n) => setF((p) => ({ ...p, from: n, to: Math.max(p.to, n) }))} min={0} max={240} unit="tháng" /></Labeled>
          <Labeled label="Đến tháng tuổi"><Stepper value={f.to} onChange={(n) => setF((p) => ({ ...p, to: n }))} min={f.from} max={240} unit="tháng" /></Labeled>
        </Section>
        {editing !== 'new' && (
          <Pressable onPress={() => remove(editing)} style={{ alignItems: 'center', padding: 12 }}>
            <Text style={[type.label, { color: colors.accent }]}>Xóa mũi này</Text>
          </Pressable>
        )}
      </FormScreen>
    );
  }

  const q = norm(query);
  const a = AGES.find((x) => x.key === age)!;
  const shown = list
    .map((v) => {
      const hitVaccine = !q || norm(`${v.vaccineName} ${v.purpose}`).includes(q);
      const injections = v.injections.filter(
        (i) => (hitVaccine || norm(i.injectionName).includes(q)) && i.recommendedMonthOldBegin <= a.max && i.recommededMonthOldEnd >= a.min,
      );
      return { v, injections, visible: injections.length > 0 || (hitVaccine && age === 'all') };
    })
    .filter((x) => x.visible);
  const filtering = !!q || age !== 'all';

  return (
    <FormScreen title="Gợi ý tiêm chủng">
      <Link label="‹ Quay lại" onPress={onBack} />
      <Input icon="search-outline" value={query} onChangeText={setQuery} placeholder="Tìm vắc xin, mũi tiêm, bệnh..." />
      <Chips options={AGES} value={age} onChange={setAge} />
      {!!err && <Notice tone="warn">{err}</Notice>}
      <Link label={loading ? 'Đang tải...' : 'Tải lại'} onPress={load} />
      {!err && !loading && shown.length === 0 && (
        <Text style={[type.body, { textAlign: 'center' }]}>{list.length ? 'Không có kết quả phù hợp.' : 'Database chưa có loại vắc xin nào.'}</Text>
      )}
      {shown.map(({ v, injections }) => {
        const expanded = filtering || openID === v.ID;
        return (
          <Card key={v.ID} style={{ padding: 14, gap: 8 }}>
            <Pressable onPress={() => setOpenID(openID === v.ID ? null : v.ID)} style={{ gap: 4 }}>
              <View style={layout.between}>
                <Text style={[type.h2, { fontSize: 15, flex: 1 }]}>{v.vaccineName}</Text>
                <Text style={[type.caption, { color: colors.accent }]}>{v.injections.length} mũi {expanded ? '▲' : '▼'}</Text>
              </View>
              <Text style={type.body}>{v.purpose}</Text>
              {!!v.note && <Text style={type.caption}>{v.note}</Text>}
            </Pressable>
            {expanded && injections.map((i) => (
              <Pressable key={i.ID} onPress={() => edit(i)} style={{ padding: 10, borderRadius: 12, backgroundColor: colors.soft, gap: 2 }}>
                <Text style={type.label}>{i.sequentialNumber}. {i.injectionName}</Text>
                <Text style={type.body}>{range(i)} · Bấm để sửa</Text>
              </Pressable>
            ))}
            {expanded && <Link label="+ Thêm mũi tiêm" onPress={() => add(v)} />}
          </Card>
        );
      })}
    </FormScreen>
  );
}
