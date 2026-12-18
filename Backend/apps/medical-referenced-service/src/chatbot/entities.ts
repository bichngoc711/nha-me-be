import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes } from 'mongoose';
import type { Passage } from './types.js';

@Schema({ collection: 'knowledge_passages', timestamps: true })
export class KnowledgePassage {
  @Prop({ type: String, required: true, unique: true })
  id: string;

  @Prop({ type: SchemaTypes.Mixed, required: true })
  content: Passage;

  @Prop({ type: [Number], default: undefined })
  embedding?: number[];
  @Prop({ type: String })
  textHash?: string;

  @Prop({ type: String })
  hash?: string;
}

export const KnowledgePassageSchema = SchemaFactory.createForClass(KnowledgePassage);