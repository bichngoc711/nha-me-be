import type { QuickItem } from './shared';
export type EmojiQuickItem = QuickItem & { emoji: string };
export type MomKind = 'meal' | 'mood' | 'note';
export type MomEntry = {
  id: string;
  kind: MomKind;
  time: string; 
  title: string;
  text: string;
  tag?: string;
  at?: number; 
};

export const MOM_KINDS: Record<MomKind, string> = { meal: 'Ăn uống', mood: 'Tâm lý', note: 'Ghi chú' };

export const MOM_QUICK: EmojiQuickItem[] = [
  { icon: 'food-apple-outline', emoji: '🥗', label: 'Ăn uống', sub: 'Dinh dưỡng của mẹ', route: 'meal' },
  { icon: 'emoticon-happy-outline', emoji: '🌸', label: 'Tâm lý', sub: 'Cảm xúc hôm nay', route: 'mood' },
  { icon: 'note-edit-outline', emoji: '📝', label: 'Ghi chú', sub: 'Ghi chú nhanh', route: 'note' },
];


export type ActivityGroup = 'feed' | 'sleep' | 'diaper';

export type BabyActivity = {
  id: string;
  group: ActivityGroup;
  emoji: string;
  at: number; 
  time: string;
  kind: string; 
  title: string;
  note: string;
  ml?: number; 
  minutes?: number;
  night?: boolean; 
  diaper?: string; 
};

export const BABY_QUICK: EmojiQuickItem[] = [
  { icon: 'baby-bottle-outline', emoji: '🍼', label: 'Cữ ăn / bú', sub: 'Sữa, ăn dặm', route: 'add-feeding' },
  { icon: 'sleep', emoji: '🌙', label: 'Giấc ngủ', sub: 'Ngủ ngày, đêm', route: 'add-sleep' },
  { icon: 'baby-face-outline', emoji: '💧', label: 'Thay tã', sub: 'Ướt, bẩn', route: 'add-diaper' },
  { icon: 'clipboard-text-outline', emoji: '📋', label: 'Tổng kết', sub: 'Xem cả ngày', route: 'summary' },
];

export type DaySummary = {
  total: number;
  feedMl: number;
  feedCount: number;
  feeds: BabyActivity[];
  sleepMin: number;
  sleepCount: number;
  dayMin: number;
  dayCount: number;
  nightMin: number;
  nightCount: number;
  diaperCount: number;
  wet: number;
  dirty: number;
};

export const summarize = (list: BabyActivity[]): DaySummary => {
  const feeds = list.filter((a) => a.group === 'feed');
  const sleeps = list.filter((a) => a.group === 'sleep');
  const diapers = list.filter((a) => a.group === 'diaper');
  const day = sleeps.filter((a) => !a.night);
  const night = sleeps.filter((a) => a.night);
  const sum = (xs: BabyActivity[], f: (a: BabyActivity) => number) => xs.reduce((t, a) => t + f(a), 0);

  return {
    total: list.length,
    feedMl: sum(feeds, (a) => a.ml ?? 0),
    feedCount: feeds.length,
    feeds,
    sleepMin: sum(sleeps, (a) => a.minutes ?? 0),
    sleepCount: sleeps.length,
    dayMin: sum(day, (a) => a.minutes ?? 0),
    dayCount: day.length,
    nightMin: sum(night, (a) => a.minutes ?? 0),
    nightCount: night.length,
    diaperCount: diapers.length,
    wet: diapers.filter((a) => a.diaper === 'wet' || a.diaper === 'both').length,
    dirty: diapers.filter((a) => a.diaper === 'dirty' || a.diaper === 'both').length,
  };
};