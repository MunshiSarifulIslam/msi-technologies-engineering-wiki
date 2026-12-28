import { KaiPanel } from './components/KaiPanel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ArticleView } from './components/ArticleView';
import { CategoryView } from './components/CategoryView';
import { ExportModal } from './components/ExportModal';
import { HomeDashboard } from './components/HomeDashboard';
import { SearchModal } from './components/SearchModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { buildBreadcrumbs, resolveRoute } from './lib/routing';

function getCurrentPathname(): string {
  if (typeof window === 'undefined') {
    return '/';
  }
  return window.location.pathname;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(getCurrentPathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [kaiOpen, setKaiOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const route = useMemo(() => resolveRoute(pathname), [pathname]);
  const breadcrumbs = useMemo(() => buildBreadcrumbs(route), [route]);

  const navigate = useCallback((targetPath: string, sectionId?: string) => {
    const nextUrl = sectionId ? `${targetPath}#${sectionId}` : targetPath;
    if (window.location.pathname !== targetPath || window.location.hash !== (sectionId ? `#${sectionId}` : '')) {
      window.history.pushState(null, '', nextUrl);
    }
    setPathname(targetPath);

    window.requestAnimationFrame(() => {
      if (sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      if (window.location.hash) {
        const hashId = window.location.hash.slice(1);
        window.requestAnimationFrame(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Scroll to initial hash anchor on direct URL load
  useEffect(() => {
    if (window.location.hash) {
      const hashId = window.location.hash.slice(1);
      window.requestAnimationFrame(() => {
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  }, []);

  // Global keyboard shortcut: Cmd/Ctrl+K or '/' opens documentation search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (kaiOpen) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (
        event.key === '/' &&
        !searchOpen &&
        !exportOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, exportOpen, kaiOpen]);

  // Synchronize document title with active wiki page
  useEffect(() => {
    if (route.kind === 'home') {
      document.title = 'MSI Technologies Engineering Wiki';
    } else if (route.kind === 'category') {
      document.title = `${route.category.title} — MSI Technologies Wiki`;
    } else if (route.kind === 'article') {
      document.title = `${route.article.title} (${route.article.id}) — MSI Technologies Wiki`;
    } else {
      document.title = 'Page Not Found — MSI Technologies Wiki';
    }
  }, [route]);

  const activeArticle = route.kind === 'article' ? route.article : null;

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      <Sidebar
        route={route}
        onNavigate={(path) => navigate(path)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onAsk={() => setKaiOpen(true)}
          breadcrumbs={breadcrumbs}
          onNavigate={(path) => navigate(path)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenExport={() => setExportOpen(true)}
        />

        <main className="flex-1">
          {route.kind === 'home' && <HomeDashboard onNavigate={navigate} />}

          {route.kind === 'category' && (
            <CategoryView
              category={route.category}
              articles={route.articles}
              onNavigate={navigate}
            />
          )}

          {route.kind === 'article' && (
            <ArticleView
              category={route.category}
              article={route.article}
              onNavigate={navigate}
              onOpenExport={() => setExportOpen(true)}
            />
          )}

          {route.kind === 'not-found' && (
            <div className="mx-auto max-w-xl px-6 py-20 text-center">
              <p className="font-mono text-xs font-semibold text-blue-700">404 · Not Found</p>
              <h1 className="mt-2 text-2xl font-bold text-slate-950">
                Documentation page not found
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                No page exists at <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">{route.path}</code> in the MSI Technologies Engineering Wiki.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Return to Wiki Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Search Wiki
                </button>
              </div>
            </div>
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200 bg-slate-50/50 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-10">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3">
            <p>
              MSI Technologies Engineering Wiki · Fictional enterprise documentation environment
              structured for KAI knowledge indexing.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="/docs/governance-policies/documentation-lifecycle-policy"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/docs/governance-policies/documentation-lifecycle-policy');
                }}
                className="hover:text-blue-700 hover:underline"
              >
                Documentation Policy
              </a>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="hover:text-blue-700 hover:underline"
              >
                Corpus Manifest JSON
              </button>
            </div>
          </div>
        </footer>
      </div>

      <KaiPanel open={kaiOpen} close={() => setKaiOpen(false)} navigate={navigate} />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={(path, sectionId) => navigate(path, sectionId)}
      />

      <ExportModal
        open={exportOpen}
        article={activeArticle}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
