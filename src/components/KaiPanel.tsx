import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, KeyRound, Rocket, FileText, MessageSquarePlus, LoaderCircle, Sparkles, X } from 'lucide-react';
import { DOC_ARTICLES } from '../content';

type Source = { source_id: string; document_id: string; section_id: string; section_heading: string; document_title: string };
type Answer = { answer: string; status: string; sources: Source[] };
type Props = { open: boolean; close: () => void; navigate: (path: string, section?: string) => void };
const KaiAnswer = lazy(() => import('./KaiAnswer').catch(() => ({
  default: ({ text }: { text: string }) => <p className="whitespace-pre-wrap">{text}</p>,
})));
const topics = [KeyRound, Rocket, FileText];
const examples = [
  'Where are authentication tokens stored?',
  'How do I perform a canary rollout?',
  'When is an RFC required?',
];

export function KaiPanel({ open, close, navigate }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const active = useRef<AbortController | null>(null);
  const [draft, setDraft] = useState('');
  type Turn = { question: string; answer?: Answer; error?: string };
  const [turns, setTurns] = useState<Turn[]>([]);
  const latest = useRef<HTMLElement>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      if (window.matchMedia('(pointer: fine)').matches) input.current?.focus();
    } else dialog.current?.close();
  }, [open]);

  useEffect(() => {
    if (waiting) latest.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [waiting]);

  function newChat() {
    active.current?.abort();
    active.current = null;
    setWaiting(false);
    setTurns([]);
    setDraft('');
    input.current?.focus();
  }

  async function ask(text: string, retry = false) {
    if (!text.trim() || active.current) return;
    const request = new AbortController();
    active.current = request;
    const question = text.trim();
    const previous = retry ? turns.slice(0, -1) : turns;
    const history = previous.flatMap(turn =>
      turn.answer && ['verified', 'partial'].includes(turn.answer.status)
        ? [{ question: turn.question, answer: turn.answer.answer.slice(0, 2000) }] : []
    ).slice(-3);
    const update = (turn: Turn) => {
      if (active.current === request) setTurns([...previous, turn]);
    };
    update({ question });
    if (!retry) setDraft('');
    setWaiting(true);
    if (window.matchMedia('(pointer: coarse)').matches) input.current?.blur();
    else input.current?.focus({ preventScroll: true });
    try {
      const response = await fetch('/api/kai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }), signal: request.signal,
      });
      const data = await response.json();
      if (!response.ok) update({ question, error: data.error || 'KAI is unavailable.' });
      else update({ question, answer: data });
    } catch {
      update({ question, error: request.signal.aborted ? 'Request cancelled.' : 'Could not reach KAI. Check the Wiki server.' });
    } finally {
      if (active.current === request) {
        active.current = null;
        setWaiting(false);
      }
    }
  }

  function sourceLink(source: Source, compact = false) {
    const article = DOC_ARTICLES.find(a => a.id === source.document_id);
    const section = article?.sections.find(s => s.id === source.section_id);
    const label = source.document_title + ' · ' + source.section_heading;
    if (!article) return <span>[{source.source_id}] {compact ? '' : label}</span>;
    return <a aria-label={source.source_id + ' · ' + label} title={label} href={article.path + (section ? '#' + section.id : '')}
      className={compact ? 'inline-flex rounded-md border border-blue-100 bg-blue-50 px-1.5 py-0.5 align-middle text-xs font-semibold text-blue-700 hover:underline' :
        'flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:border-blue-300 hover:bg-blue-50'}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        dialog.current?.close();
        close();
        navigate(article.path, section?.id);
      }}>
      <span className="font-mono text-xs text-blue-700">{source.source_id}</span>
      {!compact && <><span className="min-w-0 flex-1 font-medium">{source.section_heading}
        <small className="block text-xs font-normal text-slate-500 mt-1">{source.document_title}</small></span><ArrowUpRight size={16}/></>}
    </a>;
  }

  return <dialog ref={dialog} onCancel={close} aria-labelledby="kai-title"
    onClick={e => { if (e.target === dialog.current) close(); }}
    className="kai-panel fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[540px] bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/30">
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
        <span className="rounded-xl bg-blue-700 p-2 text-white"><Sparkles size={20}/></span>
        <div className="min-w-0 flex-1"><h2 id="kai-title" className="font-semibold">Ask KAI</h2>
          <p className="truncate text-xs text-slate-500">MSI Engineering Wiki</p></div>
        {!!turns.length && <button onClick={newChat} className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-blue-700 hover:bg-blue-50"><MessageSquarePlus size={16}/>New chat</button>}
        <button aria-label="Close KAI" onClick={close} className="grid size-11 place-items-center rounded-lg hover:bg-slate-100"><X size={19}/></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 [overflow-wrap:anywhere]">
        {!turns.length && <div className="pt-[clamp(1rem,8dvh,6rem)]">
          <h3 className="text-[26px] leading-tight font-bold tracking-tight">What are you working on?</h3>
          <p className="mt-3 mb-8 text-[15px] leading-6 text-slate-600">Ask about engineering practices, APIs or architecture. Open a citation to read the original Wiki section.</p>
          <h4 className="mb-3 text-xs font-bold tracking-widest text-slate-500 uppercase">Suggested questions</h4>
          {examples.map((q, i) => {
            const Icon = topics[i];
            return <button key={q} onClick={() => ask(q)}
              className="group mb-3 flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left text-sm font-medium transition-colors hover:border-blue-300 hover:bg-blue-50">
              <span className="rounded-lg bg-blue-50 p-2 text-blue-700"><Icon size={18}/></span>
              {q}<ArrowUpRight size={16} className="ml-auto shrink-0 text-slate-400 group-hover:text-blue-700"/>
            </button>;
          })}
        </div>}
        {turns.map(({ question, answer, error }, index) => {
          const last = index === turns.length - 1;
          return <article key={index} ref={last ? latest : null} className={`scroll-mt-5 border-b border-slate-200 py-6 first:pt-0 last:border-0 ${last && waiting ? "min-h-full" : ""}`}>
          <h3 className="mb-5 ml-auto w-fit max-w-[94%] rounded-2xl rounded-br-sm bg-blue-50 px-4 py-3 text-[15px] font-semibold leading-6 text-blue-950">{question}</h3>
        <div aria-live="polite">
          {last && waiting && <div className="flex items-center gap-2 text-sm text-blue-700"><LoaderCircle className="motion-safe:animate-spin" size={18}/>Checking the Wiki…
            <button className="ml-auto px-2 py-3 underline" onClick={() => active.current?.abort()}>Cancel</button></div>}
          {error && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
          {answer && <>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
              <Sparkles size={16}/> KAI
              {answer.status === 'partial' && <span className="text-xs font-medium text-amber-800">Partial answer</span>}
            </div>
            <Suspense fallback={<p>Preparing answer…</p>}>
              <KaiAnswer text={answer.answer} citation={id => {
                const source = answer.sources.find(s => s.source_id === id);
                return source && sourceLink(source, true);
              }}/>
            </Suspense>
            {!!answer.sources.length && <div className="mt-7 space-y-2">
              <h4 className="text-sm font-semibold">Sources ({answer.sources.length})</h4>
              {answer.sources.map(s => <div key={s.source_id}>{sourceLink(s)}</div>)}
            </div>}
          </>}
          {last && (error || answer?.status === 'verification_unavailable') &&
            <button className="mt-3 rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700" onClick={() => ask(question, true)}>Try again</button>}
        </div>
        </article>;
        })}
      </div>
      <form className="border-t border-slate-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5" onSubmit={e => { e.preventDefault(); ask(draft); }}>
        <div className="flex items-end gap-2 rounded-xl border border-slate-300 p-3 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
          <textarea ref={input} rows={2} aria-label="Ask a Wiki question" placeholder={turns.length ? "Ask a follow-up…" : "Ask a Wiki question…"} maxLength={2000}
            className="min-w-0 flex-1 resize-none text-base leading-6 outline-none" value={draft} onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); } }}/>
          <button aria-label="Send question" disabled={waiting || !draft.trim()} className="grid size-11 place-items-center rounded-xl bg-blue-700 text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-500"><ArrowUp size={18}/></button>
        </div>
        <p className="mt-2 text-xs text-slate-500">{draft.length >= 1800 ? <span role="status">{2000 - draft.length} characters left</span> : 'Chat clears on refresh.'}
          <span className="float-right hidden sm:inline">Shift + Enter for a new line</span></p>
      </form>
    </div>
  </dialog>;
}
