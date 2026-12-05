import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Copy, Mail, Plus, RotateCcw } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ClarificationQuestion, ClarificationToneMode, PriorityLevel } from '../types/scope';
import { buildToneCalibratedEmail } from '../utils/evidenceVerifier';

type TopicFilter = 'All' | ClarificationQuestion['topic'];

const TONE_OPTIONS: Array<{ id: ClarificationToneMode; label: string }> = [
  { id: 'polite', label: 'Polite & Collaborative' },
  { id: 'concise', label: 'Concise & Direct' },
  { id: 'formal', label: 'Formal Proposal' },
];

export const ClarificationQuestionsPage: React.FC = () => {
  const { activeProject, updateActiveProject, pushToast } = useWorkspace();

  const [tone, setTone] = useState<ClarificationToneMode>('polite');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [topicFilter, setTopicFilter] = useState<TopicFilter>('All');
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newQuestion, setNewQuestion] = useState('');
  const [newContext, setNewContext] = useState('');
  const [newTopic, setNewTopic] = useState<ClarificationQuestion['topic']>('Product Scope');
  const [newPriority, setNewPriority] = useState<PriorityLevel>(PriorityLevel.HIGH);

  useEffect(() => {
    if (!activeProject) return;
    const generated = buildToneCalibratedEmail(activeProject, tone);
    setEmailSubject(generated.subject);
    setEmailBody(generated.body);
  }, [activeProject, tone]);

  const questions = useMemo(() => {
    if (!activeProject) return [];
    return activeProject.analysis.clarificationQuestions.filter(
      (q) => topicFilter === 'All' || q.topic === topicFilter
    );
  }, [activeProject, topicFilter]);

  if (!activeProject) return null;

  const answeredCount = activeProject.analysis.clarificationQuestions.filter(
    (q) => q.answered
  ).length;

  const copyComposedEmail = async () => {
    const fullMessage = `Subject: ${emailSubject}\n\n${emailBody}`;
    try {
      await navigator.clipboard.writeText(fullMessage);
      pushToast({
        title: 'Client email copied',
        description: `Formatted in ${TONE_OPTIONS.find((t) => t.id === tone)?.label} tone.`,
        tone: 'success',
      });
    } catch {
      pushToast({ title: 'Clipboard unavailable in browser context', tone: 'warning' });
    }
  };

  const resetComposer = () => {
    const generated = buildToneCalibratedEmail(activeProject, tone);
    setEmailSubject(generated.subject);
    setEmailBody(generated.body);
    pushToast({ title: 'Email draft refreshed from open questions', tone: 'info' });
  };

  const toggleSelect = async (id: string) => {
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        clarificationQuestions: proj.analysis.clarificationQuestions.map((q) =>
          q.id === id ? { ...q, selectedForExport: !q.selectedForExport } : q
        ),
      },
    }));
  };

  const saveClientAnswer = async (id: string) => {
    const trimmed = answerDraft.trim();
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        clarificationQuestions: proj.analysis.clarificationQuestions.map((q) =>
          q.id === id ? { ...q, clientAnswer: trimmed, answered: trimmed.length > 0 } : q
        ),
      },
    }));
    setEditingAnswerId(null);
    setAnswerDraft('');
    pushToast({ title: 'Client response saved', tone: 'success' });
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    const nextCode = `CLQ-${String(activeProject.analysis.clarificationQuestions.length + 1).padStart(2, '0')}`;
    const item: ClarificationQuestion = {
      id: `clq-${Date.now()}`,
      code: nextCode,
      topic: newTopic,
      priority: newPriority,
      question: newQuestion.trim(),
      context: newContext.trim() || 'Added during scope review.',
      linkedCodes: [],
      clientAnswer: '',
      answered: false,
      selectedForExport: true,
    };

    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        clarificationQuestions: [...proj.analysis.clarificationQuestions, item],
      },
    }));

    setNewQuestion('');
    setNewContext('');
    setShowAddForm(false);
    pushToast({ title: `${nextCode} added`, tone: 'success' });
  };

  const topics: TopicFilter[] = [
    'All',
    'Product Scope',
    'Technical Architecture',
    'Security & Compliance',
    'Timeline & Budget',
    'UX & Design',
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Tone-Calibrated Client Discovery ·{' '}
            <span className="font-mono tabular-nums">
              {answeredCount}/{activeProject.analysis.clarificationQuestions.length} Answered
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Clarification Questions &amp; Client Composer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Convert Unclear (REQ-U*) and Missing (REQ-M*) gaps into a ready-to-send client message
            in your preferred tone, and track stakeholder replies below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap lg:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Question</span>
        </button>
      </div>

      {/* Tone-Calibrated Client Message Composer */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-950">
                Ready-to-Send Client Message Composer
              </h2>
              <p className="text-xs text-slate-500">
                Switch tone to reformat all open Unclear &amp; Missing questions instantly
              </p>
            </div>
          </div>

          {/* 3-Way Animated Tone Selector with shared layoutId indicator */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Client message tone"
              className="relative inline-flex items-center gap-1 rounded-lg bg-slate-200/75 p-1"
            >
              {TONE_OPTIONS.map((option) => {
                const isActive = tone === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setTone(option.id)}
                    className={`relative z-10 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive ? 'text-slate-950' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="clarification-tone-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-md bg-white shadow-xs"
                      />
                    )}
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetComposer}
              title="Reset draft to generated template"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={copyComposedEmail}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Message</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <div>
            <label htmlFor="email-subject" className="block text-[11px] font-semibold text-slate-500">
              Subject Line
            </label>
            <input
              id="email-subject"
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50/40 px-3.5 py-2 text-sm font-semibold text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email-body" className="block text-[11px] font-semibold text-slate-500">
              Message Body (Editable Inline)
            </label>
            <textarea
              id="email-body"
              rows={9}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50/40 p-3.5 text-sm leading-relaxed text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {showAddForm && (
        <form
          onSubmit={handleAddQuestion}
          className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
        >
          <h2 className="text-sm font-semibold text-slate-950">Add Clarification Question</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <select
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value as ClarificationQuestion['topic'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {topics
                .filter((t) => t !== 'All')
                .map((t) => (
                  <option key={t} value={t}>
                    Topic: {t}
                  </option>
                ))}
            </select>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {Object.values(PriorityLevel).map((p) => (
                <option key={p} value={p}>
                  Priority: {p}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Write a clear, concise question for the client stakeholder..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs"
          />
          <input
            type="text"
            value={newContext}
            onChange={(e) => setNewContext(e.target.value)}
            placeholder="Why this answer affects scope or estimate (optional)..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Add to Questionnaire
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Individual Question Tracker */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-sm font-bold text-slate-950">Individual Question Log</h2>
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {topics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicFilter(topic)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  topicFilter === topic
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {questions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No clarification questions in this topic category.
            </div>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start gap-3.5">
                  <input
                    type="checkbox"
                    checked={q.selectedForExport}
                    onChange={() => toggleSelect(q.id)}
                    aria-label={`Select ${q.code}`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-800">{q.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{q.priority} Priority</span>
                      {q.linkedCodes.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-slate-500">
                            Refs: {q.linkedCodes.join(', ')}
                          </span>
                        </>
                      )}
                      {q.answered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Answered
                          </span>
                        </>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-950">
                      {q.question}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Why it matters: {q.context}</p>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      {editingAnswerId === q.id ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={answerDraft}
                            onChange={(e) => setAnswerDraft(e.target.value)}
                            placeholder="Enter verbatim client answer..."
                            className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveClientAnswer(q.id)}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              Save Answer
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingAnswerId(null)}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          {q.answered ? (
                            <p className="text-emerald-800">
                              <strong className="font-semibold">Client Answer:</strong>{' '}
                              {q.clientAnswer}
                            </p>
                          ) : (
                            <p className="text-slate-400">Awaiting client response.</p>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAnswerId(q.id);
                              setAnswerDraft(q.clientAnswer || '');
                            }}
                            className="font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                          >
                            {q.answered ? 'Edit Answer' : 'Record Answer'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
