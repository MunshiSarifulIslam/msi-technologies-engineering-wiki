import { ArrowRight } from 'lucide-react';
import { DocArticle, DocCategory } from '../content/types';
import { formatIsoDate } from '../lib/routing';
import { CategoryIcon } from './CategoryIcon';

interface CategoryViewProps {
  category: DocCategory;
  articles: DocArticle[];
  onNavigate: (path: string, sectionId?: string) => void;
}

export function CategoryView({ category, articles, onNavigate }: CategoryViewProps) {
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
    <div
      className="mx-auto w-full max-w-[1040px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
      data-category-id={category.id}
      data-canonical-url={category.canonicalUrl}
    >
      <header className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2.5 text-xs text-slate-500">
          <span className="font-mono font-medium text-slate-700">{category.id}</span>
          <span aria-hidden="true">·</span>
          <span>Owner: {category.ownerTeam}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {articles.length} {articles.length === 1 ? 'document' : 'documents'}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <CategoryIcon name={category.icon} className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {category.title}
          </h1>
        </div>

        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          {category.description}
        </p>

        <p className="mt-3 font-mono text-xs text-slate-500 break-all">
          Canonical space URL: {category.canonicalUrl}
        </p>
      </header>

      <section aria-label={`${category.title} articles`} className="mt-8">
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {articles.map((article) => (
            <div key={article.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-medium text-blue-700">{article.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated{' '}
                    <time dateTime={article.lastUpdated} className="tabular-nums">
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
                <span className="text-slate-500">Author: {article.author}</span>
              </div>

              <h2 className="mt-2.5 text-lg font-semibold text-slate-900">
                <a
                  href={article.path}
                  onClick={(e) => handleLinkClick(e, article.path)}
                  className="transition-colors hover:text-blue-700 hover:underline"
                >
                  {article.title}
                </a>
              </h2>

              <p className="mt-1.5 text-sm leading-6 text-slate-600">{article.summary}</p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Sections:</span>
                  {article.sections.map((section, idx) => (
                    <span key={section.id} className="inline-flex items-center gap-3">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-slate-300">
                          /
                        </span>
                      )}
                      <a
                        href={`${article.path}#${section.id}`}
                        onClick={(e) => handleLinkClick(e, article.path, section.id)}
                        className="hover:text-blue-700 hover:underline"
                      >
                        {section.heading}
                      </a>
                    </span>
                  ))}
                </div>

                <a
                  href={article.path}
                  onClick={(e) => handleLinkClick(e, article.path)}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline whitespace-nowrap"
                >
                  <span>Read document</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
