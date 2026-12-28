import { Children, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Props = { text: string; citation: (id: string) => ReactNode };

export default function KaiAnswer({ text, citation }: Props) {
  // Only turn citations in prose into links. Code samples stay literal.
  function prose(children: ReactNode) {
    return Children.map(children, child => {
      if (typeof child !== 'string') return child;
      return child.split(/(\[S\d+(?:\s*,\s*S\d+)*\])/g).map((part, i) => {
        if (i % 2 === 0) return part;
        const ids = part.slice(1, -1).split(/\s*,\s*/);
        return <span key={i} className="inline-flex flex-wrap gap-1">
          {ids.map((id, index) => <span key={index}>{citation(id) ?? '[' + id + ']'}</span>)}
        </span>;
      });
    });
  }
  return <div className="kai-prose">
    <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
      a: ({ children }) => <>{prose(children)}</>,
      img: () => null,
      p: ({ children }) => <p>{prose(children)}</p>,
      strong: ({ children }) => <strong>{prose(children)}</strong>,
      em: ({ children }) => <em>{prose(children)}</em>,
      li: ({ children }) => <li>{prose(children)}</li>,
      h1: ({ children }) => <h4>{prose(children)}</h4>,
      h2: ({ children }) => <h4>{prose(children)}</h4>,
      h3: ({ children }) => <h4>{prose(children)}</h4>,
      th: ({ children }) => <th>{prose(children)}</th>,
      td: ({ children }) => <td>{prose(children)}</td>,
      table: ({ children }) => <div className="overflow-x-auto" tabIndex={0}><table>{children}</table></div>,
    }}>{text}</Markdown>
  </div>;
}
