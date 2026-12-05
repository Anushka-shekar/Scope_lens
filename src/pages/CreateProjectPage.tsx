import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, FileText, Loader2, ScanSearch, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SAMPLE_CLIENT_REQUESTS } from '../data/sampleRequests';
import { CreateProjectInput } from '../types/scope';

const PIPELINE_STAGES = [
  'Sending verbatim client text to Gemini Structured Output API',
  'Isolating Confirmed facts vs. Vague modifiers (Zero duplicates)',
  'Generating Expectation Gaps & Missing requirement flags',
  'Running deterministic substring offset verification & deliverable guard',
];

export const CreateProjectPage: React.FC = () => {
  const { createProject, navigate } = useWorkspace();

  const [name, setName] = useState('');
  const [clientOrganization, setClientOrganization] = useState('');
  const [domain, setDomain] = useState('');
  const [targetTimeline, setTargetTimeline] = useState('');
  const [budgetIndication, setBudgetIndication] = useState('');
  const [sourceChannel, setSourceChannel] =
    useState<CreateProjectInput['sourceChannel']>('Email');
  const [rawRequestText, setRawRequestText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const wordCount = rawRequestText.trim()
    ? rawRequestText.trim().split(/\s+/).length
    : 0;

  const applySample = (templateId: string) => {
    const sample = SAMPLE_CLIENT_REQUESTS.find((s) => s.id === templateId);
    if (!sample) return;
    setName(sample.name);
    setClientOrganization(sample.clientOrganization);
    setDomain(sample.domain);
    setTargetTimeline(sample.targetTimeline);
    setBudgetIndication(sample.budgetIndication);
    setSourceChannel(sample.sourceChannel);
    setRawRequestText(sample.rawRequestText);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError('Please provide a descriptive project name (at least 3 characters).');
      return;
    }
    if (clientOrganization.trim().length < 2) {
      setError('Please enter the client organization name.');
      return;
    }
    if (rawRequestText.trim().length < 40) {
      setError(
        'Please paste at least 40 characters of the original client request so verbatim evidence quotes can be verified.'
      );
      return;
    }

    setSubmitting(true);
    setActiveStageIdx(0);

    const stageTimer = window.setInterval(() => {
      setActiveStageIdx((prev) => (prev < PIPELINE_STAGES.length - 1 ? prev + 1 : prev));
    }, 1100);

    try {
      await createProject({
        name,
        clientOrganization,
        domain: domain || 'Software Engineering',
        targetTimeline: targetTimeline || 'Not stated in request',
        budgetIndication: budgetIndication || 'Not stated in request',
        sourceChannel,
        rawRequestText,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze request.');
      setSubmitting(false);
    } finally {
      window.clearInterval(stageTimer);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-medium text-blue-700">
          Live Gemini Structured Output · Deterministic Quote Verification
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
          Analyze a Client Project Request
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Paste the verbatim client email, RFP, or chat message below. ScopeLens extracts explicit
          facts, isolates vague modifiers into Expectation Gaps, verifies every quote offset
          deterministically, and guards deliverables strictly to confirmed scope.
        </p>
      </div>

      {/* Quick Sample Fill Strip */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <FileText className="h-4 w-4 text-blue-600" />
            <span>Load a realistic sample client request:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_CLIENT_REQUESTS.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applySample(tpl.id)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-name" className="block text-xs font-semibold text-slate-700">
                Project Name *
              </label>
              <input
                id="proj-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Halcyon Boutique Hotel Website"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="proj-client" className="block text-xs font-semibold text-slate-700">
                Client Organization *
              </label>
              <input
                id="proj-client"
                type="text"
                required
                value={clientOrganization}
                onChange={(e) => setClientOrganization(e.target.value)}
                placeholder="e.g. Halcyon Hospitality"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="proj-domain" className="block text-xs font-semibold text-slate-700">
                Industry / Domain
              </label>
              <input
                id="proj-domain"
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="Hospitality / SaaS"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="proj-timeline" className="block text-xs font-semibold text-slate-700">
                Stated Timeline
              </label>
              <input
                id="proj-timeline"
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                placeholder="Not stated / Q3"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="proj-channel" className="block text-xs font-semibold text-slate-700">
                Source Channel
              </label>
              <select
                id="proj-channel"
                value={sourceChannel}
                onChange={(e) =>
                  setSourceChannel(e.target.value as CreateProjectInput['sourceChannel'])
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              >
                <option value="Email">Email</option>
                <option value="Discovery Call Notes">Discovery Call Notes</option>
                <option value="RFP Document">RFP Document</option>
                <option value="Client Portal">Client Portal</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="proj-raw" className="block text-xs font-semibold text-slate-700">
                Verbatim Client Request *
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {wordCount} words · {rawRequestText.length} chars
              </span>
            </div>
            <textarea
              id="proj-raw"
              rows={11}
              required
              value={rawRequestText}
              onChange={(e) => setRawRequestText(e.target.value)}
              placeholder="Paste the exact client email, RFP section, or chat message here without rewriting..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={{ scale: 0.97 }}
              className="relative inline-flex items-center gap-2 overflow-hidden rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              {!submitting && (
                <span
                  aria-hidden="true"
                  className="shimmer-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
              )}
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ScanSearch className="h-4 w-4" />
              )}
              <span>{submitting ? 'Analyzing with Gemini...' : 'Analyze Scope'}</span>
            </motion.button>
          </div>
        </div>

        {/* Right Side Evidence Guardrail & Progress Card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>Evidence-First Guardrails</span>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">
              <li>
                <strong className="text-slate-900">No Duplicate Sentences:</strong> Explicit facts
                go to Confirmed (REQ-C*); vague modifiers are isolated into Unclear (REQ-U*).
              </li>
              <li>
                <strong className="text-slate-900">Deterministic Verification:</strong> Every
                source_quote is substring-checked against your raw text on the client.
              </li>
              <li>
                <strong className="text-slate-900">Guarded Deliverables:</strong> Only REQ-C* items
                become checkable deliverables; unconfirmed scope stays locked.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#0B1220] p-5 text-white">
            <p className="text-xs font-semibold text-blue-300">Gemini Extraction Pipeline</p>
            <div className="mt-4 space-y-3">
              {PIPELINE_STAGES.map((stage, idx) => {
                const isDone = submitting && idx < activeStageIdx;
                const isCurrent = submitting && idx === activeStageIdx;
                return (
                  <div key={stage} className="flex items-start gap-2.5 text-xs">
                    {isDone ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : isCurrent ? (
                      <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-blue-400" />
                    ) : (
                      <span className="mt-0.5 font-mono text-[11px] text-slate-500">
                        0{idx + 1}
                      </span>
                    )}
                    <span
                      className={
                        isDone || isCurrent ? 'font-medium text-white' : 'text-slate-400'
                      }
                    >
                      {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
