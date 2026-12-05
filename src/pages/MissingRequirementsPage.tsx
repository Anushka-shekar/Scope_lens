import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, ShieldOff } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { MissingRequirement } from '../types/scope';

export const MissingRequirementsPage: React.FC = () => {
  const { activeProject, updateActiveProject, pushToast } = useWorkspace();
  const [statusFilter, setStatusFilter] = useState<'All' | MissingRequirement['status']>('All');

  if (!activeProject) return null;

  const items = activeProject.analysis.missingRequirements.filter(
    (m) => statusFilter === 'All' || m.status === statusFilter
  );

  const addToQuestions = async (missing: MissingRequirement) => {
    const alreadyExists = activeProject.analysis.clarificationQuestions.some((q) =>
      q.linkedCodes.includes(missing.code)
    );

    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        missingRequirements: proj.analysis.missingRequirements.map((m) =>
          m.id === missing.id ? { ...m, status: 'Added to Questions' } : m
        ),
        clarificationQuestions: alreadyExists
          ? proj.analysis.clarificationQuestions
          : [
              ...proj.analysis.clarificationQuestions,
              {
                id: `q-miss-${Date.now()}`,
                code: `CLQ-0${proj.analysis.clarificationQuestions.length + 1}`,
                topic: 'Technical Architecture',
                priority: missing.importance,
                question: missing.recommendedQuestion,
                context: missing.rationale,
                linkedCodes: [missing.code],
                clientAnswer: '',
                answered: false,
                selectedForExport: true,
              },
            ],
      },
    }));

    pushToast({
      title: alreadyExists ? 'Linked to existing question' : 'Added to Clarification Questions',
      description: `${missing.code} is queued for client review.`,
      tone: 'success',
    });
  };

  const setOutOfScope = async (missingId: string, nextStatus: MissingRequirement['status']) => {
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        missingRequirements: proj.analysis.missingRequirements.map((m) =>
          m.id === missingId ? { ...m, status: nextStatus } : m
        ),
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Zero Fabricated Quotations ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.missingRequirements.length} Omitted Requirements
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Missing Requirements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Critical architectural, security, migration, and operational specifications absent from
            the client request. Missing items never carry fabricated quotes.
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto">
          {(['All', 'Open', 'Added to Questions', 'Out of Scope'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No missing requirements in this status category.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-violet-700">{item.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{item.importance} Importance</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                      <AlertTriangle className="h-3.5 w-3.5 text-violet-600" />
                      {item.status}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base font-bold text-slate-950">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.rationale}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.status !== 'Added to Questions' ? (
                    <button
                      type="button"
                      onClick={() => addToQuestions(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add to Questions</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Queued for Client
                    </span>
                  )}

                  {item.status !== 'Out of Scope' ? (
                    <button
                      type="button"
                      onClick={() => setOutOfScope(item.id, 'Out of Scope')}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Mark Out of Scope
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOutOfScope(item.id, 'Open')}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs text-slate-600">
                  <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="font-semibold text-slate-700">Evidence Guardrail</p>
                    <p className="mt-0.5">
                      No client quotation exists — identified strictly as missing information.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-violet-200/70 bg-violet-50/35 p-3.5 text-xs">
                  <p className="font-semibold text-violet-900">Recommended Client Question</p>
                  <p className="mt-1 text-slate-700">{item.recommendedQuestion}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
