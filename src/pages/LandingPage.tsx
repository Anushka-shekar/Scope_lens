import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileDiff,
  FileText,
  HelpCircle,
  MessageSquareMore,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { HERO_STUDIO_IMAGE_URL } from '../data/mockProjects';

const PREVIEW_RAW =
  'Our dispatchers need to create shipment orders, assign regional carriers, and track active deliveries on a dashboard. The portal needs to integrate seamlessly with our existing NetSuite ERP so invoice records stay synced in real time. Role-based access is important because warehouse managers should not see carrier pricing margins.';

type PreviewKey = 'confirmed' | 'unclear' | 'missing';

const PREVIEW_ITEMS: Record<
  PreviewKey,
  {
    code: string;
    label: string;
    title: string;
    quote: string | null;
    explanation: string;
    highlightClass: string;
  }
> = {
  confirmed: {
    code: 'REQ-C01',
    label: 'Confirmed',
    title: 'Dispatcher Shipment Order & Carrier Assignment Dashboard',
    quote:
      'Our dispatchers need to create shipment orders, assign regional carriers, and track active deliveries on a dashboard.',
    explanation:
      'Explicitly requested by the client. Exact substring verified at character offsets [0–117].',
    highlightClass: 'bg-blue-100 text-blue-950 ring-1 ring-blue-300 dark:bg-blue-500/30 dark:text-blue-50 dark:ring-blue-400/70',
  },
  unclear: {
    code: 'REQ-U01',
    label: 'Unclear',
    title: 'Real-Time NetSuite ERP Invoice Sync',
    quote:
      'The portal needs to integrate seamlessly with our existing NetSuite ERP so invoice records stay synced in real time.',
    explanation:
      'Mentioned by client ("integrate seamlessly", "real time") but lacks API tier, sync direction, and retry SLA.',
    highlightClass: 'bg-amber-100 text-amber-950 ring-1 ring-amber-300 dark:bg-amber-500/30 dark:text-amber-50 dark:ring-amber-400/70',
  },
  missing: {
    code: 'REQ-M01',
    label: 'Missing',
    title: 'Legacy Data Migration & Identity Provider (SSO/MFA)',
    quote: null,
    explanation:
      'Not stated anywhere in the client request. ScopeLens never fabricates quotations for missing requirements.',
    highlightClass: '',
  },
};

export const LandingPage: React.FC = () => {
  const { navigate, loginDemo } = useWorkspace();
  const { isDark, toggleTheme } = useTheme();
  const [selectedPreview, setSelectedPreview] = useState<PreviewKey>('confirmed');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activePreview = PREVIEW_ITEMS[selectedPreview];
  const quoteStart = activePreview.quote ? PREVIEW_RAW.indexOf(activePreview.quote) : -1;
  const quoteEnd =
    activePreview.quote && quoteStart >= 0 ? quoteStart + activePreview.quote.length : -1;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            ScopeLens AI
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#evidence-model"
              className="transition-colors hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              Evidence Model
            </a>
            <a
              href="#capabilities"
              className="transition-colors hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="transition-colors hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="transition-colors hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </nav>

          {/* Zone 3: Theme toggle + primary action */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={loginDemo}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white dark:border-slate-800 dark:from-[#0F172A] dark:to-[#0B1120]">
        <div className="mx-auto max-w-[1240px] px-6 py-16 lg:py-24">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            {/* Left copy column */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Evidence-First Project Scope Analyzer
                </p>
                <h1
                  className="mt-4 font-display font-bold tracking-tight text-slate-950"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)',
                    lineHeight: 1.08,
                    textWrap: 'balance',
                  }}
                >
                  Turn vague client requests into verified project briefs.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600">
                  ScopeLens AI audits raw client emails, RFP excerpts, and discovery notes to
                  separate explicitly confirmed requirements from ambiguities, missing decisions,
                  and hidden scope risks. Every confirmed requirement requires a verifiable client
                  quotation.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={loginDemo}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 whitespace-nowrap"
                  >
                    <span>Explore Live Demo Workspace</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    Create Free Account
                  </button>
                </div>
              </div>

              <div className="mt-10 border-t border-slate-200 pt-6">
                <p className="text-xs font-medium text-slate-500">
                  Core Engineering Guarantee · Zero Unverified Assumptions
                </p>
                <p className="mt-1.5 text-sm text-slate-700">
                  AI-inferred gaps are strictly isolated as Unclear or Missing — never disguised as
                  confirmed client commitments.
                </p>
              </div>
            </div>

            {/* Right dominant interactive Evidence Preview */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0B1220] px-5 py-3.5 text-white">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <FileCheck2 className="h-4 w-4 text-blue-400" />
                  <span>Interactive Evidence Verification Preview</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-slate-800/90 p-1">
                  {(['confirmed', 'unclear', 'missing'] as PreviewKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedPreview(key)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        selectedPreview === key
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {PREVIEW_ITEMS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Original Client Request</span>
                    <span className="font-mono tabular-nums">
                      {quoteStart >= 0
                        ? `Verified offset [${quoteStart}–${quoteEnd}]`
                        : 'No source span (Missing)'}
                    </span>
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700">
                    {quoteStart >= 0 ? (
                      <>
                        <span className="text-slate-500">{PREVIEW_RAW.slice(0, quoteStart)}</span>
                        <mark
                          className={`rounded px-1 py-0.5 font-medium ${activePreview.highlightClass}`}
                        >
                          {PREVIEW_RAW.slice(quoteStart, quoteEnd)}
                        </mark>
                        <span className="text-slate-500">{PREVIEW_RAW.slice(quoteEnd)}</span>
                      </>
                    ) : (
                      <span className="text-slate-600">{PREVIEW_RAW}</span>
                    )}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-700">
                      {activePreview.code}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`font-semibold ${
                        selectedPreview === 'confirmed'
                          ? 'text-blue-700'
                          : selectedPreview === 'unclear'
                            ? 'text-amber-700'
                            : 'text-violet-700'
                      }`}
                    >
                      {activePreview.label} Requirement
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-slate-950">
                    {activePreview.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {activePreview.explanation}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-width 4-column proof strip below hero split */}
          <div
            id="evidence-model"
            className="mt-14 grid grid-cols-2 gap-6 border-t border-slate-200 pt-10 lg:grid-cols-4"
          >
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">100%</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Verbatim Quote Verification</p>
              <p className="mt-1 text-xs text-slate-500">
                Every confirmed requirement stores exact source text and character offsets.
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-blue-700 tabular-nums">0</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Fabricated Missing Quotes</p>
              <p className="mt-1 text-xs text-slate-500">
                Missing requirements explicitly preserve null evidence citations.
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-violet-700 tabular-nums">3-Tier</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Classification Guardrail</p>
              <p className="mt-1 text-xs text-slate-500">
                Strict separation between Confirmed, Unclear, and Missing scope items.
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">6 Stages</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Structured Delivery Output</p>
              <p className="mt-1 text-xs text-slate-500">
                From vague terms and risks to client questions, deliverables, and versioned briefs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Bento Grid */}
      <section id="capabilities" className="mx-auto max-w-[1240px] px-6 py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">Platform Capabilities</p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950"
            style={{ textWrap: 'balance' }}
          >
            Built for agencies, solutions architects, and product teams who cannot afford scope creep.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Wide feature 01 */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-7 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono font-semibold text-blue-700">01. Evidence Extraction</span>
                <span>Confirmed · Unclear · Missing</span>
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-950">
                Trace every single scope decision back to exact client wording.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Inspect highlighted spans directly inside the raw client request. Ambiguous phrases
                such as "integrate seamlessly" or "enterprise-grade" are flagged as vague terminology
                with concrete, measurable SLA replacements before engineering estimation begins.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-blue-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
                </p>
                <p className="mt-1 text-slate-500">Verified verbatim quote + offset</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-amber-700">
                  <HelpCircle className="h-3.5 w-3.5" /> Unclear
                </p>
                <p className="mt-1 text-slate-500">Mentioned without clear criteria</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-violet-700">
                  <AlertTriangle className="h-3.5 w-3.5" /> Missing
                </p>
                <p className="mt-1 text-slate-500">Critical omitted decisions</p>
              </div>
            </div>
          </div>

          {/* Editorial studio image panel */}
          <div className="relative min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-[#0B1220] lg:col-span-5">
            {!heroImgFailed ? (
              <img
                src={HERO_STUDIO_IMAGE_URL}
                alt="Architectural specification sheet with optical glass prism on minimalist desk"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0B1220] to-slate-800 p-8 text-white">
                <p className="font-display text-lg font-semibold">Precision Scope Specification</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-6 text-white">
              <p className="text-xs font-medium text-blue-200">Audit-Ready Specifications</p>
              <p className="mt-1 text-sm font-semibold">
                Separate original AI baseline from client-negotiated revisions.
              </p>
            </div>
          </div>

          {/* Feature 02 */}
          <div className="rounded-xl border border-slate-200 bg-white p-7 lg:col-span-4">
            <ShieldAlert className="h-5 w-5 text-violet-700" />
            <h3 className="mt-4 text-lg font-bold text-slate-950">02. Risk Register</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Surface integration dependencies, compliance gaps, and timeline bottlenecks linked
              directly to unclear and missing requirements, complete with mitigation actions.
            </p>
          </div>

          {/* Feature 03 */}
          <div className="rounded-xl border border-slate-200 bg-white p-7 lg:col-span-4">
            <MessageSquareMore className="h-5 w-5 text-blue-600" />
            <h3 className="mt-4 text-lg font-bold text-slate-950">03. Clarification Packs</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Generate prioritized client discovery questions grouped by topic. Copy selected
              questions for email handoff and capture stakeholder answers inline.
            </p>
          </div>

          {/* Feature 04 */}
          <div className="rounded-xl border border-slate-200 bg-white p-7 lg:col-span-4">
            <FileDiff className="h-5 w-5 text-slate-900" />
            <h3 className="mt-4 text-lg font-bold text-slate-950">04. Versioned Brief & Diff</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Edit structured briefs, track deliverable progress, and compare added, modified, or
              removed requirements across every revision without losing the baseline.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="border-t border-slate-200 bg-[#0B1220] text-white">
        <div className="mx-auto max-w-[1240px] px-6 py-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-400">Structured Workflow</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                From raw client email to client-ready brief in one workspace.
              </h2>
            </div>
            <button
              type="button"
              onClick={loginDemo}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap lg:self-auto"
            >
              <FileText className="h-4 w-4" />
              <span>Open Sample Projects</span>
            </button>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="font-mono text-xs font-semibold text-blue-400">Step 01</p>
              <h3 className="mt-2 text-base font-semibold text-white">Paste Original Request</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Capture verbatim client emails, discovery notes, or RFP text along with timeline and
                domain context.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="font-mono text-xs font-semibold text-violet-400">Step 02</p>
              <h3 className="mt-2 text-base font-semibold text-white">Audit Evidence & Gaps</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Review verified citations, flag vague language, score delivery risks, and export
                targeted clarification questions.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="font-mono text-xs font-semibold text-blue-400">Step 03</p>
              <h3 className="mt-2 text-base font-semibold text-white">Sign Off & Track Scope</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Refine the editable project brief, manage deliverables by phase, and diff scope
                revisions transparently.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-slate-500 sm:flex-row">
          <p className="font-display font-semibold text-slate-900">ScopeLens AI</p>
          <p>Evidence-First Project Scope Analysis Platform · © 2026 ScopeLens</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="hover:text-slate-900"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="hover:text-slate-900"
            >
              Register
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
