import {
  CATEGORY_BY_SLUG,
  DOC_ARTICLES,
  DOC_CATEGORIES,
  getArticlesByCategory,
} from '../content/index';
import { CategorySlug, DocArticle, DocCategory } from '../content/types';

export type ResolvedRoute =
  | { kind: 'home' }
  | { kind: 'category'; category: DocCategory; articles: DocArticle[] }
  | { kind: 'article'; category: DocCategory; article: DocArticle }
  | { kind: 'not-found'; path: string };

export interface BreadcrumbItem {
  label: string;
  path: string;
  isCurrent: boolean;
}

export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  const trimmed = withoutQuery.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function resolveRoute(pathname: string): ResolvedRoute {
  const normalized = normalizePathname(pathname);

  if (normalized === '/' || normalized === '/docs') {
    return { kind: 'home' };
  }

  const segments = normalized.split('/').filter(Boolean);
  if (segments[0] !== 'docs' || segments.length > 3) {
    return { kind: 'not-found', path: normalized };
  }

  const categorySlug = segments[1] as CategorySlug;
  const category = CATEGORY_BY_SLUG[categorySlug];
  if (!category) {
    return { kind: 'not-found', path: normalized };
  }

  if (segments.length === 2) {
    return {
      kind: 'category',
      category,
      articles: getArticlesByCategory(category.slug),
    };
  }

  const articleSlug = segments[2];
  const article = DOC_ARTICLES.find(
    (item) => item.categorySlug === category.slug && item.slug === articleSlug
  );

  if (!article) {
    return { kind: 'not-found', path: normalized };
  }

  return {
    kind: 'article',
    category,
    article,
  };
}

export function buildBreadcrumbs(route: ResolvedRoute): BreadcrumbItem[] {
  if (route.kind === 'home') {
    return [{ label: 'Home', path: '/', isCurrent: true }];
  }

  if (route.kind === 'category') {
    return [
      { label: 'Home', path: '/', isCurrent: false },
      { label: route.category.title, path: route.category.path, isCurrent: true },
    ];
  }

  if (route.kind === 'article') {
    return [
      { label: 'Home', path: '/', isCurrent: false },
      { label: route.category.title, path: route.category.path, isCurrent: false },
      { label: route.article.title, path: route.article.path, isCurrent: true },
    ];
  }

  return [
    { label: 'Home', path: '/', isCurrent: false },
    { label: 'Page Not Found', path: route.path, isCurrent: true },
  ];
}

export function getAdjacentArticles(articleId: string): {
  previous: DocArticle | null;
  next: DocArticle | null;
} {
  const orderedArticles: DocArticle[] = [];
  for (const cat of [...DOC_CATEGORIES].sort((a, b) => a.order - b.order)) {
    orderedArticles.push(...getArticlesByCategory(cat.slug));
  }

  const index = orderedArticles.findIndex((item) => item.id === articleId);
  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: index > 0 ? orderedArticles[index - 1] : null,
    next: index < orderedArticles.length - 1 ? orderedArticles[index + 1] : null,
  };
}

export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
