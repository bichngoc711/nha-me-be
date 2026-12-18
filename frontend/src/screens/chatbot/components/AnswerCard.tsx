import { StyleSheet, Text, View } from 'react-native';
import { Card, Circle } from '../../../components/common';
import { Notice } from '../../../components/form';
import { colors, type } from '../../../constants/theme';
import { ReplyOf } from '../types';
import ActionChips from './ActionChips';
import SourceList from './SourceList';

/** Câu trả lời thường: mở đầu, các bước tham khảo, lưu ý an toàn, gợi ý hỏi tiếp */
export default function AnswerCard({ reply, onAsk }: { reply: ReplyOf<'answer'>; onAsk: (q: string) => void }) {
  return (
    <Card style={s.card}>
      <Text style={type.input}>{reply.intro}</Text>

      {!!reply.steps?.length && (
        <>
          <Text style={s.lead}>Mẹ có thể tham khảo các bước:</Text>
          {reply.steps.map((st, i) => (
            <View key={st.title} style={s.step}>
              <Circle size={24} bg={colors.primary}>
                <Text style={[type.caption, { color: colors.onPrimary }]}>{i + 1}</Text>
              </Circle>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{st.title}</Text>
                <Text style={type.body}>{st.text}</Text>
              </View>
            </View>
          ))}
        </>
      )}

      {!!reply.safety && <Notice icon="shield-checkmark-outline">{reply.safety}</Notice>}

      <SourceList sources={reply.sources} />

      {!!reply.followUps?.length && (
        <>
          <Text style={s.lead}>{reply.followUpTitle ?? 'Mẹ muốn tìm hiểu thêm về phần nào?'}</Text>
          <ActionChips items={reply.followUps.map((label) => ({ label }))} onPress={onAsk} />
        </>
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 14, gap: 10 },
  lead: { ...type.label, color: colors.text, fontSize: 13 },
  step: {
    flexDirection: 'row', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.soft,
  },
});