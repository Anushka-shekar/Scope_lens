import {
  BlockedDeliverableItem,
  ClarificationToneMode,
  ConfirmedRequirement,
  DeliverableItem,
  EvidenceCitation,
  ExpectationGapImpact,
  PriorityLevel,
  ProjectBrief,
  RiskSeverity,
  ScopeProject,
  UnclearRequirement,
} from '../types/scope';

/**
 * Deterministic client-side substring offset verifier.
 * Verifies exact character-for-character match first, then case-insensitive fallback.
 * Never fabricates offsets when a quote is not present in rawText.
 */
export function verifyQuoteDeterministically(
  rawText: string,
  quote: string
): EvidenceCitation {
  const cleanQuote = (quote || '').trim();
  if (!cleanQuote || !rawText) {
    return { quote: cleanQuote, startOffset: -1, endOffset: -1, verified: false };
  }

  const exactIdx = rawText.indexOf(cleanQuote);
  if (exactIdx !== -1) {
    return {
      quote: rawText.slice(exactIdx, exactIdx + cleanQuote.length),
      startOffset: exactIdx,
      endOffset: exactIdx + cleanQuote.length,
      verified: true,
    };
  }

  const lowerIdx = rawText.toLowerCase().indexOf(cleanQuote.toLowerCase());
  if (lowerIdx !== -1) {
    const exactSlice = rawText.slice(lowerIdx, lowerIdx + cleanQuote.length);
    return {
      quote: exactSlice,
      startOffset: lowerIdx,
      endOffset: lowerIdx + cleanQuote.length,
      verified: true,
    };
  }

  return {
    quote: cleanQuote,
    startOffset: -1,
    endOffset: -1,
    verified: false,
  };
}

/**
 * Ensures the exact same full sentence is never duplicated in both Confirmed and Unclear.
 * If an unclear quote is identical to a confirmed quote, attempts to isolate its vague modifier
 * or skips the duplicate span.
 */
export function deduplicateConfirmedAndUnclear(
  rawText: string,
  confirmed: ConfirmedRequirement[],
  unclear: UnclearRequirement[]
): { confirmed: ConfirmedRequirement[]; unclear: UnclearRequirement[] } {
  const confirmedQuoteSet = new Set(
    confirmed.map((c) => c.evidence.quote.trim().toLowerCase()).filter(Boolean)
  );

  const vaguePhraseRegex =
    /\b(modern[^.,;]*|quickly|asap|integrate seamlessly|seamlessly|in real time|real-time|super intuitive and fast|super intuitive|enterprise-grade and scalable|scalable|if possible|if feasible|maybe[^.,;]*|best-in-class[^.,;]*|zero downtime[^.,;]*|fully compliant[^.,;]*|super secure|never drop|user-friendly|lightweight[^.,;]*)\b/i;

  const refinedUnclear: UnclearRequirement[] = [];
  const seenUnclearQuotes = new Set<string>();

  for (const item of unclear) {
    let nextQuote = item.evidence.quote.trim();
    const norm = nextQuote.toLowerCase();

    if (confirmedQuoteSet.has(norm)) {
      const match = vaguePhraseRegex.exec(nextQuote);
      if (match && match[0]) {
        nextQuote = match[0].trim();
      } else {
        // Exact duplicate full sentence with no isolated vague phrase: skip duplicate
        continue;
      }
    }

    const finalNorm = nextQuote.toLowerCase();
    if (seenUnclearQuotes.has(finalNorm)) continue;
    seenUnclearQuotes.add(finalNorm);

    const verifiedEvidence = verifyQuoteDeterministically(rawText, nextQuote);
    refinedUnclear.push({
      ...item,
      evidence: verifiedEvidence,
    });
  }

  // Re-index sequential codes cleanly
  const indexedConfirmed = confirmed.map((c, idx) => ({
    ...c,
    code: `REQ-C${String(idx + 1).padStart(2, '0')}`,
  }));

  const indexedUnclear = refinedUnclear.map((u, idx) => ({
    ...u,
    code: `REQ-U${String(idx + 1).padStart(2, '0')}`,
  }));

  return { confirmed: indexedConfirmed, unclear: indexedUnclear };
}

/**
 * Strictly guards Deliverables:
 * - Active deliverables MUST ONLY reference valid Confirmed (REQ-C*) requirement codes.
 * - Any deliverable referencing REQ-U* or REQ-M* (or lacking a valid REQ-C* code) is moved
 *   into blockedDeliverables ("Pending Client Confirmation (Blocked)").
 */
export function guardDeliverablesStrictly(
  confirmed: ConfirmedRequirement[],
  candidateDeliverables: DeliverableItem[],
  candidateBlocked: BlockedDeliverableItem[]
): { deliverables: DeliverableItem[]; blockedDeliverables: BlockedDeliverableItem[] } {
  const validConfirmedCodes = new Set(confirmed.map((c) => c.code));

  const guardedActive: DeliverableItem[] = [];
  const guardedBlocked: BlockedDeliverableItem[] = [...candidateBlocked];

  for (const item of candidateDeliverables) {
    const hasBlockedRef = item.linkedRequirementCodes.some(
      (code) => code.startsWith('REQ-U') || code.startsWith('REQ-M')
    );
    const confirmedRefs = item.linkedRequirementCodes.filter((code) =>
      validConfirmedCodes.has(code)
    );

    if (hasBlockedRef || confirmedRefs.length === 0) {
      guardedBlocked.push({
        id: `blk-auto-${item.id}`,
        code: `BLK-${String(guardedBlocked.length + 1).padStart(2, '0')}`,
        title: item.title,
        blockedByCodes: item.linkedRequirementCodes.filter(
          (code) => code.startsWith('REQ-U') || code.startsWith('REQ-M')
        ),
        blockingReason:
          'Depends on unclear or missing client decisions. Cannot enter active deliverables until confirmed.',
      });
    } else {
      guardedActive.push({
        ...item,
        code: `DEL-${String(guardedActive.length + 1).padStart(2, '0')}`,
        linkedRequirementCodes: confirmedRefs,
      });
    }
  }

  const reindexedBlocked = guardedBlocked.map((b, idx) => ({
    ...b,
    code: `BLK-${String(idx + 1).padStart(2, '0')}`,
  }));

  return { deliverables: guardedActive, blockedDeliverables: reindexedBlocked };
}

export function normalizePriority(raw?: string): PriorityLevel {
  const val = (raw || '').toLowerCase();
  if (val.includes('crit')) return PriorityLevel.CRITICAL;
  if (val.includes('high')) return PriorityLevel.HIGH;
  if (val.includes('low')) return PriorityLevel.LOW;
  return PriorityLevel.MEDIUM;
}

export function normalizeSeverity(raw?: string): RiskSeverity {
  const val = (raw || '').toLowerCase();
  if (val.includes('crit')) return RiskSeverity.CRITICAL;
  if (val.includes('high')) return RiskSeverity.HIGH;
  if (val.includes('low')) return RiskSeverity.LOW;
  return RiskSeverity.MEDIUM;
}

export function normalizeImpactCategory(raw?: string): ExpectationGapImpact {
  const val = (raw || '').toLowerCase();
  if (val.includes('time') || val.includes('sched') || val.includes('dead')) return 'Timeline';
  if (val.includes('budg') || val.includes('cost') || val.includes('pric')) return 'Budget';
  if (val.includes('desig') || val.includes('ui') || val.includes('ux')) return 'Design';
  return 'Functionality';
}

/**
 * Formats all Unclear (REQ-U*) and Missing (REQ-M*) items plus Clarification Questions
 * into a ready-to-send client message calibrated to 3 selectable tones.
 */
export function buildToneCalibratedEmail(
  project: ScopeProject,
  tone: ClarificationToneMode
): { subject: string; body: string } {
  const unclearItems = project.analysis.unclearRequirements.filter((u) => !u.resolved);
  const missingItems = project.analysis.missingRequirements.filter(
    (m) => m.status !== 'Out of Scope'
  );
  const openQuestions = project.analysis.clarificationQuestions.filter((q) => !q.answered);

  const combinedLines: string[] = [];

  if (openQuestions.length > 0) {
    openQuestions.forEach((q, idx) => {
      combinedLines.push(
        `${idx + 1}. ${q.question}${q.linkedCodes.length ? ` (${q.linkedCodes.join(', ')})` : ''}`
      );
    });
  } else {
    let n = 1;
    unclearItems.forEach((u) => {
      combinedLines.push(
        `${n++}. Regarding "${u.evidence.quote}" (${u.code} · ${u.impactCategory}): ${u.ambiguityReason}`
      );
    });
    missingItems.forEach((m) => {
      combinedLines.push(`${n++}. ${m.recommendedQuestion} (${m.code})`);
    });
  }

  const questionBlock =
    combinedLines.length > 0
      ? combinedLines.join('\n')
      : 'All currently identified scope items are clarified. Please confirm you are ready to sign off on the brief.';

  if (tone === 'polite') {
    return {
      subject: `Quick scope questions to get ${project.name} started smoothly`,
      body: [
        `Hi ${project.clientOrganization} team,`,
        '',
        `Thanks for sharing the initial brief for ${project.name}! We reviewed every detail carefully and already mapped out the confirmed core requirements.`,
        '',
        `Before we lock in our delivery plan and timeline, could you help us clarify a few open items so we make sure we build exactly what you have in mind?`,
        '',
        questionBlock,
        '',
        `Even brief bullet answers are completely fine — once we align on these points, we'll finalize the scope brief and Definition of Done for kickoff.`,
        '',
        `Warm regards,`,
      ].join('\n'),
    };
  }

  if (tone === 'concise') {
    return {
      subject: `${project.name} — ${combinedLines.length} Scope Clarifications Needed Before Kickoff`,
      body: [
        `Hi ${project.clientOrganization} team,`,
        '',
        `To finalize the ${project.name} scope and prevent surprise changes mid-build, please confirm the following ${combinedLines.length} item${combinedLines.length === 1 ? '' : 's'}:`,
        '',
        questionBlock,
        '',
        `Please reply inline. Blocked deliverables will stay on hold until these are confirmed.`,
        '',
        `Thanks,`,
      ].join('\n'),
    };
  }

  return {
    subject: `Formal Scope Clarification & Kickoff Prerequisites — ${project.name}`,
    body: [
      `Dear ${project.clientOrganization} Stakeholders,`,
      '',
      `Following our evidence-based review of the submitted project request for ${project.name}, we have documented all explicitly confirmed requirements separately from items requiring formal definition prior to Statement of Work (SOW) sign-off.`,
      '',
      `To establish binding acceptance criteria and protect schedule and budget integrity, please provide written confirmation on the following items:`,
      '',
      questionBlock,
      '',
      `Upon receipt of your confirmations, we will incorporate the approved decisions into Revision v1.1 of the Project Brief, finalize the Definition of Done, and release the corresponding deliverables into active execution.`,
      '',
      `Sincerely,`,
    ].join('\n'),
  };
}

/**
 * Exports the full structured project brief (including Definition of Done / Acceptance Criteria)
 * to clean Markdown for one-click copy.
 */
export function exportBriefAsMarkdown(project: ScopeProject, brief: ProjectBrief): string {
  const dod = brief.definitionOfDone;
  const dodBlock =
    dod.status === 'DEFINED'
      ? [
          `## Definition of Done / Acceptance Criteria`,
          '',
          dod.summary,
          '',
          ...dod.confirmedCriteria.map((c) => `- [x] ${c}`),
          ...(dod.missingCriteriaGaps.length > 0
            ? ['', '### Remaining Acceptance Gaps', ...dod.missingCriteriaGaps.map((g) => `- [ ] ${g}`)]
            : []),
        ]
      : [
          `## Definition of Done / Acceptance Criteria`,
          '',
          `> **Missing — Must be defined before kickoff**`,
          '',
          dod.summary,
          '',
          ...dod.missingCriteriaGaps.map((g) => `- [ ] Missing criterion: ${g}`),
        ];

  const deliverablesBlock = [
    `## Guarded Deliverables (Confirmed Scope Only)`,
    '',
    ...project.deliverables.map(
      (d) => `- [${d.completed ? 'x' : ' '}] **${d.code}** — ${d.title} (${d.linkedRequirementCodes.join(', ')})`
    ),
    ...(project.blockedDeliverables.length > 0
      ? [
          '',
          `### Pending Client Confirmation (Blocked)`,
          ...project.blockedDeliverables.map(
            (b) => `- 🔒 **${b.code}** — ${b.title} *(Blocked by ${b.blockedByCodes.join(', ')}: ${b.blockingReason})*`
          ),
        ]
      : []),
  ];

  return [
    `# ${brief.title}`,
    `_${brief.subtitle}_`,
    '',
    `**Client:** ${project.clientOrganization} | **Domain:** ${project.domain} | **Status:** ${project.status}`,
    '',
    ...brief.sections.flatMap((s) => [`## ${s.heading}`, '', s.content, '']),
    ...dodBlock,
    '',
    ...deliverablesBlock,
  ].join('\n');
}
