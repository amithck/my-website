import { GoogleGenAI } from '@google/genai';
import { RAG_CONFIG } from './config';

export function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  return new GoogleGenAI({ apiKey });
}

export async function embedQuery(
  ai: GoogleGenAI,
  question: string,
): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: RAG_CONFIG.models.embedding,
    contents: `task: search result | query: ${question}`,
    config: { outputDimensionality: RAG_CONFIG.embeddingDimensions },
  });
  const values = response.embeddings?.[0]?.values;

  if (!values || values.length !== RAG_CONFIG.embeddingDimensions) {
    throw new Error('Gemini returned an invalid question embedding.');
  }

  return values;
}

export function getHttpStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return undefined;
  }

  const { status } = error;
  return typeof status === 'number' ? status : undefined;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown Gemini API error.';
}
