import { getUserId } from '../../api/session';
import { storage } from '../../services/offline/storage';
import type { HistoryItem } from './types';

export type Saved = { id: string; question: string; at: number };

const key = () => `cache:${getUserId() ?? 'guest'}:chat-history`;
let queue: Promise<unknown> = Promise.resolve();

export const loadHistory = async () => (await storage.get<Saved[]>(key())) ?? [];

export function saveHistory(question: string) {
  queue = queue
    .then(async () => {
      const rest = (await loadHistory()).filter((h) => h.question !== question);
      await storage.set(key(), [{ id: String(Date.now()), question, at: Date.now() }, ...rest].slice(0, 50));
    })
    .catch(() => {});
}

export function removeHistory(id: string) {
  queue = queue
    .then(async () => storage.set(key(), (await loadHistory()).filter((h) => h.id !== id)))
    .catch(() => {});
  return queue;
}

export function clearHistory() {
  queue = queue.then(() => storage.remove(key())).catch(() => {});
  return queue;
}

const topicOf = (q: string) =>
  /mẹ (thấy|hay|đang cảm|hơi|khó)|lo (lắng|âu)|căng thẳng|buồn|stress/i.test(q) ? 'Tâm lý của mẹ'
  : /tiêm|vitamin|tắm|vắc/i.test(q) ? 'Chăm sóc hằng ngày'
  : /bé|con/i.test(q) ? 'Chăm sóc bé'
  : 'Câu hỏi khác';

export function toItem({ id, question, at }: Saved, now = new Date()): HistoryItem {
  const d = new Date(at);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const group = d.toDateString() === now.toDateString() ? 'today'
    : d.toDateString() === yesterday.toDateString() ? 'yesterday' : 'earlier';
  const time = group === 'earlier'
    ? `${d.getDate()}/${d.getMonth() + 1}`
    : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return { id, group, time, topic: topicOf(question), title: question, snippet: question };
}
