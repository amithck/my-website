export const RAG_CONFIG = {
  models: {
    embedding: 'gemini-embedding-2',
    generation: 'gemini-3.5-flash-lite',
  },
  embeddingDimensions: 768,
  topK: 5,
  minimumSimilarity: 0.642,
  maxQuestionCharacters: 500,
  maxConversationMessages: 6,
  maxConversationMessageCharacters: 3000,
  targetChunkWords: 300,
  minimumChunkWords: 140,
  chunkOverlapWords: 50,
} as const;

export const RAG_INDEX_PATH = 'data/rag-index.json';
