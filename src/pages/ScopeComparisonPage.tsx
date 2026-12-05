import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileDiff,
  FileText,
  Loader2,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DEFAULT_SAMPLE_FOLLOWUP, SAMPLE_CLIENT_REQUESTS } from '../data/sampleRequests';
import { FollowUpChangeType, ScopeRequirementSnapshot } from '../types/scope';

type DiffKind = 'added' | 'modified' | 'removed' | 'unchanged';

interface DiffRow {
  code: string;
  kind: DiffKind;
  before?: ScopeRequirementSnapshot;
  after?: ScopeRequirementSnapshot;
  changes: string[];
}

export const ScopeComparisonPage: React.FC = () => {
  const { activeProject, navigate, analyzeClientFollowUp, isBusy } = useWorkspace();

  const versions = activeProject?.briefVersions || [];
  const [baseVersionId, setBaseVersionId] = useState<string>(versions[0]?.id || '');
  const [targetVersionId, setTargetVersionId] = useState<string>(
    versions[versions.length - 1]?.id || ''
  );
  const [diffFilter, setDiffFilter] = useState<'all' | 'added' | 'modified' | 'removed'>('all');

  // Paste Client Follow-Up Modal State
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [followUpText, setFollowUpText] = useState('');
  const [followUpError, setFollowUpError] = useState<string | null>(null);
  const [followUpFilter, setFollowUpFilter] = useState<'ALL' | FollowUpChangeType>('ALL');

  useEffect(() => {
    if (versions.length > 0) {
      if (!versions.some((v) => v.id === baseVersionId)) {
        setBaseVersionId(versions[0].id);
      }
      if (!versions.some((v) => v.id === targetVersionId)) {
        setTargetVersionId(versions[versions.length - 1].id);
      }
    }
  }, [versions, baseVersionId, targetVersionId]);

  const baseVersion =
    versions.find((v) => v.id === baseVersionId) || versions[0] || null;
  const targetVersion =
    versions.find((v) => v.id === targetVersionId) ||
    versions[versions.length - 1] ||
    null;

  const diffRows = useMemo<DiffRow[]>(() => {
    if (!baseVersion || !targetVersion) return [];

    const baseMap = new Map(baseVersion.requirementSnapshots.map((r) => [r.code, r]));
    const targetMap = new Map(targetVersion.requirementSnapshots.map((r) => [r.code, r]));
    const allCodes = Array.from(new Set([...baseMap.keys(), ...targetMap.keys()]));

    return allCodes.map((code) => {
      const before = baseMap.get(code);
      const after = targetMap.get(code);

      if (!before && after) {
        return { code, kind: 'added', after, changes: ['Added in target revision'] };
      }
      if (before && !after) {
        return {
          code,
          kind: 'removed',
          before,
          changes: ['Removed or deferred out of active scope'],
        };
      }
      if (before && after) {
        const changes: string[] = [];
        if (before.title !== after.title) changes.push('Title refined');
        if (before.classification !== after.classification) {
          changes.push(`Classification: ${before.classification} → ${after.classification}`);
        }
        if (before.priority !== after.priority) {
          changes.push(`Priority: ${before.priority} → ${after.priority}`);
        }
        if (before.evidenceSummary !== after.evidenceSummary) {
          changes.push('Evidence / resolution note updated');
        }
        return {
          code,
          kind: changes.length > 0 ? 'modified' : 'unchanged',
          before,
          after,
          changes,
        };
      }
      return { code, kind: 'unchanged', changes: [] };
    });
  }, [baseVersion, targetVersion]);

  if (!activeProject) return null;

  const activeFollowUpDiff = targetVersion?.followUpDiff || null;

  const handleLoadSampleFollowUp = () => {
    const matchedTemplate = SAMPLE_CLIENT_REQUESTS.find(
      (s) => s.name.toLowerCase() === activeProject.name.toLowerCase()
    );
    setFollowUpText(matchedTemplate?.sampleFollowUpText || DEFAULT_SAMPLE_FOLLOWUP);
    setFollowUpError(null);
  };

  const handleSubmitFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFollowUpError(null);
    if (followUpText.trim().length < 15) {
      setFollowUpError('Please paste at least 15 characters of the client follow-up message.');
      return;
    }

    try {
      const newVerId = await analyzeClientFollowUp(followUpText);
      if (newVerId) {
        setBaseVersionId(versions[0]?.id || baseVersionId);
        setTargetVersionId(newVerId);
      }
      setFollowUpText('');
      setShowFollowUpModal(false);
    } catch (err) {
      setFollowUpError(
        err instanceof Error ? err.message : 'Unable to analyze follow-up message.'
      );
    }
  };

  const addedCount = diffRows.filter((d) => d.kind === 'added').length;
  const modifiedCount = diffRows.filter((d) => d.kind === 'modified').length;
  const removedCount = diffRows.filter((d) => d.kind === 'removed').length;

  const visibleRows = diffRows.filter((row) => {
    if (diffFilter === 'all') return true;
    return row.kind === diffFilter;
  });

  const followUpEntries = (activeFollowUpDiff?.entries || []).filter(
    (e) => followUpFilter === 'ALL' || e.changeType === followUpFilter
  );

  const fuAdded =
    activeFollowUpDiff?.entries.filter((e) => e.changeType === 'ADDED').length || 0;
  const fuModified =
    activeFollowUpDiff?.entries.filter((e) => e.changeType === 'MODIFIED').length || 0;
  const fuAmbiguity =
    activeFollowUpDiff?.entries.filter((e) => e.changeType === 'NEW_AMBIGUITY').length || 0;

  return (
    <div className="space-y-6">
      {/* Header Row with + Paste Client Follow-Up */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Version Audit Trail ·{' '}
            <span className="font-mono tabular-nums">{versions.length} Snapshots Available</span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Scope Comparison (v1 → v2)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Paste a client follow-up message to compare against v1.0 automatically, or inspect
            requirement deltas across any two saved revisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFollowUpError(null);
              setShowFollowUpModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>+ Paste Client Follow-Up</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('project-brief')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <span>Open Brief Editor</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Version Selector Bar */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-600">
            Baseline Version (From)
          </label>
          <select
            value={baseVersion?.id || ''}
            onChange={(e) => setBaseVersionId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.versionLabel} ({v.source})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            Target Version (To)
          </label>
          <select
            value={targetVersion?.id || ''}
            onChange={(e) => setTargetVersionId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.versionLabel} ({v.source})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Client Follow-Up Diff Report Section (when Target Version came from Paste Client Follow-Up) */}
      {activeFollowUpDiff && (
        <section className="space-y-4 rounded-xl border border-blue-200/80 bg-white p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-blue-700">
                Client Follow-Up Diff Report · {targetVersion?.versionLabel}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-950">
                Follow-Up Scope Changes (+ Added · ~ Modified · ! New Ambiguity)
              </h2>
              <p className="mt-1 text-sm text-slate-600">{activeFollowUpDiff.summary}</p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'ALL', label: `All (${activeFollowUpDiff.entries.length})` },
                  { id: 'ADDED', label: `+ Added (${fuAdded})` },
                  { id: 'MODIFIED', label: `~ Modified (${fuModified})` },
                  { id: 'NEW_AMBIGUITY', label: `! New Ambiguity (${fuAmbiguity})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFollowUpFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    followUpFilter === tab.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {followUpEntries.map((entry) => {
              const badge =
                entry.changeType === 'ADDED'
                  ? { label: '+ Added', color: 'text-emerald-700', border: 'border-emerald-200 bg-emerald-50/30' }
                  : entry.changeType === 'MODIFIED'
                    ? { label: '~ Modified', color: 'text-blue-700', border: 'border-blue-200 bg-blue-50/25' }
                    : { label: '! New Ambiguity', color: 'text-amber-700', border: 'border-amber-200 bg-amber-50/35' };

              return (
                <div key={entry.id} className={`rounded-xl border p-4 ${badge.border}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-mono font-bold ${badge.color}`}>{badge.label}</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-medium text-slate-700">
                        Impact: {entry.impactCategory}
                      </span>
                      <span className="text-slate-300">·</span>
                      {entry.evidence.verified ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified in Follow-Up [{entry.evidence.startOffset}–{entry.evidence.endOffset}]
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Paraphrased / Unverified
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-1.5 text-sm font-bold text-slate-950">{entry.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{entry.description}</p>

                  {entry.changeType === 'MODIFIED' && (entry.beforeText || entry.afterText) && (
                    <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                      <div className="rounded-lg border border-slate-200/80 bg-white/90 p-3">
                        <p className="font-semibold text-slate-500">v1.0 Baseline</p>
                        <p className="mt-1 text-slate-700">{entry.beforeText || 'Not specified'}</p>
                      </div>
                      <div className="rounded-lg border border-blue-200/80 bg-white p-3">
                        <p className="font-semibold text-blue-800">v1.1 Updated</p>
                        <p className="mt-1 text-slate-900">{entry.afterText}</p>
                      </div>
                    </div>
                  )}

                  {entry.evidence.quote && (
                    <div className="mt-3 rounded-lg border border-slate-200/70 bg-white/80 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-slate-500">Follow-Up Quote: </span>
                      <span className="italic text-slate-800">“{entry.evidence.quote}”</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Delta Summary Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Added Requirements</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            +{addedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Modified Requirements</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            ~{modifiedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Removed / Deferred</p>
          <p className="mt-1 font-mono text-2xl font-bold text-rose-700 tabular-nums">
            -{removedCount}
          </p>
        </div>
      </div>

      {versions.length < 2 && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4 text-xs text-blue-900 sm:flex-row sm:items-center">
          <span>
            This engagement currently has only <strong>v1.0</strong>. Click{' '}
            <strong>+ Paste Client Follow-Up</strong> to compare a client reply against v1.0 and
            automatically generate v1.1 diffs.
          </span>
          <button
            type="button"
            onClick={() => setShowFollowUpModal(true)}
            className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
          >
            Paste Follow-Up Now
          </button>
        </div>
      )}

      {/* Requirement Snapshot Comparison */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
          <FileDiff className="h-4 w-4 text-blue-600" />
          <span>Requirement Snapshot Comparison</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'all', label: 'All Items' },
              { id: 'added', label: `Added (${addedCount})` },
              { id: 'modified', label: `Modified (${modifiedCount})` },
              { id: 'removed', label: `Removed (${removedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDiffFilter(tab.id)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                diffFilter === tab.id
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {visibleRows.map((row) => {
          const surfaceClass =
            row.kind === 'added'
              ? 'border-emerald-200 bg-emerald-50/30'
              : row.kind === 'modified'
                ? 'border-amber-200 bg-amber-50/30'
                : row.kind === 'removed'
                  ? 'border-rose-200 bg-rose-50/30'
                  : 'border-slate-200 bg-white';

          const labelColor =
            row.kind === 'added'
              ? 'text-emerald-700'
              : row.kind === 'modified'
                ? 'text-amber-700'
                : row.kind === 'removed'
                  ? 'text-rose-700'
                  : 'text-slate-500';

          const activeItem = row.after || row.before;
          if (!activeItem) return null;

          return (
            <div key={row.code} className={`rounded-xl border p-4 ${surfaceClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-800">{row.code}</span>
                  <span className="text-slate-300">·</span>
                  <span className={`font-semibold uppercase ${labelColor}`}>{row.kind}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600">{activeItem.category}</span>
                </div>
                <span className="font-mono text-xs text-slate-600">
                  {activeItem.classification} · {activeItem.priority}
                </span>
              </div>

              <p className="mt-1.5 text-sm font-bold text-slate-950">{activeItem.title}</p>

              {row.kind === 'modified' && row.before && row.after && (
                <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200/80 bg-white/80 p-3">
                    <p className="font-semibold text-slate-500">
                      Previous ({baseVersion?.versionLabel})
                    </p>
                    <p className="mt-1 font-medium text-slate-800">{row.before.title}</p>
                    <p className="mt-1 text-slate-500">
                      {row.before.classification} · {row.before.evidenceSummary}
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-200/80 bg-white p-3">
                    <p className="font-semibold text-amber-800">
                      Updated ({targetVersion?.versionLabel})
                    </p>
                    <p className="mt-1 font-medium text-slate-900">{row.after.title}</p>
                    <p className="mt-1 text-slate-600">
                      {row.after.classification} · {row.after.evidenceSummary}
                    </p>
                  </div>
                </div>
              )}

              {row.changes.length > 0 && row.kind !== 'modified' && (
                <p className="mt-1.5 text-xs text-slate-600">{row.changes.join(' · ')}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Paste Client Follow-Up Modal */}
      {showFollowUpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onClick={() => !isBusy && setShowFollowUpModal(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  Gemini Scope Diff · Compare Against v1.0 Baseline
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  Paste Client Follow-Up Message
                </h2>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setShowFollowUpModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitFollowUp} className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                  Need a test message for {activeProject.name}?
                </span>
                <button
                  type="button"
                  onClick={handleLoadSampleFollowUp}
                  className="font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                >
                  Load Sample Client Reply
                </button>
              </div>

              {followUpError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{followUpError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="followup-textarea"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Verbatim Client Reply (Email, Slack, or Call Notes)
                </label>
                <textarea
                  id="followup-textarea"
                  rows={8}
                  required
                  value={followUpText}
                  onChange={(e) => setFollowUpText(e.target.value)}
                  placeholder="Paste the client's follow-up answers or scope changes here..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setShowFollowUpModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                >
                  {isBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileDiff className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isBusy ? 'Comparing Against v1.0...' : 'Analyze Follow-Up & Create v1.1'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
