import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { buildMarkdownDocuments, buildPortfolioDocuments } from '@/lib/rag/corpus';
import { containsPrivateInformation } from '@/lib/rag/privacy';
import { parseFrontmatter } from '@/utils/helpers';

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

async function main(): Promise<void> {
  for (const text of ['Built a test suite.', 'Road trips are fun.', 'Suite stories.', 'https://example.com']) {
    assert.equal(containsPrivateInformation(text), false, `False-positive privacy match: ${text}`);
  }

  for (const text of [
    'Call (443) 688-3867.',
    'Phone +91 95915 09497.',
    'Phone 4436883867.',
    '123 Main Street.',
    'Suite 5B, 100 Main St.',
    'Home address: 10 Downing Street.',
  ]) {
    assert.equal(containsPrivateInformation(text), true, `Missed private information: ${text}`);
  }

  const portfolioDocuments = buildPortfolioDocuments();
  assert.ok(
    portfolioDocuments.some(
      (document) =>
        document.title.includes('Geometric Error Prediction') &&
        document.text.includes('CCM (Cosine Centroid Margin)'),
    ),
    'The geometric error prediction chunk should include the CCM name and expansion.',
  );
  for (const document of portfolioDocuments) {
    assert.equal(
      containsPrivateInformation(`${document.title}\n${document.text}`),
      false,
      `Portfolio chunk failed its privacy check: ${document.title}`,
    );
  }
  const portfolioText = portfolioDocuments
    .map((document) => `${document.title}\n${document.text}`)
    .join('\n');
  for (const excludedValue of [
    'akowshik@umd.edu',
    '(443) 688-3867',
    'College Park, MD, USA',
    'Bangalore, India',
  ]) {
    assert.equal(portfolioText.includes(excludedValue), false, `Indexed excluded value: ${excludedValue}`);
  }

  const groupedSections = buildMarkdownDocuments(
    '# Sample\n\n## Benefits\n\n### Scalability\n\nSmall section with seven useful words.\n\n### Reliability\n\nAnother short section with seven useful words.',
    'Sample article',
    'Blog',
    '/blog/sample',
    'sample',
  );
  assert.equal(groupedSections.length, 1, 'Short sections should be merged.');
  assert.ok(groupedSections[0].title.includes('Benefits'));
  assert.ok(groupedSections[0].text.includes('Benefits > Scalability'));
  assert.ok(groupedSections[0].text.includes('Benefits > Reliability'));
  assert.equal(groupedSections[0].url, '/blog/sample#scalability');

  const blogDocuments = [];
  for (const filename of (await readdir('content/blog')).filter((name) =>
    name.endsWith('.md'),
  )) {
    const markdown = await readFile(`content/blog/${filename}`, 'utf8');
    const { data, content } = parseFrontmatter(markdown);
    const title =
      typeof data.title === 'string'
        ? data.title
        : filename.replace(/\.md$/i, '').replace(/[-_]+/g, ' ');
    const slug =
      typeof data.slug === 'string'
        ? data.slug
        : filename.replace(/\.md$/i, '');
    blogDocuments.push(
      ...buildMarkdownDocuments(
        `# ${title}\n\n${content}`,
        title,
        'Blog',
        `/blog/${slug}`,
        `blog-${slug}`,
      ),
    );
  }
  for (const document of blogDocuments) {
    assert.ok(
      wordCount(document.text) >= 140,
      `Blog chunk is too small after section merging: ${document.title} (${wordCount(document.text)} words)`,
    );
  }
  assert.ok(
    blogDocuments.some(
      (document) =>
        document.title.includes('Benefits of Microservices') &&
        document.text.includes('Benefits of Microservices > Scalability'),
    ),
    'Blog chunks should retain parent heading context.',
  );

  const aboutMarkdown = await readFile('content/about-me.md', 'utf8');
  const aboutDocuments = buildMarkdownDocuments(
    aboutMarkdown,
    'About me',
    'About me',
    '/#about',
    'about-me',
  );
  assert.ok(aboutDocuments.some((document) => /played and composed music/.test(document.text)));
  assert.ok(aboutDocuments.every((document) => !/\bTODO\b/i.test(document.text)));

  for (const document of [...blogDocuments, ...aboutDocuments]) {
    assert.equal(
      containsPrivateInformation(`${document.title}\n${document.text}`),
      false,
      `Markdown chunk failed its privacy check: ${document.title}`,
    );
  }

  for (const document of [...portfolioDocuments, ...blogDocuments, ...aboutDocuments]) {
    assert.ok(wordCount(document.text) > 0, `Empty chunk: ${document.title}`);
  }

  console.log(
    `RAG content checks passed: ${portfolioDocuments.length} portfolio chunks, ${aboutDocuments.length} about-me chunks.`,
  );
}

main().catch((error: unknown) => {
  console.error('RAG content checks failed:', error);
  process.exitCode = 1;
});
