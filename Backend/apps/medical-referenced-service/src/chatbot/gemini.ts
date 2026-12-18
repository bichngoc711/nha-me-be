const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export interface Llm {
  embed(texts: string[]): Promise<number[][]>;
  generate(system: string, user: string): Promise<string>;
}

async function post(url: string, key: string, body: unknown): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  return res.json();
}

export function createGemini(key: string | undefined): Llm | undefined {
  if (!key) return undefined;
  const chat = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const emb = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-2';
  return {
    async embed(texts) {
      const data = await post(`${BASE}/${emb}:batchEmbedContents`, key, {
        requests: texts.map((text) => ({ model: `models/${emb}`, content: { parts: [{ text }] } })),
      });
      return data.embeddings.map((e: { values: number[] }) => e.values);
    },
    async generate(system, user) {
      const data = await post(`${BASE}/${chat}:generateContent`, key, {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 2048, responseMimeType: 'application/json' },
      });
      return (data.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
    },
  };
}
