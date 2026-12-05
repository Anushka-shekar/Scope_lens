import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  MessageSquareMore,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DeliverableItem, PriorityLevel } from '../types/scope';

export const DeliverablesChecklistPage: React.FC = () => {
  const { activeProject, updateActiveProject, navigate, pushToast } = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [selectedConfirmedCode, setSelectedConfirmedCode] = useState<string>('');
  const [newPriority, setNewPriority] = useState<PriorityLevel>(PriorityLevel.HIGH);

  const confirmedReqs = activeProject?.analysis.confirmedRequirements || [];

  const categories = useMemo(() => {
    if (!activeProject) return ['All'];
    const unique = Array.from(new Set(activeProject.deliverables.map((d) => d.category)));
    return ['All', ...unique];
  }, [activeProject]);

  const activeDeliverables = useMemo(() => {
    if (!activeProject) return [];
    // Strictly show ONLY deliverables linked to Confirmed (REQ-C*) items
    return activeProject.deliverables.filter((d) => {
      const onlyConfirmed =
        d.linkedRequirementCodes.length > 0 &&
        d.linkedRequirementCodes.every((code) => code.startsWith('REQ-C'));
      const matchesCat = categoryFilter === 'All' || d.category === categoryFilter;
      return onlyConfirmed && matchesCat;
    });
  }, [activeProject, categoryFilter]);

  if (!activeProject) return null;

  const blockedDeliverables = activeProject.blockedDeliverables || [];
  const totalCount = activeProject.deliverables.length;
  const completedCount = activeProject.deliverables.filter((d) => d.completed).length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleItem = async (id: string) => {
    await updateActiveProject((proj) => ({
      ...proj,
      deliverables: proj.deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      ),
    }));
  };

  const removeItem = async (id: string) => {
    await updateActiveProject((proj) => ({
      ...proj,
      deliverables: proj.deliverables.filter((d) => d.id !== id),
    }));
    pushToast({ title: 'Deliverable removed', tone: 'info' });
  };

  const handleAddDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    const linkedCode = selectedConfirmedCode || confirmedReqs[0]?.code;
    if (!newTitle.trim() || !linkedCode) {
      pushToast({
        title: 'Confirmed requirement required',
        description: 'Every active deliverable must link to a Confirmed (REQ-C*) requirement.',
        tone: 'warning',
      });
      return;
    }

    const linkedReq = confirmedReqs.find((r) => r.code === linkedCode);
    const code = `DEL-${String(activeProject.deliverables.length + 1).padStart(2, '0')}`;
    const item: DeliverableItem = {
      id: `del-${Date.now()}`,
      code,
      title: newTitle.trim(),
      category: linkedReq?.category || 'Confirmed Scope',
      priority: newPriority,
      linkedRequirementCodes: [linkedCode],
      completed: false,
    };

    await updateActiveProject((proj) => ({
      ...proj,
      deliverables: [...proj.deliverables, item],
    }));

    setNewTitle('');
    setShowAdd(false);
    pushToast({
      title: `${code} added`,
      description: `Linked to confirmed requirement ${linkedCode}.`,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Evidence-Guarded Execution ·{' '}
            <span className="font-mono tabular-nums">
              {completedCount}/{totalCount} Confirmed Completed ({pct}%)
            </span>{' '}
            ·{' '}
            <span className="font-mono tabular-nums text-amber-700">
              {blockedDeliverables.length} Blocked
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Deliverables Checklist
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Active deliverables are strictly limited to Confirmed (REQ-C*) requirements — zero
            invented timelines or unverified roles. Items dependent on Unclear or Missing decisions
            remain locked below until client confirmation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!selectedConfirmedCode && confirmedReqs[0]) {
              setSelectedConfirmedCode(confirmedReqs[0].code);
            }
            setShowAdd((prev) => !prev);
          }}
          disabled={confirmedReqs.length === 0}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Confirmed Deliverable</span>
        </button>
      </div>

      {/* Progress Bar Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Confirmed Scope Progress
          </span>
          <span className="font-mono font-bold text-blue-700 tabular-nums">{pct}%</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddDeliverable}
          className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
        >
          <div>
            <h2 className="text-sm font-semibold text-slate-950">Add Confirmed Deliverable</h2>
            <p className="text-xs text-slate-500">
              Must trace directly to an existing Confirmed (REQ-C*) requirement.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-12">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Deliverable title derived from confirmed scope..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-6"
            />
            <select
              value={selectedConfirmedCode || confirmedReqs[0]?.code || ''}
              onChange={(e) => setSelectedConfirmedCode(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-4"
            >
              {confirmedReqs.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.code} — {r.title.slice(0, 38)}
                </option>
              ))}
            </select>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
            >
              {Object.values(PriorityLevel).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Save Deliverable
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      {categories.length > 2 && (
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* ACTIVE CHECKABLE DELIVERABLES (Confirmed REQ-C* ONLY) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-950">
              Active Deliverables (Confirmed Scope Only)
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {activeDeliverables.length} actionable items
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {activeDeliverables.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No confirmed deliverables found in this filter.
              </div>
            ) : (
              activeDeliverables.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-label={`Toggle ${item.title}`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        item.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white hover:border-blue-500'
                      }`}
                    >
                      {item.completed && (
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current stroke-[2.2]">
                          <motion.path
                            d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={prefersReducedMotion ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </svg>
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{item.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-blue-700">
                          Verified via {item.linkedRequirementCodes.join(', ')}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-sm font-semibold transition-colors ${
                          item.completed ? 'text-slate-400 line-through' : 'text-slate-950'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                      {item.priority}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      title="Delete deliverable"
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* SEPARATE NON-CHECKABLE BLOCKED SECTION */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-700" />
            <h2 className="text-sm font-bold text-slate-950">
              Pending Client Confirmation (Blocked)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('clarification-questions')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <MessageSquareMore className="h-3.5 w-3.5" />
            <span>Send Clarification Questions to Unblock</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-amber-200/80 bg-amber-50/30">
          {blockedDeliverables.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No blocked deliverables pending client confirmation.
            </div>
          ) : (
            <div className="divide-y divide-amber-200/60">
              {blockedDeliverables.map((blk) => (
                <div
                  key={blk.id}
                  className="flex items-start justify-between gap-4 px-5 py-4"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      title="Locked — blocked by Unclear or Missing client requirement"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-amber-300 bg-amber-100/80 text-amber-800"
                    >
                      <Lock className="h-3 w-3" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className="font-mono font-semibold text-amber-800">{blk.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-rose-700">
                          Blocked by {blk.blockedByCodes.join(', ') || 'Pending Scope'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-900">Non-actionable until confirmed</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{blk.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {blk.blockingReason}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
