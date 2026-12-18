import DiaryScreen from '../../screens/diary/DiaryScreen';
import { useDiaryNavigate } from '../../hooks/useDiaryNavigate';

export default function Diary() {
  return <DiaryScreen onNavigate={useDiaryNavigate()} />;
}