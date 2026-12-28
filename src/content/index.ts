import { CANONICAL_BASE_URL, DOC_CATEGORIES } from './categories';
import { API_ARTICLES } from './docs/api';
import { ARCHITECTURE_ARTICLES } from './docs/architecture';
import { AUTHENTICATION_ARTICLES } from './docs/authentication';
import { DEVELOPMENT_ARTICLES } from './docs/development';
import { GOVERNANCE_ARTICLES } from './docs/governance';
import { SECURITY_ARTICLES } from './docs/security';
import { CategorySlug, DocArticle, DocCategory, KnowledgeCorpus } from './types';

export * from './types';
export { CANONICAL_BASE_URL, DOC_CATEGORIES };

export const DOC_ARTICLES: DocArticle[] = [
  ...AUTHENTICATION_ARTICLES,
  ...API_ARTICLES,
  ...ARCHITECTURE_ARTICLES,
  ...SECURITY_ARTICLES,
  ...DEVELOPMENT_ARTICLES,
  ...GOVERNANCE_ARTICLES,
];

export const KNOWLEDGE_CORPUS: KnowledgeCorpus = {
  organization: 'MSI Technologies',
  portalName: 'MSI Technologies Engineering Wiki',
  baseUrl: CANONICAL_BASE_URL,
  schemaVersion: '1.0.0',
  generatedAt: '2026-12-08T00:00:00Z',
  categories: DOC_CATEGORIES,
  articles: DOC_ARTICLES,
};

export const CATEGORY_BY_SLUG: Record<CategorySlug, DocCategory> = DOC_CATEGORIES.reduce(
  (acc, category) => {
    acc[category.slug] = category;
    return acc;
  },
  {} as Record<CategorySlug, DocCategory>
);

export const ARTICLE_BY_ID: Record<string, DocArticle> = DOC_ARTICLES.reduce(
  (acc, article) => {
    acc[article.id] = article;
    return acc;
  },
  {} as Record<string, DocArticle>
);

export function getArticlesByCategory(categorySlug: CategorySlug): DocArticle[] {
  return DOC_ARTICLES.filter((article) => article.categorySlug === categorySlug);
}

export function getRecentlyUpdatedArticles(limit = 6): DocArticle[] {
  return [...DOC_ARTICLES]
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
    .slice(0, limit);
}

export function getPopularArticles(limit = 6): DocArticle[] {
  return DOC_ARTICLES.filter((article) => typeof article.popularRank === 'number')
    .sort((a, b) => (a.popularRank ?? 999) - (b.popularRank ?? 999))
    .slice(0, limit);
}

export function getQuickLinkArticles(): DocArticle[] {
  const seenCategories = new Set<CategorySlug>();
  const quickLinks: DocArticle[] = [];
  for (const article of DOC_ARTICLES) {
    if (article.quickLinkLabel && !seenCategories.has(article.categorySlug)) {
      seenCategories.add(article.categorySlug);
      quickLinks.push(article);
    }
  }
  return quickLinks;
}

export function getRelatedArticles(article: DocArticle): DocArticle[] {
  return article.relatedIds
    .map((id) => ARTICLE_BY_ID[id])
    .filter((item): item is DocArticle => Boolean(item));
}
