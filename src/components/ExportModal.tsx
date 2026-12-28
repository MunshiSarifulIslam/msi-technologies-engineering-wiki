import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { DocArticle } from '../content/types';
import {
  articleToMarkdown,
  extractArticleDocument,
  extractCorpusManifest,
} from '../lib/extractor';

interface ExportModalProps {
  open: boolean;
  article: DocArticle | null;
  onClose: () => void;
}

export function ExportModal({ open, article, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<'json' | 'markdown'>('json');
  const [copied, setCopied] = useState(false);

  const payload = useMemo(() => {
    if (article) {
      if (format === 'markdown') {
        return articleToMarkdown(article);
      }
      return JSON.stringify(extractArticleDocument(article), null, 2);
    }
    return JSON.stringify(extractCorpusManifest(), null, 2);
  }, [article, format]);

  if (!open) {
    return null;
  }

  const filename = article
    ? `${article.id.toLowerCase()}.${format === 'markdown' ? 'md' : 'json'}`
    : 'msi-knowledge-corpus-manifest.json';

  const handleCopy = () => {
    setCopied(true);
    navigator.clipboard?.writeText(payload).catch(() => undefined);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([payload], {
      type: format === 'markdown' && article ? 'text/markdown;charset=utf-8' : 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Structured documentation export"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">
              {article
                ? `Structured Extract: ${article.id}`
                : 'Knowledge Corpus Manifest'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Programmatic schema with stable page identifiers and canonical URLs for downstream indexing by KAI.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          {article ? (
            <div className="flex items-center gap-1 rounded-md bg-slate-200/70 p-0.5">
              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  format === 'json'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                JSON Document
              </button>
              <button
                type="button"
                onClick={() => setFormat('markdown')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  format === 'markdown'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Markdown + Frontmatter
              </button>
            </div>
          ) : (
            <span className="font-mono text-xs text-slate-600">{filename}</span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download {format === 'markdown' && article ? '.md' : '.json'}</span>
            </button>
          </div>
        </div>

        <pre className="flex-1 overflow-auto bg-slate-950 p-5 text-xs leading-6 text-slate-100">
          <code>{payload}</code>
        </pre>
      </div>
    </div>
  );
}
