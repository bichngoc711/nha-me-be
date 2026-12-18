import { useRouter } from 'expo-router';
import ChatbotWelcomeScreen from '../../screens/chatbot/ChatbotWelcomeScreen';

export default function ChatbotIndex() {
  const router = useRouter();
  return (
    <ChatbotWelcomeScreen
      onBack={() => router.back()}
      onHistory={() => router.push('/chatbot/history')}
      onStart={(question) =>
        router.push(question ? { pathname: '/chatbot/chat', params: { q: question } } : '/chatbot/chat')
      }
    />
  );
}