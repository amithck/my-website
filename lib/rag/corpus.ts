import { portfolioData } from '@/data/portfolio';
import { slugify } from '@/utils/helpers';
import { RAG_CONFIG } from './config';
import { isPrivateCvLine } from './privacy';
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
    const chunk = words
      .slice(start, start + RAG_CONFIG.targetChunkWords)
      .join(' ')
      .trim();
    if (chunk) chunks.push(chunk);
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
  const sections = content.split(/(?=^#{1,3}\s+)/m);

  sections.forEach((section, sectionIndex) => {
    const sectionTitle = section.match(/^#{1,3}\s+(.+)$/m)?.[1]?.trim();
    const body = section.replace(/^#{1,3}\s+.+\r?\n?/, '').trim();
    const text = cleanMarkdown(body);

    if (!text || /^\s*(?:[-*]\s*)?TODO\b/i.test(text)) return;

    const fullTitle = sectionTitle ? `${title}: ${sectionTitle}` : title;
    const sectionUrl =
      source === 'Blog' && sectionTitle
        ? `${url}#${slugify(sectionTitle)}`
        : url;
    addDocument(documents, {
      id: `${idPrefix}-${sectionIndex + 1}`,
      title: fullTitle,
      source,
      url: sectionUrl,
      text,
    });
  });

  return documents;
}

const cvSections = [
  { name: 'Education', marker: /^education$/i, anchor: 'about' },
  {
    name: 'Technical Skills',
    marker: /^technical skills$/i,
    anchor: 'skills',
  },
  { name: 'Projects', marker: /^projects$/i, anchor: 'projects' },
  { name: 'Experience', marker: /^experience$/i, anchor: 'experience' },
  {
    name: 'Publications & Awards',
    marker: /^publications\s*&\s*awards$/i,
    anchor: 'publications',
  },
  {
    name: 'Extracurricular',
    marker: /^extracurricular$/i,
    anchor: 'activities',
  },
] as const;

export function buildCvDocuments(pdfText: string): CorpusDocument[] {
  const lines = pdfText
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const sections: Array<{ name: string; anchor: string; lines: string[] }> = [];
  let currentSection: (typeof sections)[number] | undefined;

  for (const line of lines) {
    const match = cvSections.find(({ marker }) => marker.test(line));
    if (match) {
      currentSection = { name: match.name, anchor: match.anchor, lines: [] };
      sections.push(currentSection);
      continue;
    }
    if (currentSection && !isPrivateCvLine(line)) {
      currentSection.lines.push(line);
    }
  }

  const documents: CorpusDocument[] = [];
  for (const section of sections) {
    const text = section.lines.join('\n').trim();
    if (!text) continue;

    const sourceUrl = `/#${section.anchor}`;
    const entries =
      section.name === 'Projects'
        ? splitAtKnownTitles(
            text,
            portfolioData.projects.map((project) => project.title),
          )
        : section.name === 'Experience'
          ? splitAtKnownTitles(
              text,
              ['F5 Networks', 'Fidelity Investments'],
              true,
            )
          : section.name === 'Education'
            ? splitAtKnownTitles(
                text,
                portfolioData.education.map((education) => education.school),
              )
            : [text];

    entries.forEach((entry, index) => {
      const chunks = splitLongText(entry);
      chunks.forEach((chunk, chunkIndex) => {
        const title =
          chunks.length > 1
            ? `CV: ${section.name} (${index + 1}.${chunkIndex + 1})`
            : `CV: ${section.name}${
                entries.length > 1 ? ` (${index + 1})` : ''
              }`;
        documents.push({
          id: `cv-${section.name.toLowerCase().replace(/\W+/g, '-')}-${index + 1}${
            chunkIndex ? `-${chunkIndex + 1}` : ''
          }`,
          title,
          source: 'CV',
          url: sourceUrl,
          text: chunk,
        });
      });
    });
  }

  return documents;
}

function splitAtKnownTitles(
  text: string,
  titles: string[],
  allowRepeatedTitles = false,
): string[] {
  const lines = text.split('\n');
  const normalizedTitles = titles.map((title) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, ''),
  );
  const groups: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    const normalizedLine = line.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const startsEntry = normalizedTitles.some(
      (title) =>
        normalizedLine.includes(title) &&
        (allowRepeatedTitles || !groups.some((group) => group.includes(line))),
    );

    if (startsEntry && current.length > 0) {
      groups.push(current.join(' ').trim());
      current = [];
    }
    current.push(line);
  }
  if (current.length > 0) groups.push(current.join(' ').trim());

  return groups.length > 1 ? groups : [text];
}
