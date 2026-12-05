import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileDiff,
  FileDown,
  History,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ProjectBrief } from '../types/scope';
import { exportBriefAsMarkdown } from '../utils/evidenceVerifier';

export const ProjectBriefEditorPage: React.FC = () => {
  const { activeProject, saveBriefRevision, navigate, pushToast, isBusy } = useWorkspace();

  const [draft, setDraft] = useState<ProjectBrief | null>(null);
  const [changeSummary, setChangeSummary] = useState('');
  const [newCriterion, setNewCriterion] = useState('');
  const [showBaseline, setShowBaseline] = useState(false);
  const [showVersionDrawer, setShowVersionDrawer] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (activeProject) {
      const cloned: ProjectBrief = JSON.parse(JSON.stringify(activeProject.workingBrief));
      if (!cloned.definitionOfDone) {
        cloned.definitionOfDone = {
          status: 'MISSING',
          summary:
            'No concrete acceptance criteria were stated in the client request. Must be defined before kickoff.',
          confirmedCriteria: [],
          missingCriteriaGaps: [
            'Supported browser/device matrix',
            'Measurable performance or latency benchmark',
            'UAT sign-off owner and acceptance defect criteria',
          ],
        };
      }
      setDraft(cloned);
      setDirty(false);
    }
  }, [activeProject]);

  if (!activeProject || !draft) return null;

  const dod = draft.definitionOfDone;

  const updateSectionContent = (sectionId: string, content: string) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, content } : s)),
          }
        : prev
    );
    setDirty(true);
  };

  const updateSectionHeading = (sectionId: string, heading: string) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, heading } : s)),
          }
        : prev
    );
    setDirty(true);
  };

  const addSection = () => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            sections: [
              ...prev.sections,
              {
                id: `sec-${Date.now()}`,
                heading: 'Additional Scope Notes',
                content: '',
              },
            ],
          }
        : prev
    );
    setDirty(true);
  };

  const addConfirmedCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCriterion.trim()) return;
    setDraft((prev) => {
      if (!prev) return prev;
      const nextCriteria = [...prev.definitionOfDone.confirmedCriteria, newCriterion.trim()];
      return {
        ...prev,
        definitionOfDone: {
          ...prev.definitionOfDone,
          status: 'DEFINED',
          confirmedCriteria: nextCriteria,
        },
      };
    });
    setNewCriterion('');
    setDirty(true);
  };

  const removeConfirmedCriterion = (index: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const nextCriteria = prev.definitionOfDone.confirmedCriteria.filter((_, i) => i !== index);
      return {
        ...prev,
        definitionOfDone: {
          ...prev.definitionOfDone,
          status: nextCriteria.length > 0 ? 'DEFINED' : 'MISSING',
          confirmedCriteria: nextCriteria,
        },
      };
    });
    setDirty(true);
  };

  const handleSaveVersion = async () => {
    if (!draft) return;
    await saveBriefRevision(draft, changeSummary || 'Updated project brief');
    setChangeSummary('');
    setDirty(false);
  };

  const restoreOriginalAiBaseline = () => {
    setDraft(JSON.parse(JSON.stringify(activeProject.originalAiBrief)));
    setDirty(true);
    pushToast({
      title: 'Loaded original AI baseline into editor',
      description: 'Save a new version to commit these edits.',
      tone: 'info',
    });
  };

  const copyBriefMarkdown = async () => {
    const markdown = exportBriefAsMarkdown(activeProject, draft);
    try {
      await navigator.clipboard.writeText(markdown);
      pushToast({
        title: 'Copied as Markdown',
        description: 'Includes Executive Scope, Definition of Done, and Guarded Deliverables.',
        tone: 'success',
      });
    } catch {
      pushToast({ title: 'Clipboard unavailable in browser context', tone: 'warning' });
    }
  };

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="no-print flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Working Brief</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {activeProject.briefVersions.length} Saved Version
              {activeProject.briefVersions.length === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                dod.status === 'DEFINED'
                  ? 'font-semibold text-emerald-700'
                  : 'font-semibold text-amber-700'
              }
            >
              Definition of Done: {dod.status === 'DEFINED' ? 'Defined' : 'Missing'}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Project Brief Editor
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBaseline((prev) => !prev)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              showBaseline
                ? 'border-violet-300 bg-violet-50 text-violet-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {showBaseline ? 'Hide AI Baseline' : 'Compare AI Baseline'}
          </button>

          <button
            type="button"
            onClick={() => setShowVersionDrawer((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <History className="h-3.5 w-3.5" />
            <span>Versions ({activeProject.briefVersions.length})</span>
          </button>

          <button
            type="button"
            onClick={copyBriefMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy as Markdown</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Save Version Toolbar */}
      <div className="no-print flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <input
            type="text"
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="Version change summary (e.g. Added confirmed Definition of Done criteria)..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={restoreOriginalAiBaseline}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to AI Baseline</span>
          </button>
          <button
            type="button"
            onClick={handleSaveVersion}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{dirty ? 'Save New Version *' : 'Save Version'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Editor Workspace (Hidden in Print, replaced by crisp print document below) */}
      <div className={`no-print grid gap-6 ${showBaseline ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
        <div className={showBaseline ? 'space-y-5 lg:col-span-7' : 'space-y-5'}>
          {/* Brief Title Block */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <label className="block text-[11px] font-semibold text-slate-500">Document Title</label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => {
                setDraft({ ...draft, title: e.target.value });
                setDirty(true);
              }}
              className="mt-1 w-full font-display text-xl font-bold text-slate-950 focus:outline-none"
            />
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => {
                setDraft({ ...draft, subtitle: e.target.value });
                setDirty(true);
              }}
              className="mt-1 w-full text-xs text-slate-500 focus:outline-none"
            />
          </div>

          {/* Explicit Definition of Done / Acceptance Criteria Block */}
          <div
            className={`rounded-xl border p-6 ${
              dod.status === 'MISSING'
                ? 'border-amber-300 bg-amber-50/40'
                : 'border-emerald-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  {dod.status === 'MISSING' ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
                      <AlertTriangle className="h-4 w-4" />
                      Missing — Must be defined before kickoff
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Acceptance Criteria Recorded
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-slate-950">
                  Definition of Done / Acceptance Criteria
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {dod.confirmedCriteria.length} confirmed · {dod.missingCriteriaGaps.length} gaps
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-slate-700">{dod.summary}</p>

            {/* Confirmed Acceptance Criteria */}
            {dod.confirmedCriteria.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  Confirmed Acceptance Criteria
                </p>
                {dod.confirmedCriteria.map((criterion, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200/80 bg-white px-3.5 py-2 text-xs text-slate-800"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{criterion}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeConfirmedCriterion(idx)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remove criterion"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Missing Criteria Gaps */}
            {dod.missingCriteriaGaps.length > 0 && (
              <div className="mt-4 rounded-lg border border-amber-200/80 bg-white/80 p-4">
                <p className="text-xs font-semibold text-amber-900">
                  Omitted Criteria Required Before Kickoff
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {dod.missingCriteriaGaps.map((gap, idx) => (
                    <li key={idx}>{gap}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Inline Add Confirmed Criterion */}
            <form onSubmit={addConfirmedCriterion} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newCriterion}
                onChange={(e) => setNewCriterion(e.target.value)}
                placeholder="Add a client-confirmed acceptance criterion (e.g. Chrome/Safari desktop + iPadOS 17)..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Criterion</span>
              </button>
            </form>
          </div>

          {/* Editable Sections */}
          {draft.sections.map((section) => (
            <div key={section.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={section.heading}
                  onChange={(e) => updateSectionHeading(section.id, e.target.value)}
                  className="w-full font-display text-base font-bold text-slate-950 focus:outline-none sm:w-auto sm:flex-1"
                />
                {section.evidenceGuardrail && (
                  <span className="text-[11px] font-medium text-blue-700">
                    Evidence-Backed Section
                  </span>
                )}
              </div>

              {section.evidenceGuardrail && (
                <p className="mt-1 text-xs text-slate-500">{section.evidenceGuardrail}</p>
              )}

              <textarea
                rows={Math.max(4, Math.min(10, section.content.split('\n').length + 2))}
                value={section.content}
                onChange={(e) => updateSectionContent(section.id, e.target.value)}
                className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50/40 p-3.5 text-sm leading-relaxed text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Brief Section</span>
          </button>
        </div>

        {/* Read-only Original AI Baseline Side Panel */}
        {showBaseline && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold text-violet-700">Immutable Reference</p>
                <h2 className="text-sm font-bold text-slate-950">Original AI Baseline Brief</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('scope-comparison')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                <FileDiff className="h-3.5 w-3.5" />
                <span>Full Diff</span>
              </button>
            </div>

            {activeProject.originalAiBrief.sections.map((sec) => (
              <div key={sec.id} className="border-b border-slate-200/80 pb-4 last:border-b-0">
                <h3 className="text-xs font-bold text-slate-800">{sec.heading}</h3>
                <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-slate-600">
                  {sec.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Print-Only Clean Executive PDF Layout */}
      <article className="print-only hidden space-y-6 bg-white text-slate-950">
        <div className="border-b border-slate-300 pb-4">
          <p className="text-xs font-semibold text-blue-700">ScopeLens AI · Project Scope Brief</p>
          <h1 className="mt-1 font-display text-2xl font-bold">{draft.title}</h1>
          <p className="mt-1 text-xs text-slate-600">
            {draft.subtitle} · Client: {activeProject.clientOrganization} · Domain:{' '}
            {activeProject.domain}
          </p>
        </div>

        <div className="rounded-lg border border-slate-300 p-4">
          <h2 className="font-display text-base font-bold">
            Definition of Done / Acceptance Criteria —{' '}
            {dod.status === 'DEFINED' ? 'Defined' : 'Missing (Must be defined before kickoff)'}
          </h2>
          <p className="mt-1 text-sm text-slate-700">{dod.summary}</p>
          {dod.confirmedCriteria.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {dod.confirmedCriteria.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          )}
          {dod.missingCriteriaGaps.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-bold">Missing Acceptance Criteria:</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {dod.missingCriteriaGaps.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {draft.sections.map((sec) => (
          <section key={sec.id}>
            <h2 className="font-display text-base font-bold">{sec.heading}</h2>
            <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
              {sec.content}
            </p>
          </section>
        ))}

        <section className="border-t border-slate-200 pt-4">
          <h2 className="font-display text-base font-bold">
            Confirmed Deliverables ({activeProject.deliverables.length})
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {activeProject.deliverables.map((d) => (
              <li key={d.id}>
                <strong>{d.code}</strong>: {d.title} ({d.linkedRequirementCodes.join(', ')})
              </li>
            ))}
          </ul>
          {activeProject.blockedDeliverables.length > 0 && (
            <div className="mt-4">
              <h3 className="font-display text-sm font-bold">
                Pending Client Confirmation (Blocked)
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {activeProject.blockedDeliverables.map((b) => (
                  <li key={b.id}>
                    <strong>{b.code}</strong>: {b.title} — Blocked by {b.blockedByCodes.join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </article>

      {/* Version History Drawer */}
      {showVersionDrawer && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onClick={() => setShowVersionDrawer(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-950">Brief Version History</h2>
                <p className="text-xs text-slate-500">
                  Load any saved snapshot into the editor or compare versions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVersionDrawer(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {[...activeProject.briefVersions].reverse().map((ver) => (
                <div key={ver.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{ver.source}</span>
                    <span className="font-mono tabular-nums">
                      {new Date(ver.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-950">{ver.versionLabel}</p>
                  <p className="mt-1 text-xs text-slate-600">{ver.changeSummary}</p>
                  <p className="mt-2 text-[11px] text-slate-400">Author: {ver.author}</p>
                  <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(JSON.parse(JSON.stringify(ver.briefSnapshot)));
                        setDirty(true);
                        setShowVersionDrawer(false);
                        pushToast({ title: `Loaded ${ver.versionLabel}`, tone: 'info' });
                      }}
                      className="font-semibold text-blue-700 hover:text-blue-800"
                    >
                      Load into Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowVersionDrawer(false);
                        navigate('scope-comparison');
                      }}
                      className="font-medium text-slate-600 hover:text-slate-900"
                    >
                      Compare Diff
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
