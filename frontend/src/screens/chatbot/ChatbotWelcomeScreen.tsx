import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Card, layout, Link, Pill, SectionHeader } from '../../components/common';
import { FormScreen, Notice } from '../../components/form';
import { colors, type } from '../../constants/theme';
import ActionChips from './components/ActionChips';
import { TOPICS } from './data';

type Props = {
  onBack?: () => void;
  onHistory?: () => void;
  onStart?: (question?: string) => void;
};

export default function ChatbotWelcomeScreen({ onBack, onHistory, onStart }: Props) {
  return (
    <FormScreen
      title="Hỏi Đáp Nhà Mẹ Bé"
      onBack={onBack}
      save={{ label: 'Bắt đầu trò chuyện', icon: 'chatbubbles-outline', onPress: () => onStart?.() }}
    >
      <Card style={s.hero}>
        <View style={[layout.between, { alignItems: 'flex-start', gap: 12 }]}>
          <View style={{ flex: 1, gap: 8 }}>
            <View style={{ alignSelf: 'flex-start' }}>
              <Pill label="Sẵn sàng cùng mẹ" solid />
            </View>
            <Text style={type.h1}>Mẹ cần hỏi gì hôm nay?</Text>
          </View>
          <View style={s.iconBox}>
            <Ionicons name="chatbubble-ellipses-outline" size={28} color={colors.icon} />
          </View>
        </View>
        <Text style={type.body}>
          Mẹ có thể hỏi về chăm sóc bé, sức khỏe và cảm xúc sau sinh. Trợ lý Nhà Mẹ Bé sẽ cùng mẹ tìm câu trả lời phù hợp.
        </Text>
        <Notice icon="shield-checkmark-outline">
          Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của bác sĩ. Khi bé có dấu hiệu bất thường, mẹ hãy đến cơ sở y tế.
        </Notice>
      </Card>

      <SectionHeader title="Chọn chủ đề" right={<Link label="Lịch sử trò chuyện" onPress={onHistory} />} />

      {TOPICS.map((t) => (
        <Card key={t.key} style={s.topic}>
          <View style={[layout.row, { gap: 12 }]}>
            <View style={s.topicIcon}>
              <Ionicons name={t.icon} size={20} color={colors.icon} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 14 }]}>{t.title}</Text>
              <Text style={type.body}>{t.sub}</Text>
            </View>
          </View>
          <ActionChips
            items={t.chips.map((c) => ({ label: c.label, value: c.question }))}
            onPress={(question) => onStart?.(question)}
          />
        </Card>
      ))}
    </FormScreen>
  );
}

const s = StyleSheet.create({
  hero: { padding: 16, gap: 12, backgroundColor: colors.soft },
  iconBox: {
    width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  topic: { padding: 14, gap: 12 },
  topicIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tint },
});