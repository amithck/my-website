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
  return scoreChunks(queryEmbedding, chunks)
    .filter(({ score }) => score >= minimumSimilarity)
    .slice(0, RAG_CONFIG.topK);
}

export function isCurrentProjectsQuestion(question: string): boolean {
  return (
    /\bprojects?\b/i.test(question) &&
    /\b(?:current(?:ly)?|ongoing|present)\b/i.test(question)
  );
}

export function selectCurrentProjectChunks<
  T extends Pick<RagChunk, 'id' | 'text'>,
>(chunks: T[]): T[] {
  return chunks.filter(
    (chunk) =>
      chunk.id.startsWith('project-') &&
      /\bDates:\s*.+?\bto\s+Present\b/i.test(chunk.text),
  );
}

export function retrieveChunksForQuestion(
  question: string,
  queryEmbedding: number[],
  chunks: RagChunk[],
): RetrievedChunk[] {
  if (isCurrentProjectsQuestion(question)) {
    return scoreChunks(queryEmbedding, selectCurrentProjectChunks(chunks));
  }
  return retrieveChunks(queryEmbedding, chunks);
}

export function rankChunks(
  queryEmbedding: number[],
  chunks: RagChunk[],
): RetrievedChunk[] {
  return scoreChunks(queryEmbedding, chunks).slice(0, RAG_CONFIG.topK);
}

function scoreChunks(
  queryEmbedding: number[],
  chunks: RagChunk[],
): RetrievedChunk[] {
  return chunks
    .map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((left, right) => right.score - left.score);
}
