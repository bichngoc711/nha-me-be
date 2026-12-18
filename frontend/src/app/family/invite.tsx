import { useRouter } from 'expo-router';
import InviteFamilyScreen from '../../screens/family/InviteFamilyScreen';

export default function Invite() {
  const router = useRouter();
  return <InviteFamilyScreen onBack={() => router.back()} />;
}