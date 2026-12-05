import React from 'react';
import { CheckCircle2, FileSearch, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

export const SourceQuoteModal: React.FC = () => {
  const { activeCitation, setActiveCitation, activeProject } = useWorkspace();

  if (!activeCitation || !activeProject) return null;

  const rawText = activeProject.originalRequest.rawText;
  const { startOffset, endOffset, verified, quote, code, title, tone } = activeCitation;

  const hasValidSpan =
    verified && startOffset >= 0 && endOffset > startOffset && endOffset <= rawText.length;

  const before = hasValidSpan ? rawText.slice(0, startOffset) : rawText;
  const highlighted = hasValidSpan ? rawText.slice(startOffset, endOffset) : '';
  const after = hasValidSpan ? rawText.slice(endOffset) : '';

  const highlightClass =
    tone === 'confirmed'
      ? 'bg-blue-100 text-blue-950 ring-1 ring-blue-300 dark:bg-blue-500/35 dark:text-blue-50 dark:ring-blue-400/70'
      : tone === 'unclear'
        ? 'bg-amber-100 text-amber-950 ring-1 ring-amber-300 dark:bg-amber-500/35 dark:text-amber-50 dark:ring-amber-400/70'
        : 'bg-violet-100 text-violet-950 ring-1 ring-violet-300 dark:bg-violet-500/35 dark:text-violet-50 dark:ring-violet-400/70';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      onClick={() => setActiveCitation(null)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <FileSearch className="h-3.5 w-3.5 text-blue-600" />
              <span className="font-mono font-medium text-slate-700">{code}</span>
              <span aria-hidden="true">·</span>
              <span>Source Evidence Inspector</span>
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">{title}</h3>
          </div>
          <button
            type="button"
            onClick={() => setActiveCitation(null)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close evidence inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {hasValidSpan
                ? 'Exact substring verified in original client request'
                : 'Quote verification warning'}
            </span>
            {hasValidSpan && (
              <span className="font-mono text-slate-500 tabular-nums">
                Offset [{startOffset}–{endOffset}] · {quote.length} chars
              </span>
            )}
          </div>

          <div className="max-h-[340px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
            {hasValidSpan ? (
              <>
                <span className="text-slate-500">{before}</span>
                <mark className={`rounded px-1 py-0.5 font-medium ${highlightClass}`}>
                  {highlighted}
                </mark>
                <span className="text-slate-500">{after}</span>
              </>
            ) : (
              rawText
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-6 py-3">
          <span className="text-xs text-slate-500">
            Source: {activeProject.originalRequest.sourceChannel} ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.originalRequest.wordCount} words
            </span>
          </span>
          <button
            type="button"
            onClick={() => setActiveCitation(null)}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
