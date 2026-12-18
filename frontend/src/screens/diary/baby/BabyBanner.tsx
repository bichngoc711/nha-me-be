import { Text, View } from 'react-native';
import { Avatar, Card } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import { ageLabel } from '../../../utils/date';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';


export default function BabyBanner() {
  const { profile } = useBabyProfile(); 
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: colors.soft }}>
      <Avatar uri={profile?.avatarUri} />
      <View style={{ gap: 2 }}>
        <Text style={[type.h2, { fontSize: 15, lineHeight: 20 }]}>{profile?.nickname ?? 'Bé yêu'}</Text>
        <Text style={type.body}>{ageLabel(profile?.birthDate, true)}</Text>
      </View>
    </Card>
  );
}