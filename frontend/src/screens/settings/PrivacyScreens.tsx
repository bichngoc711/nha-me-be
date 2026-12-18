import { ReactNode } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';

type Block = { title: string; body: string };

const DocLayout = ({ title, onBack, intro, blocks, footer }: {
  title: string;
  onBack?: () => void;
  intro?: string;
  blocks: Block[];
  footer?: ReactNode;
}) => (
  <SafeAreaView style={s.safe}>
    <ScreenHeader title={title} onBack={onBack} />
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {!!intro && <Text style={type.body}>{intro}</Text>}
      {blocks.map((b, i) => (
        <Card key={b.title} style={{ padding: 16, gap: 6 }}>
          <Text style={[type.label, { color: colors.text, fontSize: 14 }]}>{i + 1}. {b.title}</Text>
          <Text style={[type.body, { lineHeight: 20 }]}>{b.body}</Text>
        </Card>
      ))}
      {footer}
    </ScrollView>
  </SafeAreaView>
);

export function PrivacyScreen({
  onBack,
  onOpenFamily,
  onDeleteAccount,
}: {
  onBack?: () => void;
  onOpenFamily?: () => void;
  onDeleteAccount?: () => void;
}) {
  return (
    <DocLayout
      title="Quyền riêng tư dữ liệu"
      onBack={onBack}
      intro="Dữ liệu của mẹ và bé thuộc về mẹ. Mẹ luôn là người quyết định ai được xem."
      blocks={[
        {
          title: 'Ai xem được dữ liệu của bé?',
          body: 'Mặc định chỉ mình mẹ. Người thân chỉ xem được các mục mẹ cho phép sau khi mẹ duyệt yêu cầu kết nối.',
        },
        {
          title: 'Liên kết tài khoản',
          body: 'Mỗi liên kết có chế độ "Chỉ mình tôi" hoặc "Công khai". Liên kết chế độ riêng tư sẽ không hiện với người khác.',
        },
        {
          title: 'Thu hồi quyền xem',
          body: 'Mẹ có thể gỡ quyền của người thân bất cứ lúc nào trong mục "Người thân của bé".',
        },
        {
          title: 'Xóa dữ liệu',
          body: 'Khi mẹ xóa tài khoản, dữ liệu của mẹ và bé sẽ bị xóa khỏi hệ thống.',
        },
      ]}
      footer={
        <View style={{ gap: 8 }}>
          {onOpenFamily && <Button label="Quản lý người thân được xem" icon="people-outline" outline onPress={onOpenFamily} />}
          {onDeleteAccount && (
            <Button label="Xóa tài khoản" icon="trash-outline" outline onPress={onDeleteAccount} />
          )}
        </View>
      }
    />
  );
}

export function TermsScreen({ onBack }: { onBack?: () => void }) {
  return (
    <DocLayout
      title="Điều khoản sử dụng"
      onBack={onBack}
      intro="Khi sử dụng Nhà Mẹ Bé, mẹ đồng ý với các điều khoản dưới đây."
      blocks={[
        {
          title: 'Mục đích của ứng dụng',
          body: 'Nhà Mẹ Bé giúp mẹ theo dõi nhật ký, tăng trưởng, lịch tiêm chủng và nhiệm vụ chăm bé. Ứng dụng không thay thế tư vấn của bác sĩ.',
        },
        {
          title: 'Tài khoản của mẹ',
          body: 'Mẹ chịu trách nhiệm giữ bí mật mật khẩu và thông tin đăng nhập, và cung cấp thông tin chính xác khi đăng ký.',
        },
        {
          title: 'Nội dung mẹ đăng tải',
          body: 'Mẹ chỉ đăng nội dung của mình hoặc nội dung mẹ có quyền sử dụng, không đăng nội dung vi phạm pháp luật hoặc xâm phạm người khác.',
        },
        {
          title: 'Thông tin sức khỏe',
          body: 'Các gợi ý về tiêm chủng, tăng trưởng chỉ mang tính tham khảo. Khi có dấu hiệu bất thường, mẹ hãy liên hệ cơ sở y tế.',
        },
        {
          title: 'Thay đổi điều khoản',
          body: 'Điều khoản có thể được cập nhật. Khi có thay đổi quan trọng, ứng dụng sẽ thông báo cho mẹ.',
        },
      ]}
    />
  );
}

/* ───────── Chính sách bảo mật ───────── */
export function PolicyScreen({ onBack }: { onBack?: () => void }) {
  return (
    <DocLayout
      title="Chính sách bảo mật"
      onBack={onBack}
      intro="Chúng tôi coi trọng quyền riêng tư của mẹ và bé."
      blocks={[
        {
          title: 'Thông tin chúng tôi thu thập',
          body: 'Thông tin tài khoản (họ tên, email, số điện thoại, ngày sinh), hồ sơ của bé, nhật ký, số đo tăng trưởng, lịch tiêm và nhiệm vụ mẹ nhập vào.',
        },
        {
          title: 'Mục đích sử dụng',
          body: 'Dữ liệu chỉ dùng để cung cấp tính năng của ứng dụng như hiển thị nhật ký, nhắc việc và nhắc lịch tiêm.',
        },
        {
          title: 'Chia sẻ dữ liệu',
          body: 'Chúng tôi không bán dữ liệu của mẹ. Dữ liệu chỉ được chia sẻ với người thân mà mẹ đã duyệt, theo quyền mẹ cấp.',
        },
        {
          title: 'Bảo vệ dữ liệu',
          body: 'Dữ liệu được lưu trên máy chủ với kiểm soát truy cập. Mẹ nên đặt mật khẩu mạnh và không chia sẻ cho người khác.',
        },
        {
          title: 'Quyền của mẹ',
          body: 'Mẹ có quyền xem, chỉnh sửa và xóa dữ liệu của mình, hoặc xóa toàn bộ tài khoản bất cứ lúc nào.',
        },
      ]}
    />
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
});
