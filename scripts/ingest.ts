import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadEnvConfig } from '@next/env';
import { GoogleGenAI } from '@google/genai';
import { parseFrontmatter } from '@/utils/helpers';
import {
  buildMarkdownDocuments,
  buildPortfolioDocuments,
  type CorpusDocument,
} from '@/lib/rag/corpus';
import { RAG_CONFIG, RAG_INDEX_PATH } from '@/lib/rag/config';
import { containsPrivateInformation } from '@/lib/rag/privacy';
import type { RagChunk, RagIndex } from '@/lib/rag/types';

loadEnvConfig(process.cwd());

const root = process.cwd();
const outputPath = path.join(root, RAG_INDEX_PATH);

function hashDocument(document: CorpusDocument): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        source: document.source,
        title: document.title,
        url: document.url,
        text: document.text,
      }),
    )
    .digest('hex');
}

function formatIndex(index: RagIndex): string {
  const formatted = JSON.stringify(index, null, 2).replace(
    /("embedding": )\[\n([\s\S]*?)\n\s+\]/g,
    (_match, property: string, values: string) =>
      `${property}[${values.replace(/\s+/g, ' ').trim()}]`,
  );
  return `${formatted}\n`;
}

async function readExistingIndex(): Promise<RagIndex> {
  try {
    const content = await readFile(outputPath, 'utf8');
    return JSON.parse(content) as RagIndex;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return {
        version: 1,
        embeddingModel: RAG_CONFIG.models.embedding,
        dimensions: RAG_CONFIG.embeddingDimensions,
        chunks: [],
      };
    }
    throw error;
  }
}

async function loadCorpus(): Promise<CorpusDocument[]> {
  const documents = buildPortfolioDocuments();

  const blogDirectory = path.join(root, 'content/blog');
  const filenames = (await readdir(blogDirectory)).filter((name) =>
    name.endsWith('.md'),
  );

  for (const filename of filenames) {
    const markdown = await readFile(path.join(blogDirectory, filename), 'utf8');
    const { data, content } = parseFrontmatter(markdown);
    const title =
      typeof data.title === 'string'
        ? data.title
        : filename.replace(/\.md$/i, '').replace(/[-_]+/g, ' ');
    const slug =
      typeof data.slug === 'string'
        ? data.slug
        : filename.replace(/\.md$/i, '');

    documents.push(
      ...buildMarkdownDocuments(
        `# ${title}\n\n${content}`,
        title,
        'Blog',
        `/blog/${slug}`,
        `blog-${slug}`,
      ),
    );
  }

  const aboutPath = path.join(root, 'content/about-me.md');
  const aboutMarkdown = await readFile(aboutPath, 'utf8');
  documents.push(
    ...buildMarkdownDocuments(
      aboutMarkdown,
      'About me',
      'About me',
      '/#about',
      'about-me',
    ),
  );

  const uniqueDocuments = new Map<string, CorpusDocument>();
  for (const document of documents) {
    if (!document.text.trim()) continue;
    if (containsPrivateInformation(`${document.title}\n${document.text}`)) {
      throw new Error(
        `Private contact or address information detected in ${document.title}; refusing to embed it.`,
      );
    }
    if (uniqueDocuments.has(document.id)) {
      throw new Error(`Duplicate chunk ID "${document.id}" in ingestion corpus.`);
    }
    uniqueDocuments.set(document.id, document);
  }

  return Array.from(uniqueDocuments.values());
}

async function main(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add it to .env.local before running npm run ingest.',
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const documents = await loadCorpus();
  const existing = await readExistingIndex();
  const canReuse =
    existing.embeddingModel === RAG_CONFIG.models.embedding &&
    existing.dimensions === RAG_CONFIG.embeddingDimensions;
  const existingByHash = new Map(
    (canReuse ? existing.chunks : []).map((chunk) => [
      chunk.contentHash,
      chunk,
    ]),
  );
  const chunks: RagChunk[] = [];

  for (const [index, document] of documents.entries()) {
    const contentHash = hashDocument(document);
    const priorChunk = existingByHash.get(contentHash);
    let embedding: number[];

    if (priorChunk) {
      embedding = priorChunk.embedding;
    } else {
      const response = await ai.models.embedContent({
        model: RAG_CONFIG.models.embedding,
        contents: `title: ${document.title} | text: ${document.text}`,
        config: { outputDimensionality: RAG_CONFIG.embeddingDimensions },
      });
      const vectors = response.embeddings;
      if (
        !vectors ||
        vectors.length !== 1 ||
        !vectors[0].values ||
        vectors[0].values.length !== RAG_CONFIG.embeddingDimensions
      ) {
        throw new Error(
          `Expected one ${RAG_CONFIG.embeddingDimensions}-dimension vector for "${document.title}".`,
        );
      }
      embedding = vectors[0].values;
      console.log(`Embedded ${index + 1}/${documents.length}: ${document.title}`);
    }

    chunks.push({
      ...document,
      contentHash,
      embedding,
    });
  }

  if (chunks.length !== documents.length) {
    throw new Error(
      `Embedding count mismatch: ${chunks.length} vectors for ${documents.length} chunks.`,
    );
  }
  if (chunks.some((chunk) => chunk.embedding.length !== RAG_CONFIG.embeddingDimensions)) {
    throw new Error('The generated index contains a vector with an invalid dimension.');
  }

  const index: RagIndex = {
    version: 1,
    embeddingModel: RAG_CONFIG.models.embedding,
    dimensions: RAG_CONFIG.embeddingDimensions,
    chunks,
  };
  await mkdir(path.dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.tmp`;
  await writeFile(temporaryPath, formatIndex(index), 'utf8');
  await rename(temporaryPath, outputPath);

  console.log(
    `Indexed ${chunks.length} chunks (${chunks.length - documents.filter((document) => existingByHash.has(hashDocument(document))).length} newly embedded).`,
  );
}

main().catch((error: unknown) => {
  console.error('RAG ingestion failed:', error);
  process.exitCode = 1;
});
