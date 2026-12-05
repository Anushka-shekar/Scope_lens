import { getSeededMockProjects } from '../data/mockProjects';
import {
  AnalysisResult,
  BlockedDeliverableItem,
  BriefVersion,
  ClarificationQuestion,
  ConfirmedRequirement,
  CreateProjectInput,
  DefinitionOfDone,
  DeliverableItem,
  FollowUpChangeType,
  FollowUpDiffEntry,
  FollowUpDiffReport,
  MissingRequirement,
  ProjectBrief,
  ProjectBriefSection,
  ProjectStatus,
  RequirementClassification,
  RiskStatus,
  ScopeProject,
  ScopeRequirementSnapshot,
  ScopeRisk,
  UnclearRequirement,
  VagueTerm,
} from '../types/scope';
import {
  deduplicateConfirmedAndUnclear,
  guardDeliverablesStrictly,
  normalizeImpactCategory,
  normalizePriority,
  normalizeSeverity,
  verifyQuoteDeterministically,
} from '../utils/evidenceVerifier';

const PROJECTS_STORAGE_KEY = 'scopelens_evidence_projects_v2';

interface RawGeminiAnalyzePayload {
  confirmedRequirements?: Array<{
    code?: string;
    title?: string;
    description?: string;
    category?: string;
    priority?: string;
    source_quote?: string;
  }>;
  unclearRequirements?: Array<{
    code?: string;
    title?: string;
    description?: string;
    category?: string;
    impact?: string;
    ambiguityReason?: string;
    impactCategory?: string;
    clientAssumption?: string;
    builderReality?: string;
    source_quote?: string;
  }>;
  missingRequirements?: Array<{
    code?: string;
    title?: string;
    category?: string;
    importance?: string;
    rationale?: string;
    recommendedQuestion?: string;
  }>;
  vagueTerms?: Array<{
    term?: string;
    category?: string;
    severity?: string;
    contextQuote?: string;
    whyAmbiguous?: string;
    measurableAlternatives?: string[];
  }>;
  risks?: Array<{
    code?: string;
    title?: string;
    category?: string;
    severity?: string;
    likelihood?: string;
    rootCause?: string;
    linkedRequirementCodes?: string[];
    businessImpact?: string;
    mitigationStrategy?: string;
  }>;
  clarificationQuestions?: Array<{
    code?: string;
    topic?: string;
    priority?: string;
    question?: string;
    context?: string;
    linkedCodes?: string[];
  }>;
  confirmedDeliverables?: Array<{
    code?: string;
    title?: string;
    category?: string;
    priority?: string;
    linkedRequirementCodes?: string[];
  }>;
  blockedDeliverables?: Array<{
    code?: string;
    title?: string;
    blockedByCodes?: string[];
    blockingReason?: string;
  }>;
  definitionOfDone?: {
    status?: string;
    summary?: string;
    confirmedCriteria?: string[];
    missingCriteriaGaps?: string[];
  };
  briefSections?: Array<{
    heading?: string;
    content?: string;
    evidenceGuardrail?: string;
  }>;
}

interface RawGeminiDiffPayload {
  summary?: string;
  entries?: Array<{
    changeType?: string;
    title?: string;
    description?: string;
    beforeText?: string;
    afterText?: string;
    impactCategory?: string;
    source_quote?: string;
  }>;
}

async function callGeminiAnalyzeEndpoint(input: {
  rawRequest: string;
  projectName?: string;
  clientOrganization?: string;
  domain?: string;
}): Promise<{ payload: RawGeminiAnalyzePayload; model: string }> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const body = (await response.json().catch(() => ({}))) as {
    data?: RawGeminiAnalyzePayload;
    model?: string;
    error?: string;
  };

  if (!response.ok || !body.data) {
    throw new Error(
      body.error || 'Gemini scope analyzer request failed. Please verify your API key in Settings > Secrets.'
    );
  }

  return { payload: body.data, model: body.model || 'gemini-4-hydrogen' };
}

function hydrateValidatedAnalysis(
  rawText: string,
  payload: RawGeminiAnalyzePayload,
  meta: { name: string; clientOrganization: string; model: string }
): {
  analysis: AnalysisResult;
  brief: ProjectBrief;
  deliverables: DeliverableItem[];
  blockedDeliverables: BlockedDeliverableItem[];
} {
  const now = new Date().toISOString();

  // 1. Deterministic client-side substring offset verification for Confirmed & Unclear
  const rawConfirmed: ConfirmedRequirement[] = (payload.confirmedRequirements || []).map(
    (item, idx) => ({
      id: `req-c-${Date.now()}-${idx}`,
      code: item.code || `REQ-C${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Confirmed Requirement',
      description: item.description || '',
      category: item.category || 'Core Scope',
      priority: normalizePriority(item.priority),
      classification: RequirementClassification.CONFIRMED,
      evidence: verifyQuoteDeterministically(rawText, item.source_quote || ''),
    })
  );

  const rawUnclear: UnclearRequirement[] = (payload.unclearRequirements || []).map(
    (item, idx) => ({
      id: `req-u-${Date.now()}-${idx}`,
      code: item.code || `REQ-U${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Unclear Requirement',
      description: item.description || '',
      category: item.category || 'Ambiguity',
      impact: normalizePriority(item.impact),
      classification: RequirementClassification.UNCLEAR,
      ambiguityReason: item.ambiguityReason || 'Lacks concrete acceptance criteria.',
      impactCategory: normalizeImpactCategory(item.impactCategory),
      clientAssumption:
        item.clientAssumption || 'Assumes this capability is straightforward and included.',
      builderReality:
        item.builderReality || 'Requires explicit specification before estimating or building.',
      evidence: verifyQuoteDeterministically(rawText, item.source_quote || ''),
      resolved: false,
    })
  );

  // 2. Prevent duplicate full-sentence extraction across Confirmed & Unclear
  const { confirmed, unclear } = deduplicateConfirmedAndUnclear(rawText, rawConfirmed, rawUnclear);

  // 3. Missing requirements strictly keep evidence: null (never fabricate quotes)
  const missing: MissingRequirement[] = (payload.missingRequirements || []).map((item, idx) => ({
    id: `req-m-${Date.now()}-${idx}`,
    code: item.code || `REQ-M${String(idx + 1).padStart(2, '0')}`,
    title: item.title || 'Missing Decision',
    category: item.category || 'Operations & Architecture',
    importance: normalizePriority(item.importance),
    classification: RequirementClassification.MISSING,
    rationale: item.rationale || '',
    recommendedQuestion: item.recommendedQuestion || '',
    evidence: null,
    status: 'Open',
  }));

  // 4. Vague terms verified deterministically against rawText
  const validVagueCategories: VagueTerm['category'][] = [
    'Performance',
    'Design',
    'Architecture',
    'Timeline',
    'Integration',
    'Security',
  ];
  const vagueTerms: VagueTerm[] = (payload.vagueTerms || []).map((item, idx) => {
    const check = verifyQuoteDeterministically(rawText, item.term || '');
    const cat = validVagueCategories.find(
      (c) => c.toLowerCase() === (item.category || '').toLowerCase()
    );
    return {
      id: `vag-${Date.now()}-${idx}`,
      term: item.term || '',
      category: cat || 'Architecture',
      severity: normalizeSeverity(item.severity),
      contextQuote: item.contextQuote || check.quote || item.term || '',
      startOffset: check.startOffset,
      endOffset: check.endOffset,
      verified: check.verified,
      whyAmbiguous: item.whyAmbiguous || '',
      measurableAlternatives:
        Array.isArray(item.measurableAlternatives) && item.measurableAlternatives.length > 0
          ? item.measurableAlternatives
          : ['Define explicit, testable acceptance thresholds before sprint kickoff.'],
    };
  });

  // 5. Risks
  const validRiskCategories: ScopeRisk['category'][] = [
    'Scope Creep',
    'Technical',
    'Timeline',
    'Compliance',
    'Integration',
    'Commercial',
  ];
  const risks: ScopeRisk[] = (payload.risks || []).map((item, idx) => {
    const cat = validRiskCategories.find(
      (c) => c.toLowerCase() === (item.category || '').toLowerCase()
    );
    const likelihoodVal = (item.likelihood || '').toLowerCase();
    const likelihood: ScopeRisk['likelihood'] = likelihoodVal.includes('high')
      ? 'High'
      : likelihoodVal.includes('low')
        ? 'Low'
        : 'Medium';
    return {
      id: `rsk-${Date.now()}-${idx}`,
      code: item.code || `RSK-${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Scope Risk',
      category: cat || 'Scope Creep',
      severity: normalizeSeverity(item.severity),
      likelihood,
      rootCause: item.rootCause || '',
      linkedRequirementCodes: Array.isArray(item.linkedRequirementCodes)
        ? item.linkedRequirementCodes
        : [],
      businessImpact: item.businessImpact || '',
      mitigationStrategy: item.mitigationStrategy || '',
      status: RiskStatus.OPEN,
    };
  });

  // 6. Clarification Questions
  const validTopics: ClarificationQuestion['topic'][] = [
    'Product Scope',
    'Technical Architecture',
    'Security & Compliance',
    'Timeline & Budget',
    'UX & Design',
  ];
  const clarificationQuestions: ClarificationQuestion[] = (
    payload.clarificationQuestions || []
  ).map((item, idx) => {
    const topic = validTopics.find((t) => t.toLowerCase() === (item.topic || '').toLowerCase());
    return {
      id: `clq-${Date.now()}-${idx}`,
      code: item.code || `CLQ-${String(idx + 1).padStart(2, '0')}`,
      topic: topic || 'Product Scope',
      priority: normalizePriority(item.priority),
      question: item.question || '',
      context: item.context || '',
      linkedCodes: Array.isArray(item.linkedCodes) ? item.linkedCodes : [],
      clientAnswer: '',
      answered: false,
      selectedForExport: true,
    };
  });

  // 7. Compute deterministic quote verification rate across all quoted items
  const allQuoted = [...confirmed.map((c) => c.evidence), ...unclear.map((u) => u.evidence)];
  const verifiedCount = allQuoted.filter((e) => e.verified).length;
  const verificationRate =
    allQuoted.length > 0 ? Math.round((verifiedCount / allQuoted.length) * 100) : 100;

  // 8. Guarded Deliverables (strictly REQ-C* only, zero day estimates, zero invented roles)
  const rawDeliverables: DeliverableItem[] = (payload.confirmedDeliverables || []).map(
    (item, idx) => ({
      id: `del-${Date.now()}-${idx}`,
      code: item.code || `DEL-${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Confirmed Deliverable',
      category: item.category || 'Confirmed Scope',
      priority: normalizePriority(item.priority),
      linkedRequirementCodes: Array.isArray(item.linkedRequirementCodes)
        ? item.linkedRequirementCodes
        : [],
      completed: false,
    })
  );

  const rawBlocked: BlockedDeliverableItem[] = (payload.blockedDeliverables || []).map(
    (item, idx) => ({
      id: `blk-${Date.now()}-${idx}`,
      code: item.code || `BLK-${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Pending Client Confirmation Item',
      blockedByCodes: Array.isArray(item.blockedByCodes) ? item.blockedByCodes : [],
      blockingReason:
        item.blockingReason || 'Blocked pending client confirmation of unclear or missing scope.',
    })
  );

  const { deliverables, blockedDeliverables } = guardDeliverablesStrictly(
    confirmed,
    rawDeliverables,
    rawBlocked
  );

  // 9. Definition of Done
  const rawDod = payload.definitionOfDone;
  const confirmedCriteria = Array.isArray(rawDod?.confirmedCriteria)
    ? rawDod.confirmedCriteria.filter(Boolean)
    : [];
  const missingCriteriaGaps = Array.isArray(rawDod?.missingCriteriaGaps)
    ? rawDod.missingCriteriaGaps.filter(Boolean)
    : [
        'Supported browsers / devices and responsive breakpoints',
        'Measurable performance or latency thresholds',
        'UAT sign-off owner and acceptance defect criteria',
      ];
  const dodStatus: DefinitionOfDone['status'] =
    rawDod?.status === 'DEFINED' && confirmedCriteria.length > 0 ? 'DEFINED' : 'MISSING';

  const definitionOfDone: DefinitionOfDone = {
    status: dodStatus,
    summary:
      rawDod?.summary ||
      (dodStatus === 'MISSING'
        ? 'The client request omits measurable acceptance criteria. Must be defined before kickoff.'
        : 'Partial acceptance criteria derived strictly from confirmed client statements.'),
    confirmedCriteria,
    missingCriteriaGaps,
  };

  const briefSections: ProjectBriefSection[] =
    Array.isArray(payload.briefSections) && payload.briefSections.length > 0
      ? payload.briefSections.map((s, idx) => ({
          id: `sec-${Date.now()}-${idx}`,
          heading: s.heading || `Section ${idx + 1}`,
          content: s.content || '',
          evidenceGuardrail: s.evidenceGuardrail,
        }))
      : [
          {
            id: `sec-confirmed-${Date.now()}`,
            heading: 'Confirmed Functional Scope (Evidence-Backed)',
            content: confirmed.map((c, i) => `${i + 1}. ${c.title} (${c.code}): ${c.description}`).join('\n'),
            evidenceGuardrail: 'Derived exclusively from verbatim verified client statements.',
          },
          {
            id: `sec-unclear-${Date.now()}`,
            heading: 'Open Ambiguities & Expectation Traps',
            content: unclear
              .map((u) => `- ${u.code} (${u.impactCategory}): ${u.title} — ${u.ambiguityReason}`)
              .join('\n'),
          },
          {
            id: `sec-missing-${Date.now()}`,
            heading: 'Critical Missing Decisions Required Before Kickoff',
            content: missing.map((m) => `- ${m.code}: ${m.title} — ${m.rationale}`).join('\n'),
          },
        ];

  const brief: ProjectBrief = {
    title: `${meta.name} — Evidence-Based Project Brief`,
    subtitle: `Prepared for ${meta.clientOrganization} · Verified Baseline`,
    lastEditedAt: now,
    definitionOfDone,
    sections: briefSections,
  };

  const analysis: AnalysisResult = {
    analyzedAt: now,
    engineVersion: `Gemini Structured Analyzer (${meta.model})`,
    evidenceVerificationRate: verificationRate,
    confirmedRequirements: confirmed,
    unclearRequirements: unclear,
    missingRequirements: missing,
    vagueTerms,
    risks,
    clarificationQuestions,
  };

  return { analysis, brief, deliverables, blockedDeliverables };
}

function buildRequirementSnapshots(analysis: AnalysisResult): ScopeRequirementSnapshot[] {
  return [
    ...analysis.confirmedRequirements.map((r) => ({
      code: r.code,
      title: r.title,
      category: r.category,
      classification: RequirementClassification.CONFIRMED,
      priority: r.priority,
      evidenceSummary: r.evidence.verified
        ? `Verified quote at chars ${r.evidence.startOffset}–${r.evidence.endOffset}`
        : 'Unverified / paraphrased quote warning',
    })),
    ...analysis.unclearRequirements.map((r) => ({
      code: r.code,
      title: r.title,
      category: r.category,
      classification: r.resolved
        ? RequirementClassification.CONFIRMED
        : RequirementClassification.UNCLEAR,
      priority: r.impact,
      evidenceSummary: r.resolved
        ? `Clarified: ${r.clientResolutionNote || 'Client confirmed'}`
        : `${r.impactCategory} expectation gap: ${r.ambiguityReason}`,
    })),
    ...analysis.missingRequirements
      .filter((m) => m.status !== 'Out of Scope')
      .map((m) => ({
        code: m.code,
        title: m.title,
        category: m.category,
        classification: RequirementClassification.MISSING,
        priority: m.importance,
        evidenceSummary: 'No client quotation — missing information',
      })),
  ];
}

export const projectService = {
  async listProjects(): Promise<ScopeProject[]> {
    try {
      const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (!raw) {
        const seeded = getSeededMockProjects();
        localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as ScopeProject[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : getSeededMockProjects();
    } catch {
      return getSeededMockProjects();
    }
  },

  async saveAllProjects(projects: ScopeProject[]): Promise<void> {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  },

  async createProject(
    input: CreateProjectInput,
    ownerId: string,
    authorName: string
  ): Promise<ScopeProject> {
    const rawText = input.rawRequestText.trim();
    const { payload, model } = await callGeminiAnalyzeEndpoint({
      rawRequest: rawText,
      projectName: input.name.trim(),
      clientOrganization: input.clientOrganization.trim(),
      domain: input.domain.trim(),
    });

    const { analysis, brief, deliverables, blockedDeliverables } = hydrateValidatedAnalysis(
      rawText,
      payload,
      {
        name: input.name.trim(),
        clientOrganization: input.clientOrganization.trim(),
        model,
      }
    );

    const now = new Date().toISOString();
    const projectId = `proj-${Date.now()}`;

    const baselineVersion: BriefVersion = {
      id: `ver-${Date.now()}`,
      versionLabel: 'v1.0 — AI Evidence Baseline',
      createdAt: now,
      author: authorName,
      changeSummary: `Initial Gemini structured scope analysis (${analysis.evidenceVerificationRate}% quote verification).`,
      source: 'AI Baseline',
      briefSnapshot: JSON.parse(JSON.stringify(brief)),
      requirementSnapshots: buildRequirementSnapshots(analysis),
    };

    const newProject: ScopeProject = {
      id: projectId,
      ownerId,
      name: input.name.trim(),
      clientOrganization: input.clientOrganization.trim(),
      domain: input.domain.trim() || 'Software Engineering',
      targetTimeline: input.targetTimeline.trim() || 'Not stated in request',
      budgetIndication: input.budgetIndication.trim() || 'Not stated in request',
      status: ProjectStatus.ANALYZED,
      createdAt: now,
      updatedAt: now,
      originalRequest: {
        id: `req-${Date.now()}`,
        rawText,
        submittedAt: now,
        wordCount: rawText.split(/\s+/).filter(Boolean).length,
        characterCount: rawText.length,
        sourceChannel: input.sourceChannel,
      },
      originalAiAnalysis: JSON.parse(JSON.stringify(analysis)),
      analysis,
      originalAiBrief: JSON.parse(JSON.stringify(brief)),
      workingBrief: brief,
      briefVersions: [baselineVersion],
      deliverables,
      blockedDeliverables,
    };

    const existing = await this.listProjects();
    const updated = [newProject, ...existing];
    await this.saveAllProjects(updated);
    return newProject;
  },

  async updateProject(updatedProject: ScopeProject): Promise<ScopeProject> {
    const existing = await this.listProjects();
    const stamped: ScopeProject = {
      ...updatedProject,
      updatedAt: new Date().toISOString(),
    };
    const next = existing.map((p) => (p.id === stamped.id ? stamped : p));
    await this.saveAllProjects(next);
    return stamped;
  },

  async deleteProject(projectId: string): Promise<ScopeProject[]> {
    const existing = await this.listProjects();
    const next = existing.filter((p) => p.id !== projectId);
    await this.saveAllProjects(next);
    return next;
  },

  async saveBriefRevision(
    project: ScopeProject,
    nextBrief: ProjectBrief,
    changeSummary: string,
    authorName: string
  ): Promise<ScopeProject> {
    const now = new Date().toISOString();
    const nextVersionNumber = `v1.${project.briefVersions.length}`;

    const version: BriefVersion = {
      id: `ver-${Date.now()}`,
      versionLabel: `${nextVersionNumber} — ${changeSummary.slice(0, 36) || 'Working Revision'}`,
      createdAt: now,
      author: authorName,
      changeSummary: changeSummary.trim() || 'Updated project brief sections.',
      source: 'User Revision',
      briefSnapshot: JSON.parse(JSON.stringify({ ...nextBrief, lastEditedAt: now })),
      requirementSnapshots: buildRequirementSnapshots(project.analysis),
    };

    const updated: ScopeProject = {
      ...project,
      workingBrief: { ...nextBrief, lastEditedAt: now },
      briefVersions: [...project.briefVersions, version],
      updatedAt: now,
    };

    return this.updateProject(updated);
  },

  async reanalyzeProject(project: ScopeProject): Promise<ScopeProject> {
    const rawText = project.originalRequest.rawText;
    const { payload, model } = await callGeminiAnalyzeEndpoint({
      rawRequest: rawText,
      projectName: project.name,
      clientOrganization: project.clientOrganization,
      domain: project.domain,
    });

    const { analysis, brief, deliverables, blockedDeliverables } = hydrateValidatedAnalysis(
      rawText,
      payload,
      {
        name: project.name,
        clientOrganization: project.clientOrganization,
        model,
      }
    );

    const refreshed: ScopeProject = {
      ...project,
      originalAiAnalysis: JSON.parse(JSON.stringify(analysis)),
      analysis,
      originalAiBrief: JSON.parse(JSON.stringify(brief)),
      deliverables,
      blockedDeliverables,
      updatedAt: new Date().toISOString(),
    };
    return this.updateProject(refreshed);
  },

  async analyzeClientFollowUp(
    project: ScopeProject,
    followUpMessage: string,
    authorName: string
  ): Promise<{ project: ScopeProject; newVersionId: string }> {
    const cleanFollowUp = followUpMessage.trim();
    const v1Snapshots =
      project.briefVersions[0]?.requirementSnapshots || buildRequirementSnapshots(project.analysis);

    const response = await fetch('/api/diff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rawV1: project.originalRequest.rawText,
        v1Requirements: v1Snapshots,
        followUpMessage: cleanFollowUp,
      }),
    });

    const body = (await response.json().catch(() => ({}))) as {
      data?: RawGeminiDiffPayload;
      error?: string;
    };

    if (!response.ok || !body.data) {
      throw new Error(
        body.error || 'Failed to analyze client follow-up message via Gemini API.'
      );
    }

    const now = new Date().toISOString();
    const entries: FollowUpDiffEntry[] = (body.data.entries || []).map((item, idx) => {
      const rawType = (item.changeType || '').toUpperCase();
      const changeType: FollowUpChangeType =
        rawType === 'ADDED'
          ? 'ADDED'
          : rawType === 'MODIFIED'
            ? 'MODIFIED'
            : 'NEW_AMBIGUITY';
      return {
        id: `diff-${Date.now()}-${idx}`,
        changeType,
        title: item.title || 'Follow-Up Change',
        description: item.description || '',
        beforeText: item.beforeText || '',
        afterText: item.afterText || '',
        impactCategory: normalizeImpactCategory(item.impactCategory),
        evidence: verifyQuoteDeterministically(cleanFollowUp, item.source_quote || ''),
      };
    });

    const followUpDiff: FollowUpDiffReport = {
      followUpText: cleanFollowUp,
      summary: body.data.summary || 'Scope changes extracted from client follow-up message.',
      createdAt: now,
      entries,
    };

    // Build updated requirement snapshots reflecting ADDED / MODIFIED / NEW_AMBIGUITY items
    const nextSnapshots: ScopeRequirementSnapshot[] = [...v1Snapshots];
    let addedIdx = project.analysis.confirmedRequirements.length + 1;
    let unclearIdx = project.analysis.unclearRequirements.length + 1;

    entries.forEach((entry) => {
      if (entry.changeType === 'ADDED') {
        nextSnapshots.push({
          code: `REQ-C${String(addedIdx++).padStart(2, '0')}`,
          title: entry.title,
          category: entry.impactCategory,
          classification: RequirementClassification.CONFIRMED,
          priority: normalizePriority('High'),
          evidenceSummary: entry.evidence.verified
            ? `Follow-up verified quote at chars ${entry.evidence.startOffset}–${entry.evidence.endOffset}`
            : `Follow-up addition: ${entry.afterText}`,
        });
      } else if (entry.changeType === 'NEW_AMBIGUITY') {
        nextSnapshots.push({
          code: `REQ-U${String(unclearIdx++).padStart(2, '0')}`,
          title: entry.title,
          category: entry.impactCategory,
          classification: RequirementClassification.UNCLEAR,
          priority: normalizePriority('High'),
          evidenceSummary: `New ambiguity in follow-up: ${entry.description}`,
        });
      } else if (entry.changeType === 'MODIFIED') {
        // Attempt to update matching snapshot or append modified record
        const matchIdx = nextSnapshots.findIndex(
          (s) =>
            entry.title.toLowerCase().includes(s.title.toLowerCase().slice(0, 14)) ||
            s.title.toLowerCase().includes(entry.title.toLowerCase().slice(0, 14))
        );
        if (matchIdx >= 0) {
          nextSnapshots[matchIdx] = {
            ...nextSnapshots[matchIdx],
            title: entry.title,
            classification: RequirementClassification.CONFIRMED,
            evidenceSummary: `Modified in follow-up: ${entry.afterText || entry.description}`,
          };
        } else {
          nextSnapshots.push({
            code: `REQ-C${String(addedIdx++).padStart(2, '0')}`,
            title: entry.title,
            category: entry.impactCategory,
            classification: RequirementClassification.CONFIRMED,
            priority: normalizePriority('High'),
            evidenceSummary: `Modified scope: ${entry.afterText || entry.description}`,
          });
        }
      }
    });

    const nextVerIndex = project.briefVersions.length;
    const versionId = `ver-fu-${Date.now()}`;
    const newVersion: BriefVersion = {
      id: versionId,
      versionLabel: `v1.${nextVerIndex} — Client Follow-Up Diff`,
      createdAt: now,
      author: authorName,
      changeSummary: followUpDiff.summary,
      source: 'Client Follow-Up',
      briefSnapshot: JSON.parse(JSON.stringify(project.workingBrief)),
      requirementSnapshots: nextSnapshots,
      followUpDiff,
    };

    const updatedProject = await this.updateProject({
      ...project,
      briefVersions: [...project.briefVersions, newVersion],
      updatedAt: now,
    });

    return { project: updatedProject, newVersionId: versionId };
  },

  async resetDemoWorkspace(): Promise<ScopeProject[]> {
    const seeded = getSeededMockProjects();
    await this.saveAllProjects(seeded);
    return seeded;
  },
};
