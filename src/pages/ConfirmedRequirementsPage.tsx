import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileSearch, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { PriorityLevel } from '../types/scope';

type PriorityFilter = 'All' | PriorityLevel;

export const ConfirmedRequirementsPage: React.FC = () => {
  const { activeProject, setActiveCitation, updateActiveProject, pushToast } = useWorkspace();
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const items = useMemo(() => {
    if (!activeProject) return [];
    const q = search.trim().toLowerCase();
    return activeProject.analysis.confirmedRequirements.filter((item) => {
      const matchesPriority = priorityFilter === 'All' || item.priority === priorityFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.evidence.quote.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesPriority && matchesSearch;
    });
  }, [activeProject, search, priorityFilter]);

  if (!activeProject) return null;

  const saveArchitectNote = async (reqId: string) => {
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        confirmedRequirements: proj.analysis.confirmedRequirements.map((r) =>
          r.id === reqId ? { ...r, architectNote: noteDraft.trim() } : r
        ),
      },
    }));
    setEditingNoteId(null);
    pushToast({ title: 'Architect note saved', tone: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Explicit Factual Scope ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.confirmedRequirements.length} Confirmed Items
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Confirmed Requirements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Concrete, unambiguous client statements deterministically checked against the verbatim
            original request. Vague modifiers are isolated separately in Unclear Requirements.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requirement or quote..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-72"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', PriorityLevel.CRITICAL, PriorityLevel.HIGH, PriorityLevel.MEDIUM] as PriorityFilter[]).map(
            (lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setPriorityFilter(lvl)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  priorityFilter === lvl
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            )
          )}
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No confirmed requirements match the current filter.
          </div>
        ) : (
          items.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-700">{req.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{req.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{req.priority} Priority</span>
                    <span aria-hidden="true">·</span>
                    {req.evidence.verified ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified Quote
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Paraphrased / Unverified
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-base font-bold text-slate-950">{req.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{req.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveCitation({
                      code: req.code,
                      title: req.title,
                      quote: req.evidence.quote,
                      startOffset: req.evidence.startOffset,
                      endOffset: req.evidence.endOffset,
                      verified: req.evidence.verified,
                      tone: 'confirmed',
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  <span>Inspect in Source</span>
                </button>
              </div>

              {/* Verbatim Evidence Quotation */}
              <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">Client Evidence Quotation</span>
                  <span className="font-mono tabular-nums">
                    {req.evidence.verified
                      ? `Offset [${req.evidence.startOffset}–${req.evidence.endOffset}]`
                      : 'Exact substring not matched in source'}
                  </span>
                </div>
                <p className="mt-1 text-sm italic text-slate-700">“{req.evidence.quote}”</p>
              </div>

              {/* Optional Architect Implementation Note */}
              <div className="mt-3.5 border-t border-slate-100 pt-3">
                {editingNoteId === req.id ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add internal engineering or estimation note (never alters client quote)..."
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveArchitectNote(req.id)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Save Note
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-500">
                      {req.architectNote ? (
                        <>
                          <strong className="font-medium text-slate-700">Architect Note:</strong>{' '}
                          {req.architectNote}
                        </>
                      ) : (
                        'No architect note recorded.'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(req.id);
                        setNoteDraft(req.architectNote || '');
                      }}
                      className="shrink-0 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                    >
                      {req.architectNote ? 'Edit Note' : 'Add Note'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
