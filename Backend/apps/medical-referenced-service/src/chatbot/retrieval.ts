import type { Passage, Reply, Source } from './types.js';

export type RecommendationLike = {
  injectionName: string;
  purpose?: string;
  recommendedMonthOldBegin: number;
  recommededMonthOldEnd?: number; 
};

export const stripAccents = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const STOP = new Set([
  'la', 'va', 'co', 'cua', 'cho', 'the', 'nao', 'khong', 'duoc', 'nen', 'bao', 'nhieu', 'may', 'thi',
  'nhu', 'gi', 'khi', 'bi', 'de', 'trong', 'o', 'minh', 'me', 'be', 'con', 'em', 'nhe', 'voi', 'mot',
  'nhung', 'cac', 'nay', 'do', 'hay', 'rat', 'lam', 'sao', 'roi', 'da', 'se', 'dang', 'hom', 'nay',
  'chua', 'lau', 'ma', 'cung', 'ngay', 'moi', 'hang',
]);


const joinPhrases = (s: string) =>
  s.replace(/\b(so|ngat|nghet|rua|hut|ve sinh) mui\b/g, (_, a) => `${a.replace(' ', '')}mui`).replace(/\bho ga\b/g, 'hoga');

// Cách nói đời thường -> từ có trong tài liệu (chỉ áp dụng cho câu hỏi)
const expand = (q: string) => {
  const s = q.normalize('NFC').toLowerCase();
  let out = q;
  if (/nóng \d|ấm đầu|hâm hấp|bị sốt|nong \d|am dau|ham hap|bi sot/.test(s)) out += ' sốt phải làm sao';
  // Câu chỉ nói "bé bị ngã" (một từ khóa duy nhất) thì ghép thêm để ra tài liệu va đập đầu; câu phòng ngừa thì bỏ qua
  if (/(^|[^a-zà-ỹ])(ngã|té ngã|nga)([^a-zà-ỹ]|$)/.test(s) && !/phòng|phong|tránh|tranh/.test(s)) out += ' ngã đập đầu';
  return out;
};

export const tokenize = (text: string): string[] =>
  joinPhrases(stripAccents(text))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export const terms = (text: string): string[] => {
  const uni = tokenize(text).filter((t) => !STOP.has(t));
  const bi: string[] = [];
  for (let i = 0; i < uni.length - 1; i++) bi.push(`${uni[i]}_${uni[i + 1]}`);
  return [...uni, ...bi];
};

const K1 = 1.2;
const B = 0.75;
const W_KEYWORD = 4;
const W_TITLE = 2;
const W_BODY = 1;
export const MIN_SCORE = 7;

type Indexed = { p: Passage; tf: Map<string, number>; len: number };

const asSources = (s: Passage['source']): Source[] => (Array.isArray(s) ? s : [s]);

const addTerms = (tf: Map<string, number>, text: string, w: number) => {
  for (const t of terms(text)) tf.set(t, (tf.get(t) ?? 0) + w);
};

const indexPassage = (p: Passage): Indexed => {
  const tf = new Map<string, number>();
  p.keywords.forEach((k) => addTerms(tf, k, W_KEYWORD));
  addTerms(tf, p.title, W_TITLE);
  addTerms(tf, p.summary, W_BODY);
  p.points.forEach((pt) => addTerms(tf, `${pt.title} ${pt.text}`, W_BODY));
  let len = 0;
  tf.forEach((v) => (len += v));
  return { p, tf, len };
};

export type Hit = { passage: Passage; score: number };

export function search(
  question: string,
  corpus: Passage[],
  opts: { ageMonths?: number; limit?: number } = {},
): Hit[] {
  const q = Array.from(new Set(terms(expand(question))));
  if (q.length === 0 || corpus.length === 0) return [];

  const docs = corpus.map(indexPassage);
  const N = docs.length;
  const avg = docs.reduce((a, d) => a + d.len, 0) / N || 1;
  const idf = (t: string) => {
    const df = docs.filter((d) => d.tf.has(t)).length;
    return Math.log(1 + (N - df + 0.5) / (df + 0.5));
  };

  const scored = docs.map((d): Hit => {
    let score = 0;
    for (const t of q) {
      const f = d.tf.get(t);
      if (!f) continue;
      const bigram = t.includes('_') ? 1.5 : 1;
      score += bigram * idf(t) * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avg)));
    }
    const { ageMonths } = opts;
    const [a, b] = d.p.ages ?? [];
    if (score > 0 && typeof ageMonths === 'number' && a !== undefined && b !== undefined && ageMonths >= a && ageMonths <= b) {
      score *= 1.25; 
    }
    return { passage: d.p, score };
  });

  const ranked = scored.filter((h) => h.score >= MIN_SCORE).sort((x, y) => y.score - x.score);
  if (ranked.length === 0) return [];
  const floor = ranked[0].score * 0.5; // chỉ giữ đoạn gần với đoạn tốt nhất
  return ranked.filter((h) => h.score >= floor).slice(0, opts.limit ?? 3);
}

export const isVaccineQuestion = (q: string) => {
  const s = q.toLowerCase().normalize('NFC');
  const plain = stripAccents(s);
  if (/\b(tiem|vac[ -]?xin|vaccine|may mui)\b/.test(plain)) return true;
  return /(^|\s)mũi (\d|tiêm|vắc|nhắc)/.test(s);
};

export function vaccinePassage(recs: RecommendationLike[], ageMonths?: number): Passage | undefined {
  const list = recs.filter((r) => r && r.injectionName && Number.isFinite(r.recommendedMonthOldBegin));
  if (list.length === 0) return undefined;

  const end = (r: RecommendationLike) => r.recommededMonthOldEnd ?? r.recommendedMonthOldBegin;
  const sorted = [...list].sort((a, b) => a.recommendedMonthOldBegin - b.recommendedMonthOldBegin);
  const near =
    typeof ageMonths === 'number'
      ? sorted.filter((r) => end(r) >= ageMonths && r.recommendedMonthOldBegin <= ageMonths + 3)
      : [];
  const shown = (near.length ? near : sorted).slice(0, 5);

  return {
    id: 'vaccine-live',
    title: 'Lịch tiêm chủng khuyến cáo',
    keywords: ['lịch tiêm', 'tiêm chủng', 'mũi tiêm', 'vắc xin', 'vaccine', 'tiêm mấy mũi', 'tiêm khi nào', 'tiêm phòng', ...list.map((r) => r.injectionName)],
    summary: near.length
      ? 'Theo lịch khuyến cáo của Bộ Y tế, đây là các mũi đang hoặc sắp đến tuổi tiêm của bé.'
      : 'Theo lịch khuyến cáo của Bộ Y tế, đây là các mũi tiêm đầu tiên theo tháng tuổi.',
    points: shown.map((r) => {
      const b = r.recommendedMonthOldBegin;
      const e = end(r);
      return {
        title: r.injectionName,
        text: `${r.purpose ? `${r.purpose}. ` : ''}Khuyến cáo từ tháng ${b}${e > b ? ` đến tháng ${e}` : ''}.`,
      };
    }),
    warn: 'Mẹ xem đầy đủ trong tab Tiêm chủng và hỏi cơ sở tiêm chủng để biết mũi cụ thể bé cần.',
    related: ['Bé cần lưu ý gì sau khi tiêm phòng?'],
    source: { org: 'Bộ Y tế', title: 'Lịch tiêm chủng khuyến cáo (dữ liệu trong ứng dụng)' },
  };
}

const FALLBACK_QUESTIONS = [
  'Bé 6 tháng có thể bắt đầu ăn dặm chưa?',
  'Bé cần lưu ý gì sau khi tiêm phòng?',
  'Bé có dấu hiệu nào cần đi khám ngay?',
];

export const uniqueSources = (hits: Hit[], max = 3): Source[] => {
  const seen = new Set<string>();
  const out: Source[] = [];
  for (const h of hits) {
    for (const s of asSources(h.passage.source)) {
      const k = `${s.org}|${s.title}`;
      if (!seen.has(k) && out.length < max) {
        seen.add(k);
        out.push(s);
      }
    }
  }
  return out;
};

const ageNote = (p: Passage, ageMonths?: number) => {
  const [a, b] = p.ages ?? [];
  if (typeof ageMonths !== 'number' || a === undefined || b === undefined) return '';
  return ageMonths < a || ageMonths > b ? ` Lưu ý: nội dung này áp dụng cho bé khoảng ${a}–${b} tháng tuổi.` : '';
};

export function composeReply(hits: Hit[], ageMonths?: number): Reply {
  if (hits.length === 0) {
    return {
      kind: 'answer',
      intro: 'Mình chưa tìm thấy tài liệu chính thống phù hợp với câu hỏi này nên không muốn trả lời theo cảm tính.',
      safety: 'Mẹ hãy hỏi bác sĩ nhi khoa hoặc nhân viên y tế để được tư vấn chính xác cho bé.',
      followUpTitle: 'Mẹ có thể hỏi thử:',
      followUps: FALLBACK_QUESTIONS,
    };
  }

  const top = hits[0].passage;
  const sources = uniqueSources(hits);
  const followUps = Array.from(
    new Set([...(top.related ?? []), ...hits.slice(1).flatMap((h) => h.passage.related?.slice(0, 1) ?? [])]),
  ).slice(0, 3);

  if (top.kind === 'support') {
    return {
      kind: 'support',
      text: top.summary,
      moods: top.moods,
      tips: [...top.points.map((p) => p.text), ...(top.warn ? [top.warn] : [])],
      sources,
    };
  }

  return {
    kind: 'answer',
    intro: top.summary + ageNote(top, ageMonths),
    steps: top.points,
    safety: top.warn,
    followUpTitle: 'Mẹ muốn tìm hiểu thêm về phần nào?',
    followUps: followUps.length ? followUps : undefined,
    sources,
  };
}
