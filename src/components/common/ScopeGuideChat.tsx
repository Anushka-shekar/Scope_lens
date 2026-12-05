import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Compass, Loader2, Minus, RotateCcw, Send, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { AppView } from '../../types/scope';
import {
  getLocalScopeGuideReply,
  ScopeGuideWorkspaceContext,
} from '../../utils/scopeGuideFallback';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_QUESTIONS = [
  'What does this app do in simple words?',
  'How do I use this step-by-step?',
  'What is Expectation Gap?',
  'Why are some deliverables blocked?',
];

const VIEW_LABELS: Record<AppView, string> = {
  landing: 'Overview',
  login: 'Sign In',
  register: 'Create Account',
  dashboard: 'Projects Dashboard',
  'new-project': 'New Request Analyzer',
  'request-analysis': 'Request Analysis',
  'confirmed-requirements': 'Confirmed Requirements',
  'unclear-requirements': 'Unclear Requirements',
  'missing-requirements': 'Missing Requirements',
  'vague-terms': 'Vague Terms',
  'risk-analysis': 'Risk Analysis',
  'clarification-questions': 'Clarification Questions',
  'project-brief': 'Project Brief Editor',
  deliverables: 'Deliverables Checklist',
  'scope-comparison': 'Scope Comparison',
  settings: 'Settings',
};

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((rawLine, lineIdx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${lineIdx}`} className="h-1.5" />);
      return;
    }

    const isBullet = /^[-*•]\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;

    // Safely split **bold** and `code` tokens without raw HTML injection
    const tokens = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const inlineNodes = tokens.map((token, idx) => {
      if (token.startsWith('**') && token.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('`') && token.endsWith('`')) {
        return (
          <code
            key={idx}
            className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-slate-800 dark:text-blue-200"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    });

    if (isBullet) {
      elements.push(
        <div key={`ln-${lineIdx}`} className="flex items-start gap-2 pl-1">
          <span
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
            aria-hidden="true"
          />
          <span className="flex-1 leading-relaxed">{inlineNodes}</span>
        </div>
      );
    } else {
      elements.push(
        <p key={`ln-${lineIdx}`} className="leading-relaxed">
          {inlineNodes}
        </p>
      );
    }
  });

  return <div className="space-y-1">{elements}</div>;
}

export const ScopeGuideChat: React.FC = () => {
  const { currentView, activeProject } = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const workspaceContext = useMemo<ScopeGuideWorkspaceContext>(
    () => ({
      currentView: VIEW_LABELS[currentView] || currentView,
      projectName: activeProject?.name,
      confirmedCount: activeProject?.analysis.confirmedRequirements.length,
      unclearCount: activeProject?.analysis.unclearRequirements.length,
      missingCount: activeProject?.analysis.missingRequirements.length,
      deliverablesCount: activeProject?.deliverables.length,
      blockedDeliverablesCount: activeProject?.blockedDeliverables.length,
      dodStatus: activeProject?.workingBrief.definitionOfDone.status,
    }),
    [currentView, activeProject]
  );

  const contextualGreeting = useMemo(() => {
    const viewName = VIEW_LABELS[currentView] || 'Workspace';
    if (!activeProject) {
      return `Hi — I'm **Scope Guide**! You're on **${viewName}**. Ask me anything—even the simplest basics like *"What is a project brief?"* or *"How do I start?"*—and I'll explain in plain English.`;
    }
    return `Hi — I'm **Scope Guide**! You're viewing **${viewName}** for **${activeProject.name}** (**${activeProject.analysis.confirmedRequirements.length} Confirmed**, **${activeProject.analysis.unclearRequirements.length} Unclear**, **${activeProject.analysis.missingRequirements.length} Missing**). Ask me anything from beginner basics to advanced features!`;
  }, [currentView, activeProject]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [messages, isOpen, isSending, prefersReducedMotion]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch('/api/guide-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          workspaceContext,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error('Non-JSON or non-OK response from Scope Guide API');
      }

      const payload = await response.json();
      if (typeof payload?.reply !== 'string' || !payload.reply.trim()) {
        throw new Error('Empty reply from Scope Guide API');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: payload.reply.trim(),
        },
      ]);
    } catch {
      // Fast local knowledge fallback ensures instant, workspace-aware answers even offline or if a proxy returns HTML
      const fallbackReply = getLocalScopeGuideReply(trimmed, workspaceContext);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: fallbackReply,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div className="no-print fixed right-5 bottom-5 z-40 flex flex-col items-end">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.section
            key="scope-guide-panel"
            aria-label="Scope Guide Assistant"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[500px] max-h-[78vh] w-[374px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0F172A]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 bg-[#0B1220] px-4 py-3 text-white dark:border-b dark:border-slate-800 dark:bg-[#070B14]">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400">
                  <Compass className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold tracking-tight text-white">
                    Scope Guide
                  </h2>
                  <p className="truncate text-[11px] text-slate-400">
                    Viewing: {VIEW_LABELS[currentView] || 'Workspace'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                    className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Minimize Scope Guide"
                  aria-label="Minimize Scope Guide"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsDismissed(true);
                  }}
                  title="Dismiss Scope Guide for this session"
                  aria-label="Dismiss Scope Guide"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Active Project Context Strip */}
            {activeProject && (
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                  {activeProject.name}
                </span>
                <span className="shrink-0 font-mono text-slate-500 tabular-nums dark:text-slate-400">
                  {activeProject.deliverables.length} active ·{' '}
                  {activeProject.blockedDeliverables.length} blocked
                </span>
              </div>
            )}

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-xs text-slate-700 dark:text-slate-200">
              {/* Contextual Greeting */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
                {renderFormattedText(contextualGreeting)}
              </div>

              {/* Starter Question Chips */}
              {messages.length === 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Popular questions — click any to start
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STARTER_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={isSending}
                        onClick={() => sendMessage(q)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-blue-500/15 dark:hover:text-blue-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Conversation Messages */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[85%] rounded-xl rounded-br-sm bg-blue-600 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-white">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="max-w-[92%] rounded-xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-slate-700 shadow-2xs dark:border-slate-700/80 dark:bg-slate-800/75 dark:text-slate-200">
                      {renderFormattedText(msg.text)}
                    </div>
                  )}
                </div>
              ))}

              {isSending && (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>Answering with your project context...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0B1120]"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask anything — basics, quotes, PDF, or diffs..."
                disabled={isSending}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                aria-label="Send message"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-600"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.section>
        ) : (
          <motion.div
            key="scope-guide-trigger"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center overflow-hidden rounded-xl border border-slate-700/80 bg-[#0B1220] text-white shadow-lg dark:border-blue-500/40 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none"
            >
              <Compass className="h-4 w-4 text-blue-400" />
              <span>Scope Guide</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              aria-label="Dismiss Scope Guide"
              title="Dismiss Scope Guide"
              className="border-l border-slate-700/80 px-2 py-2.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
