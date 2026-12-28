import { CATEGORY_BY_SLUG, DOC_ARTICLES } from '../content/index';
import { CategorySlug, DocArticle, DocBlock } from '../content/types';

export interface SearchResult {
  article: DocArticle;
  categoryTitle: string;
  score: number;
  matchedSectionId?: string;
  matchedSectionHeading?: string;
  snippet: string;
}

export function extractBlockPlainText(block: DocBlock): string {
  switch (block.type) {
    case 'paragraph':
      return block.text;
    case 'list':
      return block.items
        .map((item) => (item.lead ? `${item.lead} ${item.text}` : item.text))
        .join(' ');
    case 'table':
      return [
        block.caption ?? '',
        block.headers.join(' '),
        ...block.rows.map((row) => row.join(' ')),
      ]
        .filter(Boolean)
        .join(' ');
    case 'code':
      return `${block.filename ?? ''} ${block.code}`;
    case 'callout':
      return `${block.title} ${block.body}`;
    case 'endpoint':
      return `${block.method} ${block.path} ${block.authScope} ${block.summary}`;
    case 'diagram':
      return block.caption;
  }
}

function buildExcerpt(source: string, tokens: string[], maxLength = 155): string {
  const normalizedSource = source.replace(/\s+/g, ' ').trim();
  if (normalizedSource.length <= maxLength) {
    return normalizedSource;
  }

  const lower = normalizedSource.toLowerCase();
  let earliestIndex = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (earliestIndex === -1 || idx < earliestIndex)) {
      earliestIndex = idx;
    }
  }

  if (earliestIndex === -1) {
    return `${normalizedSource.slice(0, maxLength - 1).trimEnd()}…`;
  }

  const start = Math.max(0, earliestIndex - 42);
  const end = Math.min(normalizedSource.length, start + maxLength);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < normalizedSource.length ? '…' : '';
  return `${prefix}${normalizedSource.slice(start, end).trim()}${suffix}`;
}

export function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

export function searchDocumentation(
  rawQuery: string,
  options?: { categorySlug?: CategorySlug | 'all'; limit?: number }
): SearchResult[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return [];
  }

  const fullQueryLower = trimmed.toLowerCase();
  const tokens = tokenizeQuery(trimmed);
  const effectiveTokens = tokens.length > 0 ? tokens : [fullQueryLower];
  const categoryFilter = options?.categorySlug ?? 'all';
  const limit = options?.limit ?? 20;

  const results: SearchResult[] = [];

  for (const article of DOC_ARTICLES) {
    if (categoryFilter !== 'all' && article.categorySlug !== categoryFilter) {
      continue;
    }

    const categoryTitle = CATEGORY_BY_SLUG[article.categorySlug].title;
    let score = 0;
    let matchedSectionId: string | undefined;
    let matchedSectionHeading: string | undefined;
    let bestSnippetSource = article.summary;
    let bestSectionScore = 0;

    const idLower = article.id.toLowerCase();
    const titleLower = article.title.toLowerCase();
    const summaryLower = article.summary.toLowerCase();
    const categoryLower = categoryTitle.toLowerCase();
    const keywordsLower = article.keywords.join(' ').toLowerCase();

    if (idLower === fullQueryLower) {
      score += 120;
    } else if (idLower.includes(fullQueryLower)) {
      score += 80;
    }

    if (titleLower.includes(fullQueryLower)) {
      score += 65;
    }
    if (summaryLower.includes(fullQueryLower)) {
      score += 32;
    }
    if (keywordsLower.includes(fullQueryLower)) {
      score += 38;
    }
    if (categoryLower.includes(fullQueryLower)) {
      score += 16;
    }

    let matchedTokenCount = 0;
    const allArticleTextLower = [
      idLower,
      titleLower,
      summaryLower,
      categoryLower,
      keywordsLower,
      ...article.sections.map(
        (section) =>
          `${section.heading.toLowerCase()} ${section.blocks
            .map((b) => extractBlockPlainText(b).toLowerCase())
            .join(' ')}`
      ),
    ].join(' ');

    for (const token of effectiveTokens) {
      if (allArticleTextLower.includes(token)) {
        matchedTokenCount += 1;
      }
      if (titleLower.includes(token)) score += 22;
      if (idLower.includes(token)) score += 20;
      if (keywordsLower.includes(token)) score += 16;
      if (summaryLower.includes(token)) score += 10;
    }

    // Require every query token to appear somewhere in the document for multi-word precision
    if (matchedTokenCount < effectiveTokens.length) {
      continue;
    }

    for (const section of article.sections) {
      const headingLower = section.heading.toLowerCase();
      const bodyText = section.blocks.map(extractBlockPlainText).join(' ');
      const bodyLower = bodyText.toLowerCase();
      let sectionScore = 0;

      if (headingLower.includes(fullQueryLower)) {
        sectionScore += 30;
      }
      if (bodyLower.includes(fullQueryLower)) {
        sectionScore += 22;
      }
      for (const token of effectiveTokens) {
        if (headingLower.includes(token)) sectionScore += 12;
        if (bodyLower.includes(token)) sectionScore += 6;
      }

      if (sectionScore > 0) {
        score += sectionScore;
        if (sectionScore > bestSectionScore) {
          bestSectionScore = sectionScore;
          matchedSectionId = section.id;
          matchedSectionHeading = section.heading;
          bestSnippetSource = bodyText || article.summary;
        }
      }
    }

    if (score > 0) {
      results.push({
        article,
        categoryTitle,
        score,
        matchedSectionId,
        matchedSectionHeading,
        snippet: buildExcerpt(bestSnippetSource, effectiveTokens),
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score || b.article.lastUpdated.localeCompare(a.article.lastUpdated))
    .slice(0, limit);
}
