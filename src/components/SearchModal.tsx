import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileText, Search, X } from 'lucide-react';
import { DOC_CATEGORIES, getPopularArticles } from '../content/index';
import { CategorySlug } from '../content/types';
import { searchDocumentation } from '../lib/search';

interface SearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectResult: (path: string, sectionId?: string) => void;
}

export function SearchModal({
  open,
  initialQuery = '',
  onClose,
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setActiveIndex(0);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    }
  }, [open, initialQuery]);

  const results = useMemo(() => {
    return searchDocumentation(query, { categorySlug: categoryFilter, limit: 12 });
  }, [query, categoryFilter]);

  const suggestedArticles = useMemo(() => getPopularArticles(4), []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (!query.trim()) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (event.key === 'Enter' && results[activeIndex]) {
        event.preventDefault();
        const chosen = results[activeIndex];
        onSelectResult(chosen.article.path, chosen.matchedSectionId);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, query, results, activeIndex, onClose, onSelectResult]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 pt-14 pb-8 backdrop-blur-[1px] sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Global documentation search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by topic, endpoint, page ID (e.g. MSI-AUTH-002), or policy…"
            aria-label="Search MSI Technologies documentation"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="rounded border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-500 hover:bg-slate-50 hover:text-slate-800 whitespace-nowrap"
          >
            Esc
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-3 py-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All spaces
          </button>
          {DOC_CATEGORIES.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => setCategoryFilter(category.slug)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === category.slug
                  ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category.shortTitle}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="p-2">
              <p className="px-2 pb-2 text-xs font-medium text-slate-500">
                Frequently referenced documentation
              </p>
              <ul className="divide-y divide-slate-100">
                {suggestedArticles.map((article) => (
                  <li key={article.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectResult(article.path);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {article.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          <span className="font-mono">{article.id}</span> · {article.ownerTeam}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : results.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No documentation matches &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try searching for PKCE, refresh token, Stratos, mTLS, RFC 9457, or reset the space filter.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategoryFilter('all');
                    inputRef.current?.focus();
                  }}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset search &amp; filters
                </button>
              </div>
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-1">
              {results.map((result, index) => {
                const isSelected = index === activeIndex;
                return (
                  <li key={result.article.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => {
                        onSelectResult(result.article.path, result.matchedSectionId);
                        onClose();
                      }}
                      className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <FileText
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className={`text-sm font-medium ${
                              isSelected ? 'text-blue-900' : 'text-slate-900'
                            }`}
                          >
                            {result.article.title}
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {result.article.id}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {result.categoryTitle}
                          {result.matchedSectionHeading
                            ? ` / ${result.matchedSectionHeading}`
                            : ''}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                          {result.snippet}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
          <span>
            {query.trim()
              ? `${results.length} matching ${results.length === 1 ? 'document' : 'documents'}`
              : 'Press Enter to open result · Arrow keys to navigate'}
          </span>
          <span className="font-mono">wiki.msitech.example</span>
        </div>
      </div>
    </div>
  );
}
