import { NextResponse } from 'next/server';
import ragIndexData from '@/data/rag-index.json';
import { portfolioData } from '@/data/portfolio';
import { createGeminiClient, embedQuery, getHttpStatus } from '@/lib/rag/gemini';
import { RAG_CONFIG } from '@/lib/rag/config';
import { isContactQuestion } from '@/lib/rag/contact';
import { getSmallTalkResponse } from '@/lib/rag/small-talk';
import {
  buildGroundedInput,
  buildRetrievalQuery,
  SYSTEM_INSTRUCTION,
} from '@/lib/rag/prompt';
import { containsPrivateInformation } from '@/lib/rag/privacy';
import { retrieveChunksForQuestion } from '@/lib/rag/retrieval';
import type { ConversationMessage, RagIndex } from '@/lib/rag/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function eventFrame(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function isRateLimitEvent(error: { code?: string; message?: string }): boolean {
  return /429|RESOURCE_EXHAUSTED|RATE_LIMIT/i.test(
    `${error.code || ''} ${error.message || ''}`,
  );
}

function parseConversationHistory(
  value: unknown,
): ConversationMessage[] | null {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > RAG_CONFIG.maxConversationMessages
  ) {
    return null;
  }

  const history: ConversationMessage[] = [];
  for (const message of value) {
    if (
      typeof message !== 'object' ||
      message === null ||
      !('role' in message) ||
      !('text' in message) ||
      (message.role !== 'user' && message.role !== 'assistant') ||
      typeof message.text !== 'string' ||
      !message.text.trim() ||
      message.text.length > RAG_CONFIG.maxConversationMessageCharacters
    ) {
      return null;
    }
    history.push({ role: message.role, text: message.text.trim() });
  }
  return history;
}

function streamResponse(
  sources: Array<{ title: string; source: string; url: string; score: number }>,
  stream?: AsyncIterable<{
    event_type?: string;
    delta?: { type?: string; text?: string };
    error?: { code?: string; message?: string };
  }>,
  fallbackAnswer = "I don't know that one.",
): Response {
  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) =>
        controller.enqueue(encoder.encode(eventFrame(event, data)));

      send('sources', sources);
      if (!stream) {
        send('token', fallbackAnswer);
        send('done', {});
        controller.close();
        return;
      }

      let failed = false;
      try {
        for await (const item of stream) {
          if (item.event_type === 'error') {
            failed = true;
            send('error', {
              message: item.error && isRateLimitEvent(item.error)
                ? 'Gemini is busy right now. Please try again shortly.'
                : 'I could not finish that answer. Please try again.',
            });
            break;
          }
          if (
            item.event_type === 'step.delta' &&
            item.delta?.type === 'text' &&
            item.delta.text
          ) {
            send('token', item.delta.text);
          }
        }
        if (!failed) send('done', {});
      } catch (error) {
        console.error('Gemini answer stream failed:', error);
        send('error', {
          message:
            getHttpStatus(error) === 429
              ? 'Gemini is busy right now. Please try again shortly.'
              : 'I could not finish that answer. Please try again.',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

function safeErrorResponse(error: unknown): NextResponse {
  const status = getHttpStatus(error);
  if (status === 429) {
    return NextResponse.json(
      { error: 'Gemini is busy right now. Please try again shortly.' },
      { status: 429 },
    );
  }

  if (error instanceof Error && error.message === 'GEMINI_API_KEY is not configured.') {
    return NextResponse.json(
      { error: 'The chat assistant is not configured yet.' },
      { status: 503 },
    );
  }

  console.error('Chat request failed:', error);
  return NextResponse.json(
    { error: 'The chat assistant could not answer right now. Please try again.' },
    { status: 500 },
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Send a valid JSON question.' }, { status: 400 });
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('question' in body) ||
    typeof body.question !== 'string'
  ) {
    return NextResponse.json({ error: 'A question is required.' }, { status: 400 });
  }

  const question = body.question.trim();
  if (!question) {
    return NextResponse.json({ error: 'A question is required.' }, { status: 400 });
  }
  if (question.length > RAG_CONFIG.maxQuestionCharacters) {
    return NextResponse.json(
      { error: `Questions must be ${RAG_CONFIG.maxQuestionCharacters} characters or fewer.` },
      { status: 400 },
    );
  }

  if (isContactQuestion(question)) {
    const email = portfolioData.personalInfo.email;
    return streamResponse(
      [
        {
          title: 'Email Amith',
          source: 'Contact',
          url: `mailto:${email}`,
          score: 1,
        },
        {
          title: 'Contact form',
          source: 'Contact',
          url: '/#contact',
          score: 1,
        },
      ],
      undefined,
      `To contact me, email ${email} or use the contact form on my portfolio.`,
    );
  }

  const smallTalkResponse = getSmallTalkResponse(question);
  if (smallTalkResponse) {
    return streamResponse([], undefined, smallTalkResponse);
  }

  const history = parseConversationHistory(
    'history' in body ? body.history : undefined,
  );
  if (!history) {
    return NextResponse.json(
      { error: 'Conversation history is invalid or too long. Start a new chat and try again.' },
      { status: 400 },
    );
  }
  const safeHistory = history.filter(
    ({ text }) => !containsPrivateInformation(text),
  );

  const ragIndex = ragIndexData as RagIndex;
  if (ragIndex.chunks.length === 0) {
    return NextResponse.json(
      { error: 'The portfolio knowledge index is empty. Run npm run ingest and redeploy.' },
      { status: 503 },
    );
  }
  if (
    ragIndex.chunks.some((chunk) =>
      containsPrivateInformation(`${chunk.title}\n${chunk.text}`),
    )
  ) {
    return NextResponse.json(
      { error: 'The portfolio knowledge index failed its privacy check. Rebuild it before use.' },
      { status: 503 },
    );
  }

  try {
    const ai = createGeminiClient();
    const retrievalQuery = buildRetrievalQuery(safeHistory, question);
    const queryEmbedding = await embedQuery(ai, retrievalQuery);
    const retrieved = retrieveChunksForQuestion(
      question,
      queryEmbedding,
      ragIndex.chunks,
    );
    const sources = retrieved.map(({ chunk, score }) => ({
      title: chunk.title,
      source: chunk.source,
      url: chunk.url,
      score,
    }));

    if (retrieved.length === 0) {
      return streamResponse(sources);
    }

    const context = retrieved
      .map(
        ({ chunk }, index) =>
          `[Reference ${index + 1}: ${chunk.title} | Source: ${chunk.source}]\n${chunk.text}`,
      )
      .join('\n\n');

    const stream = await ai.interactions.create({
      model: RAG_CONFIG.models.generation,
      input: buildGroundedInput(context, question, safeHistory),
      system_instruction: SYSTEM_INSTRUCTION,
      stream: true,
      store: false,
      generation_config: { max_output_tokens: 600 },
    });

    return streamResponse(sources, stream);
  } catch (error) {
    return safeErrorResponse(error);
  }
}
