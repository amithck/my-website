export type RagSource = 'Portfolio' | 'Blog' | 'About me';

export interface RagChunk {
  id: string;
  title: string;
  source: RagSource;
  url: string;
  text: string;
  contentHash: string;
  embedding: number[];
}

export interface RagIndex {
  version: 1;
  embeddingModel: string;
  dimensions: number;
  chunks: RagChunk[];
}

export interface RetrievedChunk {
  chunk: RagChunk;
  score: number;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  text: string;
}
