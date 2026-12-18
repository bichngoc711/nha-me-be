export type Step = { title: string; text: string };
export type Source = { org: string; title: string; year?: number; url?: string };

export type Reply =
  | { kind: 'answer'; intro: string; steps?: Step[]; safety?: string; followUpTitle?: string; followUps?: string[]; sources?: Source[] }
  | { kind: 'support'; text: string; moods?: string[]; tips?: string[]; sources?: Source[] }
  | { kind: 'emergency'; audience: 'baby' | 'mother'; headline: string; body: string; points: string[] };

export type Passage = {
  id: string;
  kind?: 'answer' | 'support';
  title: string;
  keywords: string[];
  ages?: [number, number];
  summary: string;
  points: { title: string; text: string }[];
  warn?: string;
  moods?: string[];
  related?: string[];
  source: Source | Source[];
};
