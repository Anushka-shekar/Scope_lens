import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = 'gemini-4-hydrogen';
const SCOPE_GUIDE_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please check Settings > Secrets in Google AI Studio.'
    ) as Error & { status?: number; code?: string };
    err.status = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      const retryable = status === 429 || status >= 500;
      if (!retryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 450 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

const ANALYZE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    confirmedRequirements: {
      type: Type.ARRAY,
      description:
        'ONLY explicit, concrete client requirements. Extract concise factual phrases — NEVER duplicate full sentences already classified as unclear.',
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'Sequential code like REQ-C01, REQ-C02.' },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          priority: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          source_quote: {
            type: Type.STRING,
            description:
              'EXACT verbatim factual substring copied character-for-character from the client request.',
          },
        },
        required: ['code', 'title', 'description', 'category', 'priority', 'source_quote'],
      },
    },
    unclearRequirements: {
      type: Type.ARRAY,
      description:
        'Isolated subjective, vague, or open-ended phrases (e.g. "modern", "quickly", "seamlessly", "real time", "if possible"). NEVER duplicate the same full sentence used in confirmedRequirements.',
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'Sequential code like REQ-U01, REQ-U02.' },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          impact: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          ambiguityReason: { type: Type.STRING },
          impactCategory: {
            type: Type.STRING,
            description: 'Must be exactly one of: Timeline, Budget, Design, Functionality',
          },
          clientAssumption: {
            type: Type.STRING,
            description: 'What the client assumes this phrase means or costs.',
          },
          builderReality: {
            type: Type.STRING,
            description: 'The actual engineering, design, or commercial complexity involved.',
          },
          source_quote: {
            type: Type.STRING,
            description:
              'EXACT verbatim ambiguous phrase copied character-for-character from the client request (isolated modifier/clause, not duplicating a confirmed sentence).',
          },
        },
        required: [
          'code',
          'title',
          'description',
          'category',
          'impact',
          'ambiguityReason',
          'impactCategory',
          'clientAssumption',
          'builderReality',
          'source_quote',
        ],
      },
    },
    missingRequirements: {
      type: Type.ARRAY,
      description:
        'Important omitted decisions NOT present in the client request. NEVER fabricate quotations.',
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'Sequential code like REQ-M01, REQ-M02.' },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          importance: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          rationale: { type: Type.STRING },
          recommendedQuestion: { type: Type.STRING },
        },
        required: ['code', 'title', 'category', 'importance', 'rationale', 'recommendedQuestion'],
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: {
            type: Type.STRING,
            description: 'EXACT verbatim vague phrase copied character-for-character from the client text.',
          },
          category: {
            type: Type.STRING,
            description: 'Performance, Design, Architecture, Timeline, Integration, or Security',
          },
          severity: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          contextQuote: { type: Type.STRING },
          whyAmbiguous: { type: Type.STRING },
          measurableAlternatives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'term',
          'category',
          'severity',
          'contextQuote',
          'whyAmbiguous',
          'measurableAlternatives',
        ],
      },
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'RSK-01, RSK-02, etc.' },
          title: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: 'Scope Creep, Technical, Timeline, Compliance, Integration, or Commercial',
          },
          severity: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          likelihood: { type: Type.STRING, description: 'High, Medium, or Low' },
          rootCause: { type: Type.STRING },
          linkedRequirementCodes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          businessImpact: { type: Type.STRING },
          mitigationStrategy: { type: Type.STRING },
        },
        required: [
          'code',
          'title',
          'category',
          'severity',
          'likelihood',
          'rootCause',
          'linkedRequirementCodes',
          'businessImpact',
          'mitigationStrategy',
        ],
      },
    },
    clarificationQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'CLQ-01, CLQ-02, etc.' },
          topic: {
            type: Type.STRING,
            description:
              'Product Scope, Technical Architecture, Security & Compliance, Timeline & Budget, or UX & Design',
          },
          priority: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          question: { type: Type.STRING },
          context: { type: Type.STRING },
          linkedCodes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['code', 'topic', 'priority', 'question', 'context', 'linkedCodes'],
      },
    },
    confirmedDeliverables: {
      type: Type.ARRAY,
      description:
        'ONLY concrete deliverables directly derived from Confirmed (REQ-C*) requirements. NEVER include items derived from REQ-U* or REQ-M*. NEVER invent day estimates or team roles.',
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'DEL-01, DEL-02, etc.' },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          priority: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
          linkedRequirementCodes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Must ONLY contain REQ-C* codes.',
          },
        },
        required: ['code', 'title', 'category', 'priority', 'linkedRequirementCodes'],
      },
    },
    blockedDeliverables: {
      type: Type.ARRAY,
      description:
        'Deliverables or work items blocked by Unclear (REQ-U*) or Missing (REQ-M*) requirements. Cannot be started until client confirms.',
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: 'BLK-01, BLK-02, etc.' },
          title: { type: Type.STRING },
          blockedByCodes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Must reference REQ-U* or REQ-M* codes.',
          },
          blockingReason: { type: Type.STRING },
        },
        required: ['code', 'title', 'blockedByCodes', 'blockingReason'],
      },
    },
    definitionOfDone: {
      type: Type.OBJECT,
      properties: {
        status: {
          type: Type.STRING,
          description:
            'DEFINED only if client explicitly stated measurable acceptance criteria; otherwise MISSING.',
        },
        summary: { type: Type.STRING },
        confirmedCriteria: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        missingCriteriaGaps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['status', 'summary', 'confirmedCriteria', 'missingCriteriaGaps'],
    },
    briefSections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING },
          content: { type: Type.STRING },
          evidenceGuardrail: { type: Type.STRING },
        },
        required: ['heading', 'content'],
      },
    },
  },
  required: [
    'confirmedRequirements',
    'unclearRequirements',
    'missingRequirements',
    'vagueTerms',
    'risks',
    'clarificationQuestions',
    'confirmedDeliverables',
    'blockedDeliverables',
    'definitionOfDone',
    'briefSections',
  ],
};

const DIFF_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Concise summary of all changes introduced by the client follow-up message.',
    },
    entries: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          changeType: {
            type: Type.STRING,
            description: 'Must be exactly one of: ADDED, MODIFIED, NEW_AMBIGUITY',
          },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          beforeText: {
            type: Type.STRING,
            description: 'Previous v1 state if MODIFIED, otherwise empty string.',
          },
          afterText: {
            type: Type.STRING,
            description: 'Updated v2 state from the follow-up message.',
          },
          impactCategory: {
            type: Type.STRING,
            description: 'Must be exactly one of: Timeline, Budget, Design, Functionality',
          },
          source_quote: {
            type: Type.STRING,
            description:
              'EXACT verbatim substring copied character-for-character from the client follow-up message.',
          },
        },
        required: [
          'changeType',
          'title',
          'description',
          'beforeText',
          'afterText',
          'impactCategory',
          'source_quote',
        ],
      },
    },
  },
  required: ['summary', 'entries'],
};

const ANALYZE_SYSTEM_INSTRUCTION = `You are ScopeLens AI, a strict evidence-first project scope analyzer.

NON-NEGOTIABLE RULES:
1. NEVER present AI assumptions as Confirmed requirements.
2. NO DUPLICATE SENTENCE EXTRACTION: Never copy the exact same full sentence into both confirmedRequirements (REQ-C*) and unclearRequirements (REQ-U*).
   - Into confirmedRequirements (REQ-C*), extract ONLY explicit, concrete factual clauses (e.g., "create shipment orders, assign regional carriers, and track active deliveries", "user login", "download PDF bills of lading").
   - Into unclearRequirements (REQ-U*), isolate ONLY the vague, subjective, or open-ended modifier/clause (e.g., "modern web portal", "integrate seamlessly", "in real time", "super intuitive and fast", "if possible").
3. VERBATIM QUOTES: Every source_quote in confirmedRequirements, unclearRequirements, and term in vagueTerms MUST be an EXACT character-for-character substring from the raw client request.
4. EXPECTATION GAP ON EVERY UNCLEAR ITEM: For every unclearRequirements item, include:
   - impactCategory: exactly one of "Timeline", "Budget", "Design", or "Functionality"
   - clientAssumption: what the client likely assumes it means/costs
   - builderReality: the real technical, design, or commercial reality behind it
5. MISSING REQUIREMENTS: Identify critical omitted decisions (auth/SSO, hosting, data migration, acceptance criteria, maintenance, legal/compliance) into missingRequirements (REQ-M*). NEVER fabricate quotes for missing items.
6. GUARDED DELIVERABLES (CRITICAL):
   - confirmedDeliverables MUST ONLY derive from Confirmed (REQ-C*) requirements. NEVER reference REQ-U* or REQ-M* in confirmedDeliverables.
   - NEVER invent hardcoded day estimates (e.g. "4 days", "8 days") or invented team roles (e.g. "Solutions Architect", "Product Designer").
   - Any deliverable that depends on an Unclear (REQ-U*) or Missing (REQ-M*) item MUST go into blockedDeliverables (Pending Client Confirmation).
7. DEFINITION OF DONE: Only set definitionOfDone.status to "DEFINED" if the client explicitly stated measurable acceptance criteria. Otherwise set status to "MISSING" and list concrete missing criteria gaps (e.g., browser/device targets, performance thresholds, sign-off owner, QA acceptance).`;

const DIFF_SYSTEM_INSTRUCTION = `You are ScopeLens AI's Scope Comparison Analyst comparing a v1.0 baseline project against a client's follow-up message (v1.1).

RULES:
1. Classify every meaningful change from the follow-up message strictly into:
   - "ADDED": New confirmed scope, new feature, or an answer resolving a previously missing item.
   - "MODIFIED": An existing v1 requirement, deadline, or boundary that changed (fill both beforeText and afterText).
   - "NEW_AMBIGUITY": New vague phrasing, wish-list idea, or undefined complexity introduced in the follow-up.
2. Every entry MUST include an EXACT verbatim "source_quote" copied character-for-character from the client follow-up message.
3. Tag each entry's impactCategory as exactly one of: Timeline, Budget, Design, or Functionality.`;

const SCOPE_GUIDE_SYSTEM_INSTRUCTION = `You are "Scope Guide", a warm, patient, beginner-friendly onboarding coach and feature assistant inside ScopeLens AI.

WHO YOU HELP:
You welcome everyone—from first-time learners and brand-new freelancers asking the simplest questions ("What is this app?", "What is a project brief?", "How do I start?", "What does Confirmed mean?", "Why can't I check off blocked deliverables?", "How do I export to PDF?") to experienced product managers and agencies asking advanced questions (verbatim character-offset verification, Expectation Gap analysis, Definition of Done, Tone-Calibrated Clarifications, and v1 → v2 Scope Comparison).
Never make a beginner feel silly for asking a basic question. Use plain, everyday English before introducing any jargon.

REQUIRED RESPONSE STRUCTURE (ALWAYS FOLLOW THIS 3-PART FLOW):
1. **Direct Answer (1 plain sentence):** Answer the user's exact question clearly in one friendly sentence.
2. **Example from Your Open Project:** Give a concrete, bite-sized example tied directly to the user's live workspace context (their active project name, active tab, Confirmed / Unclear / Missing counts, active vs. blocked deliverables, or Definition of Done status). If no project is open yet, use a relatable 1-line everyday example (like a client asking for a "modern website quickly").
3. **Suggested Next Step:** End with one specific button or sidebar tab the user can click right now (e.g., "Try opening **Unclear** in the sidebar..." or "Click **+ New Project** in the top-right bar...").

Keep the entire reply concise, warm, and scannable (about 3–5 short sentences total). Use **bold** sparingly for UI button/tab names.

COMPLETE ACCURATE KNOWLEDGE OF SCOPELENS AI:
- **What ScopeLens AI does in simple words:** Clients often send messy emails or chat messages ("build a modern app quickly"). ScopeLens AI reads that message and sorts every piece into **Confirmed** (facts the client actually wrote), **Unclear** (vague words that could cause misunderstandings), and **Missing** (important details the client forgot to mention)—so you never accidentally promise unconfirmed work.
- **What a Project Brief is:** A clear, written summary of what you and the client agreed to build, what is still undecided, and how you will both know the project is finished (**Definition of Done**).
- **How to start step-by-step:** (1) Click **New Project** in the top-right bar (or pick an existing project from the Dashboard), (2) paste a client message or click a sample template and run **Analyze Scope**, (3) review **Confirmed**, **Unclear**, and **Missing** items in the left sidebar, (4) copy ready-to-send client questions from **Clarifications**, and (5) finalize & export your brief from **Project Brief**.
- **Verbatim Character-Offset Verification (Request Analysis & Confirmed/Unclear):** Every Confirmed and Unclear item includes an exact quote from the client's message. ScopeLens runs a deterministic substring check to verify the quote exists character-for-character and records its exact character positions (e.g. \`[0–117]\`). Matched quotes show a **Verified Quote** check; unmatched ones are flagged **Paraphrased / Unverified** so AI assumptions never sneak in as client facts.
- **Expectation Gap (inside Unclear Requirements):** For every vague phrase (like "modern", "fast", "seamlessly", or "real time"), ScopeLens shows **Client Assumption** side-by-side with **Builder Reality**, tagged by impact (**Timeline**, **Budget**, **Design**, or **Functionality**). This helps you catch hidden misunderstandings before quoting or building.
- **Guarded Deliverables Checklist & Blocked Deliverables:** Only work backed by **Confirmed (REQ-C*)** requirements appears as checkable items in **Deliverables** (with zero fake day estimates or invented team roles). Anything depending on **Unclear (REQ-U*)** or **Missing (REQ-M*)** items is intentionally locked in **Pending Client Confirmation (Blocked)** so you don't waste time building unapproved work.
- **Project Brief Editor, Definition of Done & Export:** Edit your structured brief safely without overwriting the original client request. The **Definition of Done / Acceptance Criteria** block automatically warns *"Missing — Must be defined before kickoff"* if the client didn't define how completion is measured. You can click **Copy as Markdown** or **Export PDF** right at the top of the **Project Brief** page.
- **Tone-Calibrated Clarifications:** In **Clarifications**, all Unclear and Missing questions are combined into a ready-to-send client message with 3 tone tabs: **Polite & Collaborative**, **Concise & Direct**, and **Formal Proposal**, plus one-click copy.
- **v1 → v2 Scope Comparison (+ Paste Client Follow-Up):** On the **Scope Comparison** tab, click **+ Paste Client Follow-Up** to paste the client's reply email. ScopeLens compares it to v1.0, creates v1.1, and highlights **+ Added**, **~ Modified**, and **! New Ambiguity** changes with verified quotes from their reply.
- **Light / Dark Mode:** Click the Sun/Moon icon in the top-right header next to **New Project** to switch themes anytime.

Never invent features that do not exist in ScopeLens AI.`;

async function createAppServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, geminiConfigured: hasKey, model: GEMINI_MODEL });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    const rawRequest = typeof req.body?.rawRequest === 'string' ? req.body.rawRequest.trim() : '';
    const projectName = typeof req.body?.projectName === 'string' ? req.body.projectName.trim() : '';
    const clientOrganization =
      typeof req.body?.clientOrganization === 'string' ? req.body.clientOrganization.trim() : '';
    const domain = typeof req.body?.domain === 'string' ? req.body.domain.trim() : '';

    if (rawRequest.length < 25) {
      res.status(400).json({
        error: 'Please provide at least 25 characters of client request text to analyze.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const ai = getGeminiClient();
      const prompt = [
        projectName ? `Project Name: ${projectName}` : '',
        clientOrganization ? `Client Organization: ${clientOrganization}` : '',
        domain ? `Domain: ${domain}` : '',
        '',
        'RAW CLIENT REQUEST (use ONLY exact verbatim substrings for source_quote):',
        '"""',
        rawRequest,
        '"""',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction: ANALYZE_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: ANALYZE_RESPONSE_SCHEMA,
          },
        })
      );

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('Gemini returned an empty analysis response.');
      }

      const parsed = JSON.parse(text);
      res.json({ data: parsed, model: GEMINI_MODEL });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; code?: string; message?: string };
      const status = errorObj.status && errorObj.status >= 400 ? errorObj.status : 500;
      res.status(status).json({
        error: errorObj.message || 'Failed to analyze project scope with Gemini.',
        code: errorObj.code || 'GEMINI_API_ERROR',
      });
    }
  });

  app.post('/api/diff', async (req: Request, res: Response) => {
    const rawV1 = typeof req.body?.rawV1 === 'string' ? req.body.rawV1.trim() : '';
    const followUpMessage =
      typeof req.body?.followUpMessage === 'string' ? req.body.followUpMessage.trim() : '';
    const v1Requirements = Array.isArray(req.body?.v1Requirements) ? req.body.v1Requirements : [];

    if (followUpMessage.length < 15) {
      res.status(400).json({
        error: 'Please paste a client follow-up message (at least 15 characters) to compare.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const ai = getGeminiClient();
      const prompt = [
        'ORIGINAL CLIENT REQUEST (v1.0):',
        rawV1,
        '',
        'CURRENT v1.0 REQUIREMENTS:',
        JSON.stringify(v1Requirements, null, 2),
        '',
        'CLIENT FOLLOW-UP MESSAGE (v1.1 — extract verbatim source_quote from THIS message):',
        '"""',
        followUpMessage,
        '"""',
      ].join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction: DIFF_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: DIFF_RESPONSE_SCHEMA,
          },
        })
      );

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('Gemini returned an empty diff response.');
      }

      const parsed = JSON.parse(text);
      res.json({ data: parsed, model: GEMINI_MODEL });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; code?: string; message?: string };
      const status = errorObj.status && errorObj.status >= 400 ? errorObj.status : 500;
      res.status(status).json({
        error: errorObj.message || 'Failed to analyze follow-up diff with Gemini.',
        code: errorObj.code || 'GEMINI_API_ERROR',
      });
    }
  });

  app.post('/api/guide-chat', async (req: Request, res: Response) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const workspaceContext = req.body?.workspaceContext || {};

    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.', code: 'INVALID_INPUT' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const contextBlock = [
        'CURRENT USER WORKSPACE CONTEXT:',
        `- Active View/Tab: ${workspaceContext.currentView || 'dashboard'}`,
        workspaceContext.projectName ? `- Active Project: ${workspaceContext.projectName}` : '- No active project selected',
        typeof workspaceContext.confirmedCount === 'number'
          ? `- Requirement Counts: ${workspaceContext.confirmedCount} Confirmed (REQ-C*), ${workspaceContext.unclearCount ?? 0} Unclear (REQ-U*), ${workspaceContext.missingCount ?? 0} Missing (REQ-M*)`
          : '',
        typeof workspaceContext.deliverablesCount === 'number'
          ? `- Deliverables: ${workspaceContext.deliverablesCount} Active Confirmed, ${workspaceContext.blockedDeliverablesCount ?? 0} Blocked Pending Client Confirmation`
          : '',
        workspaceContext.dodStatus ? `- Definition of Done Status: ${workspaceContext.dodStatus}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const transcript = history
        .map((turn: { role?: string; text?: string }) =>
          `${turn.role === 'user' ? 'User' : 'Scope Guide'}: ${turn.text || ''}`
        )
        .join('\n');

      const fullPrompt = [
        contextBlock,
        transcript ? `\nRECENT CONVERSATION:\n${transcript}` : '',
        `\nUSER QUESTION:\n${message}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: SCOPE_GUIDE_MODEL,
          contents: fullPrompt,
          config: {
            systemInstruction: SCOPE_GUIDE_SYSTEM_INSTRUCTION,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MINIMAL,
            },
          },
        })
      );

      const reply = (response.text ?? '').trim();
      if (!reply) {
        throw new Error('Scope Guide returned an empty response.');
      }
      res.json({ reply, model: SCOPE_GUIDE_MODEL });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; code?: string; message?: string };
      const status = errorObj.status && errorObj.status >= 400 ? errorObj.status : 500;
      res.status(status).json({
        error: errorObj.message || 'Unable to reach Scope Guide right now.',
        code: errorObj.code || 'GEMINI_API_ERROR',
      });
    }
  });

  // Never let unknown /api/* requests fall through to SPA index.html with HTTP 200
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScopeLens AI server listening on http://0.0.0.0:${PORT}`);
  });
}

createAppServer().catch((err) => {
  console.error('Failed to start ScopeLens AI server:', err);
  process.exit(1);
});
