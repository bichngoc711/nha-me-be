import { useCallback, useEffect, useRef, useState } from 'react';
import { fmtTime } from '../../utils/date';
import { askAssistant, ChatContext, detectAlert, emergencyReply } from './chatService';
import { saveHistory } from './history';
import { Message } from './types';

let seq = 0;

const FOLLOW_UP = /^(còn|thế còn|vậy còn|thế thì|vậy thì|con luc|the con|vay con)(\s|$)|(thì sao|thi sao)\s*\??$/i;
const make = (m: object) => ({ ...m, id: `m${++seq}`, time: fmtTime(new Date()) }) as Message;

const greeting = () =>
  make({
    role: 'assistant',
    kind: 'answer',
    intro: 'Chào mẹ! Mình là trợ lý Nhà Mẹ Bé. Mẹ cần hỏi gì hôm nay?',
    followUpTitle: 'Mẹ có thể hỏi thử:',
    followUps: [
      'Bé 6 tháng có thể bắt đầu ăn dặm chưa?',
      'Bé ngủ ít hơn mọi ngày, mẹ nên theo dõi gì?',
      'Hôm nay mẹ hơi mệt và thấy bé quấy khóc nhiều.',
    ],
  });

const ERROR_TEXT = 'Chatbot cần kết nối Internet. Mẹ kiểm tra mạng hoặc thử lại sau ít phút nhé.';

export function useChat(initialQuestion?: string, ctx: ChatContext = {}) {
  const [messages, setMessages] = useState<Message[]>(() => (initialQuestion ? [] : [greeting()]));
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const lastQuestion = useRef('');
  const topicRef = useRef('');
  const started = useRef(false);

  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const run = useCallback(async (q: string, echo: boolean) => {
    if (busyRef.current) return;
    lastQuestion.current = q;
    const append = (m: Message) => setMessages((p) => [...p, m]);
    const replace = (id: string, m: Message) => setMessages((p) => p.map((x) => (x.id === id ? m : x)));

    if (echo) append(make({ role: 'user', text: q }));

   
    const alert = detectAlert(q);
    if (alert) {
      append(make({ role: 'assistant', ...emergencyReply(alert, q) }));
      return;
    }

    const followUp = topicRef.current && FOLLOW_UP.test(q.normalize('NFC'));
    const full = followUp ? `${topicRef.current} ${q}`.slice(-500) : q;
    if (!followUp) topicRef.current = q;
    if (echo) saveHistory(q);

    const typing = make({ role: 'assistant', kind: 'typing' });
    append(typing);
    busyRef.current = true;
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const reply = await askAssistant(full, ctxRef.current, ctrl.signal);
      replace(typing.id, make({ role: 'assistant', ...reply }));
    } catch (e: any) {
      if (ctrl.signal.aborted) {
        setMessages((p) => p.filter((x) => x.id !== typing.id));
      } else {
        replace(typing.id, make({ role: 'assistant', kind: 'error', reason: ERROR_TEXT }));
      }
    } finally {
      busyRef.current = false;
      abortRef.current = null;
      setBusy(false);
    }
  }, []);

  const send = useCallback((text: string) => {
    const q = text.trim();
    if (q) run(q, true);
  }, [run]);

  const retry = useCallback((errorId: string) => {
    setMessages((p) => p.filter((x) => x.id !== errorId));
    run(lastQuestion.current, false);
  }, [run]);

  const cancel = useCallback(() => abortRef.current?.abort(), []);

  useEffect(() => {
    if (initialQuestion && !started.current) {
      started.current = true;
      send(initialQuestion);
    }
  }, [initialQuestion, send]);

  return { messages, busy, send, retry, cancel };
}