import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Home, X } from 'lucide-react';
import { DOC_CATEGORIES, getArticlesByCategory } from '../content/index';
import { CategorySlug } from '../content/types';
import { ResolvedRoute } from '../lib/routing';
import { CategoryIcon, MsiBrandMark } from './CategoryIcon';

interface SidebarProps {
  route: ResolvedRoute;
  onNavigate: (path: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ route, onNavigate, mobileOpen, onCloseMobile }: SidebarProps) {
  const activeCategorySlug: CategorySlug | null =
    route.kind === 'category' || route.kind === 'article' ? route.category.slug : null;
  const activeArticleId = route.kind === 'article' ? route.article.id : null;

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of DOC_CATEGORIES) {
      initial[cat.slug] =
        activeCategorySlug ? cat.slug === activeCategorySlug : cat.slug === 'authentication-identity';
    }
    return initial;
  });

  useEffect(() => {
    if (activeCategorySlug) {
      setExpandedCategories((prev) => ({
        ...prev,
        [activeCategorySlug]: true,
      }));
    }
  }, [activeCategorySlug]);

  const toggleCategory = (slug: CategorySlug) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-50/90 border-r border-slate-200">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
        >
          <MsiBrandMark className="h-7 w-7 shrink-0" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[15px] font-bold tracking-tight text-slate-900">
              MSI Technologies
            </span>
            <span className="block truncate text-[11px] font-medium text-slate-500">
              Engineering Wiki
            </span>
          </div>
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Main documentation navigation"
        className="flex-1 overflow-y-auto px-2.5 py-4"
      >
        <div className="mb-3">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-current={route.kind === 'home' ? 'page' : undefined}
            className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
              route.kind === 'home'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-950'
            }`}
          >
            <Home
              className={`h-4 w-4 shrink-0 ${
                route.kind === 'home' ? 'text-blue-700' : 'text-slate-500'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">Home</span>
          </a>
        </div>

        <div className="mb-2 px-2.5 pt-2 text-[11px] font-semibold tracking-wide text-slate-500">
          Knowledge Spaces
        </div>

        <ul className="space-y-1">
          {DOC_CATEGORIES.map((category) => {
            const isCategoryPage =
              route.kind === 'category' && route.category.slug === category.slug;
            const isCategoryBranchActive = activeCategorySlug === category.slug;
            const isExpanded = Boolean(expandedCategories[category.slug]);
            const childArticles = getArticlesByCategory(category.slug);

            return (
              <li key={category.slug}>
                <div
                  className={`flex items-center rounded-md transition-colors ${
                    isCategoryPage
                      ? 'bg-blue-50 text-blue-700'
                      : isCategoryBranchActive
                        ? 'text-slate-950 hover:bg-slate-200/60'
                        : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-950'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.slug)}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${category.title}`}
                    className="flex h-8 w-6 shrink-0 items-center justify-center rounded-l-md text-slate-400 hover:text-slate-700"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <a
                    href={category.path}
                    onClick={(e) => {
                      setExpandedCategories((prev) => ({ ...prev, [category.slug]: true }));
                      handleLinkClick(e, category.path);
                    }}
                    aria-current={isCategoryPage ? 'page' : undefined}
                    className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-[13px] font-medium"
                  >
                    <CategoryIcon
                      name={category.icon}
                      className={`h-4 w-4 shrink-0 ${
                        isCategoryPage || isCategoryBranchActive
                          ? 'text-blue-700'
                          : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{category.title}</span>
                  </a>
                </div>

                {isExpanded && (
                  <ul className="mt-1 space-y-0.5 pl-6">
                    {childArticles.map((article) => {
                      const isActive = activeArticleId === article.id;
                      return (
                        <li key={article.id}>
                          <a
                            href={article.path}
                            onClick={(e) => handleLinkClick(e, article.path)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`block rounded-md px-2.5 py-1.5 text-[12.5px] leading-snug transition-colors ${
                              isActive
                                ? 'bg-blue-50 font-medium text-blue-700'
                                : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-950'
                            }`}
                          >
                            <span className="line-clamp-2">{article.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
        <p className="font-medium text-slate-700">MSI Technologies Internal</p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Fictional reference portal for KAI
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[288px] lg:shrink-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Documentation navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col bg-slate-50 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
