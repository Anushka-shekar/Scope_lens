import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  HelpCircle,
  Loader2,
  MessageSquareMore,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AppView, ProjectStatus } from '../types/scope';

type HighlightLayer = 'confirmed' | 'unclear' | 'vague';

interface SpanSegment {
  start: number;
  end: number;
  label: string;
  code: string;
  detail: string;
  layer: HighlightLayer;
}

export const RequestAnalysisPage: React.FC = () => {
  const {
    activeProject,
    navigate,
    updateActiveProject,
    reanalyzeActiveProject,
    isBusy,
  } = useWorkspace();

  const [activeLayer, setActiveLayer] = useState<HighlightLayer>('confirmed');
  const [selectedSpanCode, setSelectedSpanCode] = useState<string | null>(null);

  const spans = useMemo<SpanSegment[]>(() => {
    if (!activeProject) return [];
    const list: SpanSegment[] = [];

    if (activeLayer === 'confirmed') {
      activeProject.analysis.confirmedRequirements.forEach((req) => {
        if (req.evidence.verified && req.evidence.startOffset >= 0) {
          list.push({
            start: req.evidence.startOffset,
            end: req.evidence.endOffset,
            label: req.title,
            code: req.code,
            detail: req.description,
            layer: 'confirmed',
          });
        }
      });
    } else if (activeLayer === 'unclear') {
      activeProject.analysis.unclearRequirements.forEach((req) => {
        if (req.evidence.verified && req.evidence.startOffset >= 0) {
          list.push({
            start: req.evidence.startOffset,
            end: req.evidence.endOffset,
            label: req.title,
            code: req.code,
            detail: req.ambiguityReason,
            layer: 'unclear',
          });
        }
      });
    } else {
      activeProject.analysis.vagueTerms.forEach((vt, idx) => {
        if (vt.verified && vt.startOffset >= 0) {
          list.push({
            start: vt.startOffset,
            end: vt.endOffset,
            label: `Vague Term: "${vt.term}"`,
            code: `VAG-0${idx + 1}`,
            detail: vt.whyAmbiguous,
            layer: 'vague',
          });
        }
      });
    }

    // Sort and eliminate overlaps cleanly
    list.sort((a, b) => a.start - b.start);
    const nonOverlapping: SpanSegment[] = [];
    let cursor = 0;
    for (const seg of list) {
      if (seg.start >= cursor) {
        nonOverlapping.push(seg);
        cursor = seg.end;
      }
    }
    return nonOverlapping;
  }, [activeProject, activeLayer]);

  if (!activeProject) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-slate-900">No active project selected</p>
        <button
          type="button"
          onClick={() => navigate('new-project')}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Create Project
        </button>
      </div>
    );
  }

  const rawText = activeProject.originalRequest.rawText;
  const activeSpan =
    spans.find((s) => s.code === selectedSpanCode) || spans[0] || null;

  const renderHighlightedSource = () => {
    if (spans.length === 0) {
      return <span className="text-slate-700">{rawText}</span>;
    }

    const nodes: React.ReactNode[] = [];
    let pointer = 0;

    spans.forEach((seg) => {
      if (seg.start > pointer) {
        nodes.push(
          <span key={`txt-${pointer}`} className="text-slate-600 dark:text-slate-300">
            {rawText.slice(pointer, seg.start)}
          </span>
        );
      }

      const isSelected = activeSpan?.code === seg.code;
      const toneClasses =
        seg.layer === 'confirmed'
          ? isSelected
            ? 'bg-blue-200 text-blue-950 ring-2 ring-blue-500 dark:bg-blue-500/40 dark:text-white dark:ring-blue-400'
            : 'bg-blue-100/80 text-blue-950 hover:bg-blue-200/80 dark:bg-blue-500/25 dark:text-blue-100 dark:hover:bg-blue-500/35'
          : seg.layer === 'unclear'
            ? isSelected
              ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-500 dark:bg-amber-500/40 dark:text-white dark:ring-amber-400'
              : 'bg-amber-100/80 text-amber-950 hover:bg-amber-200/80 dark:bg-amber-500/25 dark:text-amber-100 dark:hover:bg-amber-500/35'
            : isSelected
              ? 'bg-violet-200 text-violet-950 ring-2 ring-violet-500 dark:bg-violet-500/40 dark:text-white dark:ring-violet-400'
              : 'bg-violet-100/85 text-violet-950 hover:bg-violet-200/80 dark:bg-violet-500/25 dark:text-violet-100 dark:hover:bg-violet-500/35';

      nodes.push(
        <mark
          key={`seg-${seg.code}-${seg.start}`}
          role="button"
          tabIndex={0}
          onClick={() => setSelectedSpanCode(seg.code)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSelectedSpanCode(seg.code);
            }
          }}
          className={`cursor-pointer rounded px-1 py-0.5 font-medium transition-colors ${toneClasses}`}
        >
          {rawText.slice(seg.start, seg.end)}
        </mark>
      );

      pointer = seg.end;
    });

    if (pointer < rawText.length) {
      nodes.push(
        <span key={`txt-end`} className="text-slate-600">
          {rawText.slice(pointer)}
        </span>
      );
    }

    return nodes;
  };

  const quickJumpCards: Array<{
    view: AppView;
    label: string;
    count: number;
    description: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      view: 'confirmed-requirements',
      label: 'Confirmed Requirements',
      count: activeProject.analysis.confirmedRequirements.length,
      description: 'Explicit client statements with verified quotes',
      accent: 'text-blue-700',
      icon: CheckCircle2,
    },
    {
      view: 'unclear-requirements',
      label: 'Unclear Requirements',
      count: activeProject.analysis.unclearRequirements.length,
      description: 'Mentioned items missing acceptance criteria',
      accent: 'text-amber-700',
      icon: HelpCircle,
    },
    {
      view: 'missing-requirements',
      label: 'Missing Requirements',
      count: activeProject.analysis.missingRequirements.length,
      description: 'Omitted decisions with zero fabricated quotes',
      accent: 'text-violet-700',
      icon: AlertTriangle,
    },
    {
      view: 'vague-terms',
      label: 'Vague Terms Detected',
      count: activeProject.analysis.vagueTerms.length,
      description: 'Subjective language replaced with measurable SLAs',
      accent: 'text-violet-700',
      icon: Sparkles,
    },
    {
      view: 'risk-analysis',
      label: 'Scope Risks',
      count: activeProject.analysis.risks.length,
      description: 'Integration, timeline, and compliance hazards',
      accent: 'text-rose-700',
      icon: ShieldAlert,
    },
    {
      view: 'clarification-questions',
      label: 'Clarification Questions',
      count: activeProject.analysis.clarificationQuestions.length,
      description: 'Prioritized client discovery questionnaire',
      accent: 'text-slate-900',
      icon: MessageSquareMore,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{activeProject.clientOrganization}</span>
            <span aria-hidden="true">·</span>
            <span>{activeProject.domain}</span>
            <span aria-hidden="true">·</span>
            <span>Timeline: {activeProject.targetTimeline}</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950">
            {activeProject.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Project Status"
            value={activeProject.status}
            onChange={(e) =>
              updateActiveProject((p) => ({
                ...p,
                status: e.target.value as ProjectStatus,
              }))
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {Object.values(ProjectStatus).map((status) => (
              <option key={status} value={status}>
                Status: {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={reanalyzeActiveProject}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
          >
            {isBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>Re-verify Analysis</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('project-brief')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <span>Open Project Brief</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: Verbatim Request Evidence Viewer + Citation Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Original Client Request (Verbatim Evidence)
              </h2>
              <p className="text-xs text-slate-500">
                {activeProject.originalRequest.sourceChannel} ·{' '}
                <span className="font-mono tabular-nums">
                  {activeProject.originalRequest.wordCount} words
                </span>{' '}
                · Click any highlighted span to inspect offset
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'confirmed', label: 'Confirmed' },
                  { id: 'unclear', label: 'Unclear' },
                  { id: 'vague', label: 'Vague Terms' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveLayer(tab.id);
                    setSelectedSpanCode(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeLayer === tab.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-5 text-sm leading-7 whitespace-pre-wrap">
            {renderHighlightedSource()}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Evidence Verification Rate:{' '}
              <span className="font-mono tabular-nums">
                {activeProject.analysis.evidenceVerificationRate}%
              </span>
            </span>
            <span className="font-mono tabular-nums">
              {spans.length} verified spans in layer
            </span>
          </div>
        </div>

        {/* Selected Span Evidence Inspector */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileSearch className="h-4 w-4 text-blue-600" />
              <span>Selected Citation Details</span>
            </div>

            {activeSpan ? (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-800">
                      {activeSpan.code}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      Chars [{activeSpan.start}–{activeSpan.end}]
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-950">
                    {activeSpan.label}
                  </h3>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Exact Source Quotation</p>
                  <p className="mt-1.5 text-sm italic leading-relaxed text-slate-800">
                    “{rawText.slice(activeSpan.start, activeSpan.end)}”
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700">Analysis Assessment</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {activeSpan.detail}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                No highlighted citations exist in this layer. Switch layers above to inspect other
                evidence spans.
              </p>
            )}
          </div>

          {spans.length > 1 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Jump between verified spans in this layer:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {spans.map((seg) => (
                  <button
                    key={seg.code}
                    type="button"
                    onClick={() => setSelectedSpanCode(seg.code)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                      activeSpan?.code === seg.code
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {seg.code}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6 Structured Dimension Jump Cards */}
      <div>
        <h2 className="text-base font-semibold text-slate-950">Analysis Breakdown Modules</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickJumpCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.view}
                type="button"
                onClick={() => navigate(card.view)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-slate-50/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <Icon className={`h-5 w-5 ${card.accent}`} />
                  <span className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                    {card.count}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-950 group-hover:text-blue-700">
                    {card.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{card.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
