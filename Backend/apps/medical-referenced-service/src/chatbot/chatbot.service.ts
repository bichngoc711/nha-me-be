import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { InjectRepository } from '@nestjs/typeorm';
import { Model, type PipelineStage } from 'mongoose';
import { createHash } from 'node:crypto';
import { Repository } from 'typeorm';
import { VietNamMOHRecommendedInjection } from '../viet-nam-moh-recommended-injection/entities/VietNamMOH-recommended-injection.entity.js';
import { KnowledgePassage } from './entities.js';
import { createGemini } from './gemini.js';
import { answer, cosine, passageText, type Doc, type VectorHit } from './rag.js';
import { isVaccineQuestion, vaccinePassage } from './retrieval.js';

@Injectable()
export class ChatbotService implements OnModuleInit {
  private readonly logger = new Logger(ChatbotService.name);
  private static readonly CACHE_MS = 60_000;
  private static readonly VECTOR_INDEX = process.env.MONGODB_VECTOR_INDEX || 'knowledge_vector';
  private cache?: { at: number; rows: KnowledgePassage[] };

  constructor(
    @InjectModel(KnowledgePassage.name)
    private readonly passages: Model<KnowledgePassage>,
    @InjectRepository(VietNamMOHRecommendedInjection)
    private readonly injections: Repository<VietNamMOHRecommendedInjection>,
  ) {}

  private get llm() {
    return createGemini(process.env.GEMINI_API_KEY);
  }

  async onModuleInit() {
    await this.passages.init();
    const total = await this.passages.countDocuments();
    if (total === 0) {
      this.logger.warn('Collection knowledge_passages đang trống, chatbot sẽ chưa trả lời được. Chạy: node ingest.mjs prepare rồi push (trong thư mục scripts)');
    } else {
      this.logger.log(`Chatbot đọc ${total} đoạn tài liệu từ MongoDB`);
    }
    await this.embedChanged();
  }

  private async embedChanged() {
    const llm = this.llm;
    if (!llm) {
      this.logger.warn('Thiếu GEMINI_API_KEY, chatbot chỉ tìm theo từ khóa');
      return;
    }
    const model = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-2';
    const stale = (await this.load(true))
      .map((r) => {
        const text = passageText(r.content);
        return { ...r, text, hash: createHash('sha1').update(`${model}\n${text}`).digest('hex') };
      })
      .filter((r) => !r.embedding?.length || r.textHash !== r.hash);

    try {
      for (let i = 0; i < stale.length; i += 100) {
        const batch = stale.slice(i, i + 100);
        const vectors = await llm.embed(batch.map((r) => r.text));
        await this.passages.bulkWrite(
          batch.map((r, j) => ({
            updateOne: { filter: { id: r.id }, update: { $set: { embedding: vectors[j], textHash: r.hash } } },
          })),
        );
      }
      if (stale.length) {
        this.cache = undefined;
        this.logger.log(`Đã tạo embedding cho ${stale.length} đoạn`);
      }
    } catch (e) {
      this.logger.warn(`Chưa tạo được embedding, dùng tìm theo từ khóa: ${e}`);
    }
  }

  private async load(withVectors = false): Promise<KnowledgePassage[]> {
    if (!withVectors && this.cache && Date.now() - this.cache.at < ChatbotService.CACHE_MS) return this.cache.rows;
    const query = this.passages.find();
    if (!withVectors) query.select('-embedding');
    const rows = (await query.lean()).filter((r) => {
      const c = r.content;
      const ok =
        typeof c?.title === 'string' && typeof c.summary === 'string' &&
        Array.isArray(c.keywords) && Array.isArray(c.points) && !!c.source;
      if (!ok) this.logger.warn(`Bỏ qua đoạn "${r.id}": thiếu title, summary, keywords, points hoặc source`);
      return ok;
    });
    if (!withVectors) this.cache = { at: Date.now(), rows };
    return rows;
  }

  private async vectorSearch(queryVector: number[]): Promise<VectorHit[]> {
    try {
      const pipeline = [
        {
          $vectorSearch: {
            index: ChatbotService.VECTOR_INDEX,
            path: 'embedding',
            queryVector,
            numCandidates: 100,
            limit: 10,
          },
        },
        { $project: { _id: 0, id: 1, score: { $meta: 'vectorSearchScore' } } },
      ] as unknown as PipelineStage[];
      const found = await this.passages.aggregate<{ id: string; score: number }>(pipeline);
      return found.map((h) => ({ id: h.id, sim: 2 * h.score - 1 }));
    } catch (e) {
      this.logger.warn(`Atlas Vector Search lỗi, tính cosine trong dịch vụ: ${e}`);
      const rows = await this.load(true);
      return rows.filter((r) => r.embedding?.length).map((r) => ({ id: r.id, sim: cosine(queryVector, r.embedding!) }));
    }
  }

  async ask({ question, ageMonths }: { question: string; ageMonths?: number }) {
    let docs: Doc[] = (await this.load()).map((r) => ({ passage: r.content }));

    if (isVaccineQuestion(question)) {
      const recs = (await this.injections.find()).map((r) => ({
        injectionName: r.injectionName,
        purpose: r.purpose,
        recommendedMonthOldBegin: Number(r.recommendedMonthOldBegin),
        recommededMonthOldEnd: Number(r.recommededMonthOldEnd),
      }));
      const live = vaccinePassage(recs, ageMonths);
      if (live) docs = [...docs.filter((d) => d.passage.id !== 'vaccine-schedule'), { passage: live }];
    }

    return answer(question, docs, {
      ageMonths,
      llm: this.llm,
      vectorSearch: (v) => this.vectorSearch(v),
      minSimilarity: Number(process.env.RAG_MIN_SIMILARITY) || undefined,
      onError: (e) => this.logger.warn(`Gemini lỗi: ${e}`),
    });
  }
}