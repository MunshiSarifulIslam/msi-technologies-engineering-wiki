import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, FileJson2, Link2 } from 'lucide-react';
import { CATEGORY_BY_SLUG, getRelatedArticles } from '../content/index';
import { DocArticle, DocCategory } from '../content/types';
import { formatIsoDate, getAdjacentArticles } from '../lib/routing';
import { DocBlockRenderer } from './DocBlockRenderer';

interface ArticleViewProps {
  category: DocCategory;
  article: DocArticle;
  onNavigate: (path: string, sectionId?: string) => void;
  onOpenExport: () => void;
}

export function ArticleView({
  category,
  article,
  onNavigate,
  onOpenExport,
}: ArticleViewProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    article.sections[0]?.id ?? ''
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  const relatedArticles = useMemo(() => getRelatedArticles(article), [article]);
  const adjacent = useMemo(() => getAdjacentArticles(article.id), [article.id]);

  useEffect(() => {
    setActiveSectionId(article.sections[0]?.id ?? '');
  }, [article.id, article.sections]);

  useEffect(() => {
    const sectionElements = article.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sectionElements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-80px 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const el of sectionElements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [article.id, article.sections]);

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

  const handleTocClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    event.preventDefault();
    setActiveSectionId(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.history.replaceState(null, '', `${article.path}#${sectionId}`);
  };

  const handleCopyCanonicalUrl = () => {
    setCopiedUrl(true);
    navigator.clipboard?.writeText(article.canonicalUrl).catch(() => undefined);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1180px] gap-10 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <article
        className="min-w-0 flex-1 max-w-[780px]"
        data-page-id={article.id}
        data-category-slug={article.categorySlug}
        data-canonical-url={article.canonicalUrl}
        data-last-updated={article.lastUpdated}
      >
        {/* Page Header & Unboxed Metadata */}
        <header className="border-b border-slate-200 pb-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-semibold text-blue-700">{article.id}</span>
            <span aria-hidden="true">·</span>
            <a
              href={category.path}
              onClick={(e) => handleLinkClick(e, category.path)}
              className="font-medium text-slate-700 hover:text-blue-700 hover:underline"
            >
              {category.title}
            </a>
            <span aria-hidden="true">·</span>
            <span>
              Last updated{' '}
              <time dateTime={article.lastUpdated} className="tabular-nums text-slate-700">
                {formatIsoDate(article.lastUpdated)}
              </time>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                article.status === 'Current'
                  ? 'font-medium text-emerald-700'
                  : 'font-medium text-amber-700'
              }
            >
              {article.status}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-[30px] sm:leading-tight">
            {article.title}
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">{article.summary}</p>

          {/* Compact Source & Ownership Metadata Bar */}
          <div className="mt-5 flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>
                  Owner: <strong className="font-medium text-slate-900">{article.ownerTeam}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Author: <strong className="font-medium text-slate-900">{article.author}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{article.canonicalUrl}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCanonicalUrl}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>URL copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap"
              >
                <FileJson2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>View JSON</span>
              </button>
            </div>
          </div>
        </header>

        {/* Mobile / Tablet Inline Table of Contents */}
        <details className="mt-6 rounded-lg border border-slate-200 bg-slate-50/60 p-4 xl:hidden">
          <summary className="cursor-pointer text-xs font-semibold text-slate-900">
            Table of Contents ({article.sections.length} sections)
          </summary>
          <nav aria-label="Article table of contents" className="mt-3">
            <ul className="space-y-1.5 text-sm">
              {article.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`${article.path}#${section.id}`}
                    onClick={(e) => handleTocClick(e, section.id)}
                    className="block py-0.5 text-slate-600 hover:text-blue-700 hover:underline"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </details>

        {/* Article Sections */}
        <div className="mt-8 space-y-10">
          {article.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`heading-${section.id}`}
              className="scroll-mt-20"
            >
              <h2
                id={`heading-${section.id}`}
                className="border-b border-slate-200/80 pb-2 text-xl font-semibold tracking-tight text-slate-950"
              >
                <a
                  href={`${article.path}#${section.id}`}
                  onClick={(e) => handleTocClick(e, section.id)}
                  className="hover:text-blue-700"
                >
                  {section.heading}
                </a>
              </h2>
              <div className="mt-3">
                {section.blocks.map((block, index) => (
                  <DocBlockRenderer key={`${section.id}-block-${index}`} block={block} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Related Documentation */}
        {relatedArticles.length > 0 && (
          <section
            aria-labelledby="related-docs-heading"
            className="mt-12 border-t border-slate-200 pt-8"
          >
            <h2 id="related-docs-heading" className="text-base font-semibold text-slate-900">
              Related Documentation
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Cross-referenced specifications and companion policies within MSI Technologies Wiki.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {relatedArticles.map((related) => (
                <a
                  key={related.id}
                  href={related.path}
                  onClick={(e) => handleLinkClick(e, related.path)}
                  className="group rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/25"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      {CATEGORY_BY_SLUG[related.categorySlug].shortTitle}
                    </span>
                    <span className="shrink-0 font-mono text-blue-700">{related.id}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    {related.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                    {related.summary}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Previous / Next Article Footer */}
        <nav
          aria-label="Adjacent documentation pages"
          className="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2"
        >
          {adjacent.previous ? (
            <a
              href={adjacent.previous.path}
              onClick={(e) => handleLinkClick(e, adjacent.previous!.path)}
              className="group flex flex-col rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                {adjacent.previous.title}
              </span>
            </a>
          ) : (
            <div />
          )}

          {adjacent.next ? (
            <a
              href={adjacent.next.path}
              onClick={(e) => handleLinkClick(e, adjacent.next!.path)}
              className="group flex flex-col items-end rounded-lg border border-slate-200 bg-white p-4 text-right transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                {adjacent.next.title}
              </span>
            </a>
          ) : (
            <div />
          )}
        </nav>
      </article>

      {/* Desktop Right-Rail Table of Contents */}
      <aside
        aria-label="On this page"
        className="hidden xl:block xl:w-60 xl:shrink-0"
      >
        <div className="sticky top-22">
          <p className="text-xs font-semibold text-slate-900">On this page</p>
          <nav aria-label="Section navigation" className="mt-3">
            <ul className="space-y-1 border-l border-slate-200 pl-3 text-[13px]">
              {article.sections.map((section) => {
                const isActive = activeSectionId === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`${article.path}#${section.id}`}
                      onClick={(e) => handleTocClick(e, section.id)}
                      className={`block py-1 leading-snug transition-colors ${
                        isActive
                          ? 'font-medium text-blue-700'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {section.heading}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500 space-y-2">
            <div>
              <p className="font-medium text-slate-700">Page Identifier</p>
              <p className="mt-0.5 font-mono text-slate-600">{article.id}</p>
            </div>
            <div>
              <p className="font-medium text-slate-700">Review Cycle</p>
              <p className="mt-0.5 tabular-nums">Every {article.reviewCycleDays} days</p>
            </div>
            <div>
              <p className="font-medium text-slate-700">Keywords</p>
              <p className="mt-0.5 leading-5 text-slate-500">
                {article.keywords.slice(0, 6).join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
