import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  FileSearch,
  HelpCircle,
  MessageSquareMore,
  Palette,
  Scale,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ExpectationGapImpact } from '../types/scope';

type ResolutionFilter = 'All' | 'Open' | 'Clarified';
type ImpactFilter = 'All' | ExpectationGapImpact;

export const UnclearRequirementsPage: React.FC = () => {
  const { activeProject, setActiveCitation, updateActiveProject, navigate, pushToast } =
    useWorkspace();

  const [filter, setFilter] = useState<ResolutionFilter>('All');
  const [impactFilter, setImpactFilter] = useState<ImpactFilter>('All');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState('');

  const items = useMemo(() => {
    if (!activeProject) return [];
    return activeProject.analysis.unclearRequirements.filter((item) => {
      const matchesRes =
        filter === 'All' || (filter === 'Open' ? !item.resolved : item.resolved);
      const matchesImpact =
        impactFilter === 'All' || item.impactCategory === impactFilter;
      return matchesRes && matchesImpact;
    });
  }, [activeProject, filter, impactFilter]);

  if (!activeProject) return null;

  const saveResolution = async (reqId: string) => {
    if (!resolutionText.trim()) return;
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        unclearRequirements: proj.analysis.unclearRequirements.map((u) =>
          u.id === reqId
            ? { ...u, resolved: true, clientResolutionNote: resolutionText.trim() }
            : u
        ),
      },
    }));
    setResolvingId(null);
    setResolutionText('');
    pushToast({
      title: 'Client clarification recorded',
      description: 'Original ambiguity and Expectation Gap record preserved.',
      tone: 'success',
    });
  };

  const reopenItem = async (reqId: string) => {
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        unclearRequirements: proj.analysis.unclearRequirements.map((u) =>
          u.id === reqId ? { ...u, resolved: false } : u
        ),
      },
    }));
  };

  const impactMeta = (impact: ExpectationGapImpact) => {
    switch (impact) {
      case 'Timeline':
        return { icon: Clock, color: 'text-amber-700' };
      case 'Budget':
        return { icon: DollarSign, color: 'text-rose-700' };
      case 'Design':
        return { icon: Palette, color: 'text-violet-700' };
      default:
        return { icon: Cpu, color: 'text-blue-700' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-amber-700">
            Isolated Vague Phrases &amp; Expectation Gaps ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.unclearRequirements.filter((u) => !u.resolved).length} Open
            </span>{' '}
            ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.unclearRequirements.filter((u) => u.resolved).length}{' '}
              Clarified
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Unclear Requirements &amp; Expectation Gaps
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Subjective or open-ended modifiers isolated from confirmed scope, paired with a
            side-by-side comparison of Client Assumption vs. Builder Reality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', 'Open', 'Clarified'] as ResolutionFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', 'Timeline', 'Budget', 'Design', 'Functionality'] as ImpactFilter[]).map(
              (imp) => (
                <button
                  key={imp}
                  type="button"
                  onClick={() => setImpactFilter(imp)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    impactFilter === imp
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {imp}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No unclear requirements match the active filter.
          </div>
        ) : (
          items.map((req) => {
            const impactInfo = impactMeta(req.impactCategory);
            const ImpactIcon = impactInfo.icon;

            return (
              <div key={req.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-amber-700">{req.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{req.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`inline-flex items-center gap-1 font-semibold ${impactInfo.color}`}>
                        <ImpactIcon className="h-3.5 w-3.5" />
                        Impact: {req.impactCategory}
                      </span>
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
                      <span aria-hidden="true">·</span>
                      {req.resolved ? (
                        <span className="font-semibold text-emerald-700">Clarified</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <HelpCircle className="h-3.5 w-3.5" />
                          Awaiting Client
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-base font-bold text-slate-950">{req.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{req.ambiguityReason}</p>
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
                        tone: 'unclear',
                      })
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:text-amber-800 whitespace-nowrap"
                  >
                    <FileSearch className="h-3.5 w-3.5" />
                    <span>Inspect in Source</span>
                  </button>
                </div>

                {/* Isolated Source Quotation */}
                <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Isolated Vague Phrase</span>
                    <span className="font-mono tabular-nums">
                      {req.evidence.verified
                        ? `Offset [${req.evidence.startOffset}–${req.evidence.endOffset}]`
                        : 'Exact substring not found'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm italic text-slate-800">“{req.evidence.quote}”</p>
                </div>

                {/* Expectation Gap (Assumption Trap) Comparison */}
                <div className="mt-4 rounded-lg border border-slate-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                      <Scale className="h-3.5 w-3.5 text-violet-600" />
                      Expectation Gap Analysis
                    </span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${impactInfo.color}`}>
                      <ImpactIcon className="h-3.5 w-3.5" />
                      {req.impactCategory} Impact
                    </span>
                  </div>

                  <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                    <div className="p-4">
                      <p className="text-[11px] font-semibold text-amber-800">Client Assumption</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {req.clientAssumption}
                      </p>
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold text-blue-800">Builder Reality</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {req.builderReality}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Client Resolution Footer */}
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  {resolvingId === req.id ? (
                    <div className="space-y-2.5">
                      <textarea
                        rows={2}
                        value={resolutionText}
                        onChange={(e) => setResolutionText(e.target.value)}
                        placeholder="Record the client's confirmed decision and date..."
                        className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveResolution(req.id)}
                          className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Save Client Resolution
                        </button>
                        <button
                          type="button"
                          onClick={() => setResolvingId(null)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      {req.resolved && req.clientResolutionNote ? (
                        <p className="text-emerald-800">
                          <strong className="font-semibold">Recorded Resolution:</strong>{' '}
                          {req.clientResolutionNote}
                        </p>
                      ) : (
                        <p className="text-slate-500">
                          Blocked from active deliverables until clarified by the client.
                        </p>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => navigate('clarification-questions')}
                          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-950 whitespace-nowrap"
                        >
                          <MessageSquareMore className="h-3.5 w-3.5" />
                          <span>Compose Question</span>
                        </button>
                        {req.resolved ? (
                          <button
                            type="button"
                            onClick={() => reopenItem(req.id)}
                            className="font-medium text-amber-700 hover:text-amber-800 whitespace-nowrap"
                          >
                            Reopen
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setResolvingId(req.id);
                              setResolutionText(req.clientResolutionNote || '');
                            }}
                            className="font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                          >
                            Record Client Answer
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
