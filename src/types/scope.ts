export enum RequirementClassification {
  CONFIRMED = 'CONFIRMED',
  UNCLEAR = 'UNCLEAR',
  MISSING = 'MISSING',
}

export enum PriorityLevel {
  CRITICAL = 'Critical',
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum RiskSeverity {
  CRITICAL = 'Critical',
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum RiskStatus {
  OPEN = 'Open',
  MITIGATED = 'Mitigated',
  ACCEPTED = 'Accepted',
}

export enum ProjectStatus {
  ANALYZED = 'Analyzed',
  IN_REVIEW = 'In Review',
  AWAITING_CLIENT = 'Awaiting Client',
  APPROVED = 'Approved',
}

export type ExpectationGapImpact = 'Timeline' | 'Budget' | 'Design' | 'Functionality';

export type ClarificationToneMode = 'polite' | 'concise' | 'formal';

export type FollowUpChangeType = 'ADDED' | 'MODIFIED' | 'NEW_AMBIGUITY';

export type AppView =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'new-project'
  | 'request-analysis'
  | 'confirmed-requirements'
  | 'unclear-requirements'
  | 'missing-requirements'
  | 'vague-terms'
  | 'risk-analysis'
  | 'clarification-questions'
  | 'project-brief'
  | 'deliverables'
  | 'scope-comparison'
  | 'settings';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  organization: string;
  role: string;
  avatarUrl: string;
  createdAt: string;
}

export interface UserSettings {
  strictEvidenceMode: boolean;
  clarificationTone: 'Executive' | 'Consultative' | 'Technical';
  vagueTermSensitivity: 'High' | 'Balanced' | 'Focused';
  defaultDeliverableGrouping: 'Phase' | 'Discipline';
  emailDigestEnabled: boolean;
  autoSaveBriefDrafts: boolean;
}

export interface EvidenceCitation {
  quote: string;
  startOffset: number;
  endOffset: number;
  verified: boolean;
}

export interface ConfirmedRequirement {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  priority: PriorityLevel;
  classification: RequirementClassification.CONFIRMED;
  evidence: EvidenceCitation;
  architectNote?: string;
}

export interface UnclearRequirement {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  impact: PriorityLevel;
  classification: RequirementClassification.UNCLEAR;
  ambiguityReason: string;
  /** Expectation Gap (Assumption Trap) fields */
  impactCategory: ExpectationGapImpact;
  clientAssumption: string;
  builderReality: string;
  evidence: EvidenceCitation;
  linkedQuestionId?: string;
  clientResolutionNote?: string;
  resolved: boolean;
}

export interface MissingRequirement {
  id: string;
  code: string;
  title: string;
  category: string;
  importance: PriorityLevel;
  classification: RequirementClassification.MISSING;
  rationale: string;
  recommendedQuestion: string;
  evidence: null; // Strict rule: missing items never fabricate quotations
  status: 'Open' | 'Added to Questions' | 'Out of Scope';
}

export interface VagueTerm {
  id: string;
  term: string;
  category: 'Performance' | 'Design' | 'Architecture' | 'Timeline' | 'Integration' | 'Security';
  severity: RiskSeverity;
  contextQuote: string;
  startOffset: number;
  endOffset: number;
  verified: boolean;
  whyAmbiguous: string;
  measurableAlternatives: string[];
}

export interface ScopeRisk {
  id: string;
  code: string;
  title: string;
  category: 'Scope Creep' | 'Technical' | 'Timeline' | 'Compliance' | 'Integration' | 'Commercial';
  severity: RiskSeverity;
  likelihood: 'High' | 'Medium' | 'Low';
  rootCause: string;
  linkedRequirementCodes: string[];
  businessImpact: string;
  mitigationStrategy: string;
  status: RiskStatus;
}

export interface ClarificationQuestion {
  id: string;
  code: string;
  topic: 'Product Scope' | 'Technical Architecture' | 'Security & Compliance' | 'Timeline & Budget' | 'UX & Design';
  priority: PriorityLevel;
  question: string;
  context: string;
  linkedCodes: string[];
  clientAnswer: string;
  answered: boolean;
  selectedForExport: boolean;
}

export interface DefinitionOfDone {
  status: 'DEFINED' | 'MISSING';
  summary: string;
  confirmedCriteria: string[];
  missingCriteriaGaps: string[];
}

export interface ProjectBriefSection {
  id: string;
  heading: string;
  content: string;
  evidenceGuardrail?: string;
}

export interface ProjectBrief {
  title: string;
  subtitle: string;
  lastEditedAt: string;
  definitionOfDone: DefinitionOfDone;
  sections: ProjectBriefSection[];
}

export interface FollowUpDiffEntry {
  id: string;
  changeType: FollowUpChangeType;
  title: string;
  description: string;
  beforeText: string;
  afterText: string;
  impactCategory: ExpectationGapImpact;
  evidence: EvidenceCitation;
}

export interface FollowUpDiffReport {
  followUpText: string;
  summary: string;
  createdAt: string;
  entries: FollowUpDiffEntry[];
}

export interface BriefVersion {
  id: string;
  versionLabel: string;
  createdAt: string;
  author: string;
  changeSummary: string;
  source: 'AI Baseline' | 'User Revision' | 'Client Follow-Up';
  briefSnapshot: ProjectBrief;
  requirementSnapshots: ScopeRequirementSnapshot[];
  followUpDiff?: FollowUpDiffReport;
}

export interface ScopeRequirementSnapshot {
  code: string;
  title: string;
  category: string;
  classification: RequirementClassification;
  priority: PriorityLevel;
  evidenceSummary: string;
}

/**
 * Guarded Deliverable: strictly derived ONLY from Confirmed (REQ-C*) requirements.
 * Zero hardcoded day estimates or invented team roles.
 */
export interface DeliverableItem {
  id: string;
  code: string;
  title: string;
  category: string;
  priority: PriorityLevel;
  linkedRequirementCodes: string[]; // Must reference REQ-C* codes
  completed: boolean;
  notes?: string;
}

/**
 * Non-checkable blocked deliverable pending client confirmation on REQ-U* or REQ-M* items.
 */
export interface BlockedDeliverableItem {
  id: string;
  code: string;
  title: string;
  blockedByCodes: string[]; // References REQ-U* or REQ-M* codes
  blockingReason: string;
}

export interface OriginalRequestRecord {
  id: string;
  rawText: string;
  submittedAt: string;
  wordCount: number;
  characterCount: number;
  sourceChannel: 'Email' | 'Discovery Call Notes' | 'RFP Document' | 'Client Portal';
}

export interface AnalysisResult {
  analyzedAt: string;
  engineVersion: string;
  evidenceVerificationRate: number;
  confirmedRequirements: ConfirmedRequirement[];
  unclearRequirements: UnclearRequirement[];
  missingRequirements: MissingRequirement[];
  vagueTerms: VagueTerm[];
  risks: ScopeRisk[];
  clarificationQuestions: ClarificationQuestion[];
}

export interface ScopeProject {
  id: string;
  ownerId: string;
  name: string;
  clientOrganization: string;
  domain: string;
  targetTimeline: string;
  budgetIndication: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  originalRequest: OriginalRequestRecord;
  originalAiAnalysis: AnalysisResult;
  analysis: AnalysisResult;
  originalAiBrief: ProjectBrief;
  workingBrief: ProjectBrief;
  briefVersions: BriefVersion[];
  /** Active checkable deliverables strictly derived from Confirmed (REQ-C*) items */
  deliverables: DeliverableItem[];
  /** Non-checkable deliverables blocked by Unclear (REQ-U*) or Missing (REQ-M*) items */
  blockedDeliverables: BlockedDeliverableItem[];
}

export interface CreateProjectInput {
  name: string;
  clientOrganization: string;
  domain: string;
  targetTimeline: string;
  budgetIndication: string;
  sourceChannel: OriginalRequestRecord['sourceChannel'];
  rawRequestText: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}
