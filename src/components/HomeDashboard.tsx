import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import {
  CATEGORY_BY_SLUG,
  DOC_ARTICLES,
  DOC_CATEGORIES,
  getArticlesByCategory,
  getPopularArticles,
  getQuickLinkArticles,
  getRecentlyUpdatedArticles,
} from '../content/index';
import { formatIsoDate } from '../lib/routing';
import { searchDocumentation } from '../lib/search';
import { CategoryIcon } from './CategoryIcon';

interface HomeDashboardProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

const SAMPLE_SEARCH_TOPICS = ['PKCE', 'refresh token', 'Stratos Gateway', 'mTLS', 'RFC 9457', 'Sev-1'];

export function HomeDashboard({ onNavigate }: HomeDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchDocumentation(searchQuery, { limit: 8 });
  }, [searchQuery]);

  const recentlyUpdated = useMemo(() => getRecentlyUpdatedArticles(6), []);
  const popularArticles = useMemo(() => getPopularArticles(6), []);
  const quickLinks = useMemo(() => getQuickLinkArticles(), []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    sectionId?: string
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path, sectionId);
  };

  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      {/* Primary Hero & Global Documentation Search */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-blue-700">
            MSI Technologies · Internal Engineering Documentation
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Engineering Knowledge Wiki
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
            Authoritative technical specifications, authentication flows, platform API references,
            security standards, and engineering governance policies across {DOC_CATEGORIES.length}{' '}
            spaces and {DOC_ARTICLES.length} maintained documents.
          </p>
        </div>

        <div className="relative mt-6 max-w-2xl">
          <label htmlFor="home-doc-search" className="sr-only">
            Search all MSI Technologies documentation
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="home-doc-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search authentication flows, API endpoints, security policies, or page IDs…"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear documentation search"
                className="absolute right-2.5 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {!searchQuery.trim() && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
              <span>Common lookups:</span>
              {SAMPLE_SEARCH_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSearchQuery(topic)}
                  className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-blue-700 hover:decoration-blue-600"
                >
                  {topic}
                </button>
              ))}
            </div>
          )}

          {searchQuery.trim() && (
            <div
              data-testid="home-search-results"
              className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
            >
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    No documents matched &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try searching by domain keyword such as OAuth, JWKS, deployments, mTLS, or ADR.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-3 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-xs text-slate-500">
                    <span className="tabular-nums">
                      {searchResults.length} matching{' '}
                      {searchResults.length === 1 ? 'article' : 'articles'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-blue-700 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {searchResults.map((result) => (
                      <li key={result.article.id}>
                        <a
                          href={
                            result.matchedSectionId
                              ? `${result.article.path}#${result.matchedSectionId}`
                              : result.article.path
                          }
                          onClick={(e) =>
                            handleLinkClick(e, result.article.path, result.matchedSectionId)
                          }
                          className="block px-4 py-3 transition-colors hover:bg-blue-50/50"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {result.article.title}
                            </span>
                            <span className="font-mono text-xs text-slate-500">
                              {result.article.id}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {result.categoryTitle}
                            {result.matchedSectionHeading
                              ? ` · ${result.matchedSectionHeading}`
                              : ''}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                            {result.snippet}
                          </p>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Quick Links to Core Technical Documentation */}
      <section aria-labelledby="quick-links-heading" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="quick-links-heading" className="text-base font-semibold text-slate-900">
            Quick Links to Core Technical Docs
          </h2>
          <span className="text-xs text-slate-500">High-frequency engineering references</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((article) => (
            <a
              key={article.id}
              href={article.path}
              onClick={(e) => handleLinkClick(e, article.path)}
              className="group flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-blue-300 hover:bg-blue-50/30"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-700">
                  {article.quickLinkLabel ?? article.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  <span className="font-mono">{article.id}</span> ·{' '}
                  {CATEGORY_BY_SLUG[article.categorySlug].shortTitle}
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>

      {/* Documentation Categories */}
      <section aria-labelledby="categories-heading" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="categories-heading" className="text-base font-semibold text-slate-900">
            Documentation Categories
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {DOC_CATEGORIES.length} knowledge spaces
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DOC_CATEGORIES.map((category) => {
            const articles = getArticlesByCategory(category.slug);
            return (
              <div
                key={category.slug}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                      <CategoryIcon name={category.icon} className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {articles.length} {articles.length === 1 ? 'article' : 'articles'}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-[15px] font-semibold text-slate-900">
                    <a
                      href={category.path}
                      onClick={(e) => handleLinkClick(e, category.path)}
                      className="hover:text-blue-700 hover:underline"
                    >
                      {category.title}
                    </a>
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">{category.description}</p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <a
                    href={category.path}
                    onClick={(e) => handleLinkClick(e, category.path)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline"
                  >
                    <span>Browse {category.shortTitle}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently Updated & Popular Knowledge Articles */}
      <section className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
        {/* Recently Updated Pages */}
        <div className="flex flex-col rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Recently Updated Pages</h2>
            </div>
            <span className="text-xs text-slate-500">Latest revisions</span>
          </div>

          <ul className="divide-y divide-slate-100">
            {recentlyUpdated.map((article) => (
              <li key={article.id}>
                <a
                  href={article.path}
                  onClick={(e) => handleLinkClick(e, article.path)}
                  className="block px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-slate-900 hover:text-blue-700">
                      {article.title}
                    </span>
                    <time
                      dateTime={article.lastUpdated}
                      className="shrink-0 font-mono text-xs tabular-nums text-slate-500"
                    >
                      {formatIsoDate(article.lastUpdated)}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-mono">{article.id}</span> ·{' '}
                    {CATEGORY_BY_SLUG[article.categorySlug].title} · Updated by {article.author}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Popular Knowledge Articles */}
        <div className="flex flex-col rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Popular Knowledge Articles</h2>
            </div>
            <span className="text-xs text-slate-500">Most referenced</span>
          </div>

          <ol className="divide-y divide-slate-100">
            {popularArticles.map((article, idx) => (
              <li key={article.id}>
                <a
                  href={article.path}
                  onClick={(e) => handleLinkClick(e, article.path)}
                  className="flex items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-blue-700">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900">{article.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">{article.summary}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {CATEGORY_BY_SLUG[article.categorySlug].title} ·{' '}
                      <span className="tabular-nums">{article.readTimeMinutes} min read</span>
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
