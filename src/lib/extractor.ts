import { CATEGORY_BY_SLUG, KNOWLEDGE_CORPUS } from '../content/index';
import { DocArticle, DocBlock } from '../content/types';

export interface ExtractedSectionChunk {
  sectionId: string;
  anchorUrl: string;
  heading: string;
  plainText: string;
}

export interface ExtractedArticleDocument {
  schemaVersion: string;
  pageId: string;
  sourceUrl: string;
  path: string;
  title: string;
  summary: string;
  category: {
    id: string;
    slug: string;
    title: string;
  };
  ownerTeam: string;
  author: string;
  lastUpdated: string;
  status: string;
  keywords: string[];
  relatedPageIds: string[];
  sections: ExtractedSectionChunk[];
}

export interface CorpusManifestDocument {
  organization: string;
  portalName: string;
  baseUrl: string;
  schemaVersion: string;
  generatedAt: string;
  totalCategories: number;
  totalArticles: number;
  documents: Array<{
    pageId: string;
    title: string;
    categorySlug: string;
    path: string;
    sourceUrl: string;
    lastUpdated: string;
    ownerTeam: string;
    sectionCount: number;
  }>;
}

export interface FullCorpusSection {
  sectionId: string;
  heading: string;
  content: string;
}

export interface FullCorpusDocument {
  pageId: string;
  title: string;
  categorySlug: string;
  sourceUrl: string;
  lastUpdated: string;
  ownerTeam: string;
  sections: FullCorpusSection[];
}

export interface FullKnowledgeCorpusResponse {
  organization: string;
  portalName: string;
  schemaVersion: string;
  generatedAt: string;
  totalCategories: number;
  totalArticles: number;
  documents: FullCorpusDocument[];
}

function blockToMarkdown(block: DocBlock): string {
  switch (block.type) {
    case 'paragraph':
      return block.text;
    case 'list':
      return block.items
        .map((item, idx) => {
          const prefix = block.ordered ? `${idx + 1}.` : '-';
          return item.lead ? `${prefix} **${item.lead}** ${item.text}` : `${prefix} ${item.text}`;
        })
        .join('\n');
    case 'table': {
      const headerRow = `| ${block.headers.join(' | ')} |`;
      const dividerRow = `| ${block.headers.map(() => '---').join(' | ')} |`;
      const dataRows = block.rows.map((row) => `| ${row.join(' | ')} |`).join('\n');
      return [block.caption ? `_${block.caption}_` : '', headerRow, dividerRow, dataRows]
        .filter(Boolean)
        .join('\n');
    }
    case 'code': {
      const header = block.filename ? `File: ${block.filename}\n` : '';
      return `${header}\`\`\`${block.language}\n${block.code}\n\`\`\``;
    }
    case 'callout':
      return `> **${block.title}:** ${block.body}`;
    case 'endpoint':
      return `\`${block.method} ${block.path}\` (Scope: \`${block.authScope}\`) — ${block.summary}`;
    case 'diagram':
      return `[Diagram: ${block.caption}]`;
  }
}

export function extractArticleDocument(article: DocArticle): ExtractedArticleDocument {
  const category = CATEGORY_BY_SLUG[article.categorySlug];
  return {
    schemaVersion: KNOWLEDGE_CORPUS.schemaVersion,
    pageId: article.id,
    sourceUrl: article.canonicalUrl,
    path: article.path,
    title: article.title,
    summary: article.summary,
    category: {
      id: category.id,
      slug: category.slug,
      title: category.title,
    },
    ownerTeam: article.ownerTeam,
    author: article.author,
    lastUpdated: article.lastUpdated,
    status: article.status,
    keywords: article.keywords,
    relatedPageIds: article.relatedIds,
    sections: article.sections.map((section) => ({
      sectionId: section.id,
      anchorUrl: `${article.canonicalUrl}#${section.id}`,
      heading: section.heading,
      plainText: section.blocks.map(blockToMarkdown).join('\n\n'),
    })),
  };
}

export function articleToMarkdown(article: DocArticle): string {
  const category = CATEGORY_BY_SLUG[article.categorySlug];
  const frontmatter = [
    '---',
    `page_id: ${article.id}`,
    `title: "${article.title}"`,
    `category: "${category.title}"`,
    `source_url: "${article.canonicalUrl}"`,
    `owner_team: "${article.ownerTeam}"`,
    `last_updated: "${article.lastUpdated}"`,
    '---',
  ].join('\n');

  const body = article.sections
    .map((section) => `## ${section.heading}\n\n${section.blocks.map(blockToMarkdown).join('\n\n')}`)
    .join('\n\n');

  return `${frontmatter}\n\n# ${article.title}\n\n${article.summary}\n\n${body}\n`;
}

export function extractCorpusManifest(): CorpusManifestDocument {
  return {
    organization: KNOWLEDGE_CORPUS.organization,
    portalName: KNOWLEDGE_CORPUS.portalName,
    baseUrl: KNOWLEDGE_CORPUS.baseUrl,
    schemaVersion: KNOWLEDGE_CORPUS.schemaVersion,
    generatedAt: KNOWLEDGE_CORPUS.generatedAt,
    totalCategories: KNOWLEDGE_CORPUS.categories.length,
    totalArticles: KNOWLEDGE_CORPUS.articles.length,
    documents: KNOWLEDGE_CORPUS.articles.map((article) => ({
      pageId: article.id,
      title: article.title,
      categorySlug: article.categorySlug,
      path: article.path,
      sourceUrl: article.canonicalUrl,
      lastUpdated: article.lastUpdated,
      ownerTeam: article.ownerTeam,
      sectionCount: article.sections.length,
    })),
  };
}

export function extractFullKnowledgeCorpus(): FullKnowledgeCorpusResponse {
  return {
    organization: KNOWLEDGE_CORPUS.organization,
    portalName: KNOWLEDGE_CORPUS.portalName,
    schemaVersion: KNOWLEDGE_CORPUS.schemaVersion,
    generatedAt: KNOWLEDGE_CORPUS.generatedAt,
    totalCategories: KNOWLEDGE_CORPUS.categories.length,
    totalArticles: KNOWLEDGE_CORPUS.articles.length,
    documents: KNOWLEDGE_CORPUS.articles.map((article) => ({
      pageId: article.id,
      title: article.title,
      categorySlug: article.categorySlug,
      sourceUrl: article.canonicalUrl,
      lastUpdated: article.lastUpdated,
      ownerTeam: article.ownerTeam,
      sections: article.sections.map((section) => ({
        sectionId: section.id,
        heading: section.heading,
        content: section.blocks.map(blockToMarkdown).join('\n\n'),
      })),
    })),
  };
}
