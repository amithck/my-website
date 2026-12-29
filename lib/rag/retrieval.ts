import { RAG_CONFIG } from './config';
import type { RagChunk, RetrievedChunk } from './types';

export function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length || left.length === 0) {
    throw new Error('Embedding vectors must have the same non-zero dimension.');
  }

  let dotProduct = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    dotProduct += left[index] * right[index];
    leftMagnitude += left[index] * left[index];
    rightMagnitude += right[index] * right[index];
  }

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

export function retrieveChunks(
  queryEmbedding: number[],
  chunks: RagChunk[],
  minimumSimilarity = RAG_CONFIG.minimumSimilarity,
): RetrievedChunk[] {
  return rankChunks(queryEmbedding, chunks)
    .filter(({ score }) => score >= minimumSimilarity)
    .slice(0, RAG_CONFIG.topK);
}

export function rankChunks(
  queryEmbedding: number[],
  chunks: RagChunk[],
): RetrievedChunk[] {
  return chunks
    .map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, RAG_CONFIG.topK);
}
