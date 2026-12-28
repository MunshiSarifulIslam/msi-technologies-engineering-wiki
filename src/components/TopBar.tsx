import { Sparkles, ChevronRight, FileJson2, Menu, Search } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routing';

interface TopBarProps {
  onAsk: () => void;
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  onAsk,
  breadcrumbs,
  onNavigate,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenExport,
}: TopBarProps) {
  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block overflow-hidden">
          <ol className="flex items-center gap-1.5 text-sm text-slate-500">
            {breadcrumbs.map((crumb, index) => (
              <li key={`${crumb.path}-${index}`} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                {crumb.isCurrent ? (
                  <span
                    aria-current="page"
                    className="truncate font-medium text-slate-900 max-w-[180px] sm:max-w-[300px] md:max-w-[420px]"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <a
                    href={crumb.path}
                    onClick={(e) => handleLinkClick(e, crumb.path)}
                    className="truncate transition-colors hover:text-blue-700 hover:underline whitespace-nowrap"
                  >
                    {crumb.label}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search documentation"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50/80 px-3 text-sm text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 sm:w-44 xl:w-64"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="hidden truncate sm:inline">Search documentation…</span>
          <kbd className="ml-auto hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500 sm:inline">
            ⌘K
          </kbd>
        </button>

        <button type="button" onClick={onAsk} aria-haspopup="dialog"
          className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-3 h-9 text-sm font-semibold text-white hover:bg-blue-800">
          <Sparkles size={16} /> Ask KAI
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
        >
          <FileJson2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
          <span className="hidden sm:inline">Structured JSON</span>
          <span className="sm:hidden">JSON</span>
        </button>
      </div>
    </header>
  );
}
