
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { MongoClient } from 'mongodb';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const KEY = process.env.GEMINI_API_KEY;
const CHAT = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const EMB = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-2';
const DB = process.env.MONGODB_DB || 'nhamebe';
const COL = 'knowledge_passages';
const DRAFTS = 'review/drafts.jsonl';
const AUTO = process.argv.includes('--auto');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gemini(model, method, body, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(`${BASE}/${model}:${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) {
      console.log(`  Gemini ${res.status}, chờ ${2 * 2 ** i}s rồi thử lại (${i + 1}/${tries})`);
      await sleep(2000 * 2 ** i);
    }
    else throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  }
  throw new Error('Gemini: hết số lần thử');
}

// Phải GIỐNG HỆT passageText trong rag.ts để vector khớp với vector của câu hỏi.
const passageText = (p) =>
  [p.title, p.summary, ...p.points.map((x) => `${x.title}: ${x.text}`), p.warn ? `Cảnh báo: ${p.warn}` : ''].join('\n');

async function embed(texts) {
  const out = [];
  for (let i = 0; i < texts.length; i += 50) {
    const batch = texts.slice(i, i + 50);
    const data = await gemini(EMB, 'batchEmbedContents', {
      requests: batch.map((text) => ({ model: `models/${EMB}`, content: { parts: [{ text }] } })),
    });
    out.push(...data.embeddings.map((e) => e.values));
    console.log(`  embed ${Math.min(i + 50, texts.length)}/${texts.length}`);
  }
  return out;
}

// ---------- 1. Tải và làm sạch ----------
async function load(src) {
  // "file": đường dẫn tới PDF/txt đã tải về máy (dùng khi trang web chặn tải tự động, ví dụ 403)
  let buf;
  if (src.file) buf = await readFile(src.file);
  else {
    const res = await fetch(src.url, { signal: AbortSignal.timeout(60_000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; nhamebe-ingest)' } });
    if (!res.ok) throw new Error(`${src.url} -> ${res.status}`);
    buf = Buffer.from(await res.arrayBuffer());
  }
  if (src.type === 'pdf') {
    const { default: pdf } = await import('pdf-parse');
    return (await pdf(buf)).text;
  }
  const raw = buf.toString('utf8');
  if (src.type === 'txt') return raw;
  return raw
    .replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
}

// ---------- 2. Cắt đoạn (~1200 ký tự, gối đầu 1 đoạn văn) ----------
function chunk(text, size = 1200) {
  const paras = text.split(/\n{2,}/).map((s) => s.trim()).filter((s) => s.length > 40);
  const out = [];
  let cur = [];
  let len = 0;
  for (const p of paras) {
    if (len + p.length > size && cur.length) {
      out.push(cur.join('\n'));
      cur = cur.slice(-1);
      len = cur[0]?.length ?? 0;
    }
    cur.push(p);
    len += p.length;
  }
  if (cur.length) out.push(cur.join('\n'));
  return out;
}

// ---------- 3. Gemini cấu trúc hóa đoạn thành dạng Passage ----------
const SYSTEM = `Bạn biên tập tài liệu y tế mẹ và bé cho ứng dụng. CHỈ dùng thông tin có trong ĐOẠN TRÍCH, tuyệt đối không thêm kiến thức riêng.
Nếu đoạn trích không có thông tin hữu ích cho mẹ hoặc bé (mục lục, tài liệu tham khảo, quảng cáo, nội dung dành cho nhà hoạch định chính sách) thì trả {"skip":true}.
Viết tiếng Việt dễ hiểu. Giữ nguyên mọi con số, đơn vị, mốc tuổi như trong đoạn trích. Không đưa liều thuốc nếu đoạn trích không nêu.
Chỉ điền "warn" khi đoạn trích nêu dấu hiệu nguy hiểm cần đi khám. Trả JSON:
{"skip":false,"title":string,"summary":string,"keywords":[5-8 cụm từ mẹ hay dùng để hỏi],"ages":[tháng_min,tháng_max]|null,"points":[{"title":string,"text":string}],"warn":string|null}`;

const numbers = (s) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(',', '.'));

async function structure(text) {
  const data = await gemini(CHAT, 'generateContent', {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: `ĐOẠN TRÍCH:\n${text}` }] }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 2048, responseMimeType: 'application/json' },
  });
  const raw = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
  const o = JSON.parse(raw);
  if (o.skip) return null;
  if (!o.title || !o.summary || !Array.isArray(o.points) || o.points.length === 0) return null;
  return o;
}

async function prepare() {
  const sources = JSON.parse(await readFile('sources.json', 'utf8'));
  await mkdir('review', { recursive: true });
  const lines = [];
  for (const src of sources) {
    console.log(`> ${src.slug}`);
    let chunks;
    try {
      chunks = chunk(await load(src));
    } catch (e) {
      console.warn(`  BỎ QUA nguồn ${src.slug}: ${e.message}`);
      continue;
    }
    for (let i = 0; i < chunks.length; i++) {
      console.log(`  chunk ${i + 1}/${chunks.length} (đã có ${lines.length} bản nháp)`);
      let o;
      try {
        o = await structure(chunks[i]);
      } catch (e) {
        console.warn(`  bỏ chunk ${i}: ${e.message}`);
        continue;
      }
      if (!o) continue;
      // Mọi con số trong bản viết lại phải có trong đoạn gốc, nếu không thì gắn cờ để xem kỹ.
      const allowed = new Set(numbers(chunks[i]));
      const written = [o.summary, o.warn ?? '', ...o.points.map((p) => `${p.title} ${p.text}`)].join(' ');
      const badNumbers = numbers(written).filter((n) => !allowed.has(n));
      const passage = {
        id: `${src.slug}-${String(i + 1).padStart(3, '0')}`.slice(0, 60),
        title: o.title,
        keywords: o.keywords ?? [],
        ...(Array.isArray(o.ages) ? { ages: o.ages } : {}),
        summary: o.summary,
        points: o.points,
        ...(o.warn ? { warn: o.warn } : {}),
        source: { org: src.org, title: src.title, ...(src.year ? { year: src.year } : {}), url: src.url },
      };
      lines.push(JSON.stringify({ approved: false, flagged: badNumbers.length ? badNumbers : undefined, original: chunks[i], passage }));
      await sleep(300);
      if (lines.length % 5 === 0) await writeFile(DRAFTS, lines.join('\n') + '\n'); // lưu dần, ngắt giữa chừng không mất hết
    }
  }
  await writeFile(DRAFTS, lines.join('\n') + '\n');
  console.log(`Xong: ${lines.length} bản nháp -> ${DRAFTS}. Hãy duyệt rồi chạy "push".`);
}

// ---------- 4. Embed + upsert ----------
async function push() {
  const rows = (await readFile(DRAFTS, 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.approved || (AUTO && !r.flagged)); // --auto: tự duyệt các dòng không bị gắn cờ số liệu
  if (!rows.length) return console.log('Chưa có dòng nào approved: true');
  console.log(AUTO ? 'Chế độ --auto: bỏ qua các dòng bị gắn cờ "flagged"' : '');
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const col = client.db(DB).collection(COL);

  const hashOf = (p) => createHash('sha256').update(JSON.stringify(p)).digest('hex');
  const existing = new Map((await col.find({ id: { $in: rows.map((r) => r.passage.id) } }, { projection: { id: 1, hash: 1 } }).toArray()).map((d) => [d.id, d.hash]));
  const todo = rows.filter((r) => existing.get(r.passage.id) !== hashOf(r.passage)); // chỉ embed đoạn mới/đã sửa
  console.log(`${rows.length} approved, ${todo.length} cần embed`);

  const vectors = await embed(todo.map((r) => passageText(r.passage)));
  const now = new Date();
  const ops = todo.map((r, i) => ({
    updateOne: {
      filter: { id: r.passage.id },
      update: {
        $set: { content: r.passage, embedding: vectors[i], hash: hashOf(r.passage), updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      upsert: true,
    },
  }));
  if (ops.length) console.log('upserted:', (await col.bulkWrite(ops)).upsertedCount, 'mới,', ops.length, 'tổng');
  await client.close();
}

// ---------- 5. Vector index (Atlas) ----------
async function index() {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const col = client.db(DB).collection(COL);
  await col.createSearchIndex({
    name: 'knowledge_vector',
    type: 'vectorSearch',
    definition: {
      fields: [{ type: 'vector', path: 'embedding', numDimensions: 3072, similarity: 'cosine', quantization: 'scalar' }],
    },
  });
  console.log('Đã yêu cầu tạo index knowledge_vector (Atlas mất ~1 phút để build).');
  await client.close();
}

const cmd = process.argv[2];
if (!KEY && cmd !== 'index') throw new Error('Thiếu GEMINI_API_KEY');
await { prepare, push, index }[cmd]?.() ?? console.log('Dùng: node ingest.mjs prepare | push | index');
