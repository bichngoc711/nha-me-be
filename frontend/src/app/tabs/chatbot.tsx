import { useRouter } from 'expo-router';
import ChatbotWelcomeScreen from '../../screens/chatbot/ChatbotWelcomeScreen';

export default function ChatbotTab() {
  const router = useRouter();
  return (
    <ChatbotWelcomeScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/tabs/home' as never))}
      onHistory={() => router.push('/chatbot/history' as never)}
      onStart={(question) =>
        router.push(
          (question
            ? { pathname: '/chatbot/chat', params: { q: question } }
            : '/chatbot/chat') as never,
        )
      }
    />
  );
}
