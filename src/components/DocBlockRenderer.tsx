import { useState } from 'react';
import { AlertTriangle, Check, Copy, Info, ShieldAlert } from 'lucide-react';
import { DocBlock } from '../content/types';
import { ArchitectureDiagram } from './ArchitectureDiagrams';

interface DocBlockRendererProps {
  block: DocBlock;
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'text-blue-700 bg-blue-50 border-blue-200',
  POST: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  PUT: 'text-amber-800 bg-amber-50 border-amber-200',
  PATCH: 'text-amber-800 bg-amber-50 border-amber-200',
  DELETE: 'text-red-700 bg-red-50 border-red-200',
};

function CodeSnippetBlock({
  language,
  filename,
  code,
}: {
  language: string;
  filename?: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    navigator.clipboard?.writeText(code).catch(() => undefined);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-300">
        <div className="flex items-center gap-2 truncate font-mono">
          <span className="text-slate-100">{filename ?? language}</span>
          {filename && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">{language}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${filename ?? language} code snippet`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-6 text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function DocBlockRenderer({ block }: DocBlockRendererProps) {
  switch (block.type) {
    case 'paragraph':
      return <p className="my-4 text-[15px] leading-7 text-slate-700">{block.text}</p>;

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          className={`my-4 space-y-2.5 pl-5 text-[15px] leading-7 text-slate-700 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {item.lead && (
                <strong className="font-semibold text-slate-900">{item.lead} </strong>
              )}
              <span>{item.text}</span>
            </li>
          ))}
        </ListTag>
      );
    }

    case 'table':
      return (
        <div className="my-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {block.caption && (
            <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs font-medium text-slate-600">
              {block.caption}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  {block.headers.map((header, index) => {
                    const isNumeric = block.numericColumns?.includes(index);
                    return (
                      <th
                        key={header}
                        scope="col"
                        className={`px-4 py-2.5 whitespace-nowrap ${
                          isNumeric ? 'text-right' : 'text-left'
                        }`}
                      >
                        {header}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-slate-700">
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="transition-colors hover:bg-slate-50/70">
                    {row.map((cell, cellIndex) => {
                      const isNumeric = block.numericColumns?.includes(cellIndex);
                      const isFirstCol = cellIndex === 0;
                      return (
                        <td
                          key={cellIndex}
                          className={`px-4 py-2.5 align-top leading-6 ${
                            isNumeric ? 'text-right font-mono tabular-nums text-slate-800' : ''
                          } ${isFirstCol ? 'font-medium text-slate-900' : ''}`}
                        >
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'code':
      return (
        <CodeSnippetBlock
          language={block.language}
          filename={block.filename}
          code={block.code}
        />
      );

    case 'callout': {
      const styles =
        block.variant === 'warning'
          ? {
              box: 'border-amber-200 bg-amber-50/60',
              title: 'text-amber-950',
              body: 'text-amber-900/90',
              icon: <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />,
            }
          : block.variant === 'security'
            ? {
                box: 'border-slate-300 bg-slate-50',
                title: 'text-slate-950',
                body: 'text-slate-700',
                icon: <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />,
              }
            : {
                box: 'border-blue-200/80 bg-blue-50/45',
                title: 'text-slate-950',
                body: 'text-slate-700',
                icon: <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />,
              };

      return (
        <div className={`my-5 flex gap-3 rounded-lg border p-4 ${styles.box}`}>
          {styles.icon}
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${styles.title}`}>{block.title}</p>
            <p className={`mt-1 text-sm leading-6 ${styles.body}`}>{block.body}</p>
          </div>
        </div>
      );
    }

    case 'endpoint':
      return (
        <div className="my-5 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-wide ${
                METHOD_COLORS[block.method] ?? 'text-slate-800 bg-slate-100 border-slate-200'
              }`}
            >
              {block.method}
            </span>
            <code className="text-sm font-semibold text-slate-900 break-all">{block.path}</code>
            <span className="ml-auto font-mono text-xs text-slate-500">
              Scope: {block.authScope}
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-6 text-slate-700">{block.summary}</p>
        </div>
      );

    case 'diagram':
      return <ArchitectureDiagram diagramId={block.diagramId} caption={block.caption} />;
  }
}
