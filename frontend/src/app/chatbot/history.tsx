import { useRouter } from 'expo-router';
import ChatHistoryScreen from '../../screens/chatbot/ChatHistoryScreen';

export default function ChatHistoryRoute() {
  const router = useRouter();
  return (
    <ChatHistoryScreen
      onBack={() => router.back()}
      onOpen={(question) => router.push({ pathname: '/chatbot/chat', params: { q: question } })}
      onNew={() => router.push('/chatbot/chat')}
    />
  );
}