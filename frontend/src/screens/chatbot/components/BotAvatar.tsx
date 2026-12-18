import { Ionicons } from '@expo/vector-icons';
import { Circle } from '../../../components/common';
import { colors } from '../../../constants/theme';

export default function BotAvatar({ size = 32 }: { size?: number }) {
  return (
    <Circle size={size} bg={colors.tint}>
      <Ionicons name="heart" size={size * 0.5} color={colors.icon} />
    </Circle>
  );
}