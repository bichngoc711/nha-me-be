import { Alert, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOffline } from '../provider/OfflineProvider';
import { outbox } from '../services/offline/outbox';
import { flush } from '../services/offline/syncEngine';

export function OfflineBanner() {
  const { isOnline, pendingCount, failedCount } = useOffline();
  const insets = useSafeAreaInsets();

  if (isOnline && pendingCount === 0 && failedCount === 0) return null;

  let text: string;
  let bg = '#F59E0B';
  if (!isOnline) {
    text = pendingCount
      ? `Đang offline · ${pendingCount} thay đổi chờ đồng bộ`
      : 'Đang offline · dữ liệu hiển thị từ bộ nhớ máy';
    bg = '#6B7280';
  } else if (pendingCount > 0) {
    text = `Đang đồng bộ ${pendingCount} thay đổi...`;
  } else {
    text = `${failedCount} thay đổi không đồng bộ được · Bấm để thử lại · Giữ để xóa`;
    bg = '#DC2626';
  }

  const canRetry = isOnline && pendingCount === 0 && failedCount > 0;

  const confirmDiscard = () =>
    Alert.alert('Xóa thay đổi lỗi?', 'Các thay đổi này sẽ bị bỏ và không thể khôi phục.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: () => outbox.discardFailed() },
    ]);

  return (
    <Pressable
      disabled={!canRetry}
      onPress={async () => {
        await outbox.retryFailed();
        flush();
      }}
      onLongPress={confirmDiscard}
    >
      <View style={{ backgroundColor: bg, paddingTop: insets.top + 4, paddingBottom: 6, paddingHorizontal: 12 }}>
        <Text style={{ color: '#fff', fontSize: 12, textAlign: 'center' }}>{text}</Text>
      </View>
    </Pressable>
  );
}