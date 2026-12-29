import { portfolioData } from '@/data/portfolio';
import { slugify } from '@/utils/helpers';
import { RAG_CONFIG } from './config';
import type { RagSource } from './types';

export interface CorpusDocument {
  id: string;
  title: string;
  source: RagSource;
  url: string;
  text: string;
}

function cleanMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\bhttps?:\/\/\S+/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_~>#]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function splitLongText(text: string): string[] {
  const normalized = text.trim();
  if (wordCount(normalized) <= RAG_CONFIG.targetChunkWords + 100) {
    return normalized ? [normalized] : [];
  }

  const words = normalized.split(/\s+/);
  const chunks: string[] = [];
  const stride =
    RAG_CONFIG.targetChunkWords - RAG_CONFIG.chunkOverlapWords;

  for (let start = 0; start < words.length; start += stride) {
    let end = Math.min(start + RAG_CONFIG.targetChunkWords, words.length);
    const trailingWords = words.length - end;
    if (
      trailingWords > 0 &&
      trailingWords < RAG_CONFIG.minimumChunkWords
    ) {
      end = words.length;
    }
    const chunk = words
      .slice(start, end)
      .join(' ')
      .trim();
    if (chunk) chunks.push(chunk);
    if (end === words.length) break;
  }

  return chunks;
}

function addDocument(
  documents: CorpusDocument[],
  values: Omit<CorpusDocument, 'text'> & { text: string },
): void {
  for (const [index, text] of splitLongText(values.text).entries()) {
    documents.push({
      ...values,
      id: index === 0 ? values.id : `${values.id}-${index + 1}`,
      text,
    });
  }
}

export function buildPortfolioDocuments(): CorpusDocument[] {
  const documents: CorpusDocument[] = [];
  const personalInfo = portfolioData.personalInfo;

  addDocument(documents, {
    id: 'profile',
    title: `About ${personalInfo.name}`,
    source: 'Portfolio',
    url: '/#about',
    text: `${personalInfo.name} is a ${personalInfo.title}. ${personalInfo.tagline}.`,
  });

  for (const [index, education] of portfolioData.education.entries()) {
    const text = [
      `${education.degree} in ${education.field} at ${education.school}.`,
      `Dates: ${education.startDate} to ${education.endDate}.`,
      education.gpa ? `GPA: ${education.gpa}.` : '',
      education.highlights?.length
        ? `Relevant coursework: ${education.highlights.join('; ')}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    addDocument(documents, {
      id: `education-${index + 1}`,
      title: `Education: ${education.school}`,
      source: 'Portfolio',
      url: `/#education-${index + 1}`,
      text,
    });
  }

  for (const [index, experience] of portfolioData.experience.entries()) {
    const text = [
      `${experience.position} at ${experience.company}.`,
      `Dates: ${experience.startDate} to ${experience.endDate}.`,
      experience.description.join(' '),
      experience.technologies?.length
        ? `Technologies: ${experience.technologies.join(', ')}.`
        : '',
      experience.highlights?.length
        ? `Highlights: ${experience.highlights.join('; ')}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    addDocument(documents, {
      id: `experience-${experience.company}-${experience.position}`,
      title: `${experience.position}: ${experience.company}`,
      source: 'Portfolio',
      url: `/#experience-${index + 1}`,
      text,
    });
  }

  for (const project of portfolioData.projects) {
    const text = [
      project.description,
      project.longDescription,
      `Dates: ${project.startDate || project.year || 'Not specified'}${
        project.endDate ? ` to ${project.endDate}` : ''
      }.`,
      project.highlights?.length
        ? `Highlights: ${project.highlights.join('; ')}.`
        : '',
      `Technologies: ${project.technologies.join(', ')}.`,
    ]
      .filter(Boolean)
      .join(' ');
    addDocument(documents, {
      id: `project-${project.id}`,
      title: `Project: ${project.title}`,
      source: 'Portfolio',
      url: `/#${project.id}`,
      text,
    });
  }

  for (const publication of portfolioData.publications) {
    const text = [
      `${publication.title}.`,
      `Authors: ${publication.authors.join(', ')}.`,
      `Published in ${publication.venue}, ${publication.year}.`,
      publication.doi ? `DOI: ${publication.doi}.` : '',
      publication.abstract,
    ]
      .filter(Boolean)
      .join(' ');
    addDocument(documents, {
      id: `publication-${publication.id}`,
      title: `Publication: ${publication.title}`,
      source: 'Portfolio',
      url: `/#publication-${publication.id}`,
      text,
    });
  }

  for (const award of portfolioData.awards) {
    const text = [
      `${award.title}.`,
      `Awarded by ${award.issuer} in ${award.date}.`,
      award.description,
    ]
      .filter(Boolean)
      .join(' ');
    addDocument(documents, {
      id: `award-${award.id}`,
      title: `Award: ${award.title}`,
      source: 'Portfolio',
      url: `/#award-${award.id}`,
      text,
    });
  }

  for (const [index, activity] of portfolioData.activities.entries()) {
    const text = [
      `${activity.role} at ${activity.organization}.`,
      `Dates: ${activity.startDate} to ${activity.endDate}.`,
      activity.description.join(' '),
    ].join(' ');
    addDocument(documents, {
      id: `activity-${activity.organization}`,
      title: `Activity: ${activity.role} — ${activity.organization}`,
      source: 'Portfolio',
      url: `/#activity-${index + 1}`,
      text,
    });
  }

  for (const [index, category] of portfolioData.skills.entries()) {
    addDocument(documents, {
      id: `skills-${category.name}`,
      title: `Skills: ${category.name}`,
      source: 'Portfolio',
      url: `/#skill-${index + 1}`,
      text: `${category.name}: ${category.skills.join(', ')}.`,
    });
  }

  return documents;
}

export function buildMarkdownDocuments(
  markdown: string,
  title: string,
  source: 'Blog' | 'About me',
  url: string,
  idPrefix: string,
): CorpusDocument[] {
  const documents: CorpusDocument[] = [];
  const content = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const blocks: Array<{ headingPath: string[]; text: string }> = [];
  let headingPath: string[] = [];
  let bodyLines: string[] = [];

  const flushBlock = () => {
    const text = cleanMarkdown(
      bodyLines.filter((line) => !/^\s*(?:[-*+]\s*)?TODO\b/i.test(line)).join('\n'),
    );
    if (text) blocks.push({ headingPath, text });
    bodyLines = [];
  };

  for (const line of content.split(/\r?\n/)) {
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (!heading) {
      bodyLines.push(line);
      continue;
    }

    flushBlock();
    const level = heading[1].length;
    headingPath =
      level === 1
        ? []
        : [...headingPath.slice(0, level - 2), heading[2].trim()];
  }
  flushBlock();

  let group: typeof blocks = [];
  let groupWordCount = 0;
  let sectionIndex = 0;

  const flushGroup = () => {
    if (group.length === 0) return;

    const headingPaths = group.map((block) => block.headingPath);
    const commonPath = [...(headingPaths[0] || [])];
    for (const pathPart of headingPaths.slice(1)) {
      let sharedLength = 0;
      while (
        sharedLength < commonPath.length &&
        commonPath[sharedLength] === pathPart[sharedLength]
      ) {
        sharedLength += 1;
      }
      commonPath.length = sharedLength;
    }

    const headingContext = group
      .map(({ headingPath: pathParts, text }) =>
        pathParts.length ? `${pathParts.join(' > ')}: ${text}` : text,
      )
      .join('\n');
    const headingSummary = commonPath.length
      ? commonPath.join(' > ')
      : Array.from(
          new Set(headingPaths.map((pathParts) => pathParts[0]).filter(Boolean)),
        ).join(', ');
    const titleSuffix = headingSummary ? `: ${headingSummary}` : '';
    const firstAnchor = headingPaths[0]?.at(-1);
    const sectionUrl =
      source === 'Blog' && firstAnchor
        ? `${url}#${slugify(firstAnchor)}`
        : url;

    addDocument(documents, {
      id: `${idPrefix}-${sectionIndex + 1}`,
      title: `${title}${titleSuffix}`,
      source,
      url: sectionUrl,
      text: headingContext,
    });
    sectionIndex += 1;
    group = [];
    groupWordCount = 0;
  };

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const blockWords = wordCount(`${block.headingPath.join(' ')} ${block.text}`);
    const remainingWords = blocks
      .slice(index)
      .reduce(
        (total, remaining) =>
          total + wordCount(`${remaining.headingPath.join(' ')} ${remaining.text}`),
        0,
      );

    if (
      group.length > 0 &&
      groupWordCount >= RAG_CONFIG.targetChunkWords &&
      remainingWords >= RAG_CONFIG.minimumChunkWords
    ) {
      flushGroup();
    }
    group.push(block);
    groupWordCount += blockWords;
  }
  flushGroup();

  return documents;
}
