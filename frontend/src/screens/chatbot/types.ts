import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
type IonName = ComponentProps<typeof Ionicons>['name'];
export type Step = { title: string; text: string };
export type Source = { org: string; title: string; year?: number; url?: string };

export type Reply =
  | { kind: 'answer'; intro: string; steps?: Step[]; safety?: string; followUpTitle?: string; followUps?: string[]; sources?: Source[] }
  | { kind: 'support'; text: string; moods?: string[]; tips?: string[]; sources?: Source[] }
  | { kind: 'emergency'; audience: 'baby' | 'mother'; headline: string; body: string; points: string[] };

export type ReplyOf<K extends Reply['kind']> = Extract<Reply, { kind: K }>;

export type Message = { id: string; time: string } & (
  | { role: 'user'; text: string }
  | ({ role: 'assistant' } & (Reply | { kind: 'typing' } | { kind: 'error'; reason: string }))
);

export type Topic = {
  key: string;
  icon: IonName;
  title: string;
  sub: string;
  chips: { label: string; question: string }[];
};

export type HistoryItem = {
  id: string;
  topic: string;
  title: string;
  snippet: string;
  time: string;
  group: 'today' | 'yesterday' | 'earlier';
};