import React, { useMemo, useState } from 'react';
import { Copy, FileSearch, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RiskSeverity } from '../types/scope';

type SeverityFilter = 'All' | RiskSeverity;

export const VagueTermsPage: React.FC = () => {
  const { activeProject, setActiveCitation, pushToast } = useWorkspace();
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('All');

  const items = useMemo(() => {
    if (!activeProject) return [];
    const q = search.trim().toLowerCase();
    return activeProject.analysis.vagueTerms.filter((v) => {
      const matchesSev = severityFilter === 'All' || v.severity === severityFilter;
      const matchesSearch =
        !q ||
        v.term.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.whyAmbiguous.toLowerCase().includes(q);
      return matchesSev && matchesSearch;
    });
  }, [activeProject, search, severityFilter]);

  if (!activeProject) return null;

  const copyAlternative = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast({ title: 'Measurable criterion copied', tone: 'success' });
    } catch {
      pushToast({ title: 'Clipboard unavailable in browser context', tone: 'warning' });
    }
  };

  const severityColor = (sev: RiskSeverity) => {
    switch (sev) {
      case RiskSeverity.CRITICAL:
        return 'text-rose-700';
      case RiskSeverity.HIGH:
        return 'text-amber-700';
      case RiskSeverity.MEDIUM:
        return 'text-blue-700';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-violet-700">
          Ambiguity Audit ·{' '}
          <span className="font-mono tabular-nums">
            {activeProject.analysis.vagueTerms.length} Flagged Phrases
          </span>
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
          Vague Term Detection
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Subjective, unquantified client wording translated into testable engineering and SLA
          acceptance criteria.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter vague terms or categories..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-72"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', RiskSeverity.CRITICAL, RiskSeverity.HIGH, RiskSeverity.MEDIUM] as SeverityFilter[]).map(
            (sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sev}
              </button>
            )
          )}
        </div>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No vague terms match the active filter.
          </div>
        ) : (
          items.map((vt, idx) => (
            <div key={vt.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-violet-700">
                      VAG-0{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{vt.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${severityColor(vt.severity)}`}>
                      {vt.severity} Ambiguity Risk
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Offset [{vt.startOffset}–{vt.endOffset}]
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base font-bold text-slate-950">“{vt.term}”</h2>
                  <p className="mt-1 text-sm text-slate-600">{vt.whyAmbiguous}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveCitation({
                      code: `VAG-0${idx + 1}`,
                      title: `Vague Term: "${vt.term}"`,
                      quote: vt.term,
                      startOffset: vt.startOffset,
                      endOffset: vt.endOffset,
                      verified: vt.verified,
                      tone: 'vague',
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-violet-300 hover:text-violet-700 whitespace-nowrap"
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  <span>Inspect in Source</span>
                </button>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-semibold text-slate-500">Surrounding Context</p>
                <p className="mt-1 text-sm italic text-slate-700">“…{vt.contextQuote}…”</p>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-800">
                  Suggested Measurable Replacements
                </p>
                <div className="mt-2 space-y-2">
                  {vt.measurableAlternatives.map((alt, altIdx) => (
                    <div
                      key={altIdx}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700"
                    >
                      <span>{alt}</span>
                      <button
                        type="button"
                        onClick={() => copyAlternative(alt)}
                        title="Copy measurable specification"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 whitespace-nowrap"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
