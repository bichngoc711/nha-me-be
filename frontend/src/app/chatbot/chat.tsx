import { useLocalSearchParams, useRouter } from 'expo-router';
import ChatScreen from '../../screens/chatbot/ChatScreen';

export default function ChatRoute() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  return (
    <ChatScreen
      initialQuestion={q}
      onBack={() => router.back()}
      onHistory={() => router.push('/chatbot/history')}
 
    />
  );
}