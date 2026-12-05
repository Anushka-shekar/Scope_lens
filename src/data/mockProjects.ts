import {
  EvidenceCitation,
  PriorityLevel,
  ProjectStatus,
  RequirementClassification,
  RiskSeverity,
  RiskStatus,
  ScopeProject,
  UserProfile,
  UserSettings,
} from '../types/scope';
import { verifyQuoteDeterministically } from '../utils/evidenceVerifier';

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/avatar_lead_architect_1796386602906.jpg';

export const HERO_STUDIO_IMAGE_URL =
  '/src/assets/images/hero_scope_studio_1796386603277.jpg';

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr-architect-01',
  fullName: 'Claire Lin',
  email: 'claire.lin@northbridge-advisory.com',
  organization: 'Northbridge Product Studio',
  role: 'Principal Solutions Architect',
  avatarUrl: DEFAULT_AVATAR_URL,
  createdAt: '2026-09-14T09:30:00Z',
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  strictEvidenceMode: true,
  clarificationTone: 'Consultative',
  vagueTermSensitivity: 'Balanced',
  defaultDeliverableGrouping: 'Phase',
  emailDigestEnabled: true,
  autoSaveBriefDrafts: true,
};

export function buildVerifiedEvidence(
  rawText: string,
  quote: string
): EvidenceCitation {
  return verifyQuoteDeterministically(rawText, quote);
}

function buildVerifiedSpan(rawText: string, snippet: string) {
  const res = verifyQuoteDeterministically(rawText, snippet);
  return {
    startOffset: res.startOffset,
    endOffset: res.endOffset,
    verified: res.verified,
  };
}

// ---------------------------------------------------------------------------
// Project 1: Meridian Freight & Carrier Portal
// ---------------------------------------------------------------------------
const MERIDIAN_RAW_REQUEST = `Hi team, we want to replace our legacy shipment tracking spreadsheets with a modern web portal for Meridian Logistics. Our dispatchers need to create shipment orders, assign regional carriers, and track active deliveries on a dashboard. Customers should be able to log in and download PDF bills of lading as well as invoices for their past shipments.

The portal needs to integrate seamlessly with our existing NetSuite ERP so invoice records stay synced in real time. We also want automated email alerts whenever a shipment is delayed by more than 4 hours. Role-based access is important because warehouse managers should not see carrier pricing margins.

Please make the interface super intuitive and fast, even for drivers or staff checking on tablets in the warehouse. We'd love an AI forecasting widget or smart route optimization if possible, and everything needs to be enterprise-grade and scalable for future international expansion. We are aiming to launch before our Q3 peak season starts in early July.`;

const meridianVague1 = buildVerifiedSpan(MERIDIAN_RAW_REQUEST, 'modern web portal');
const meridianVague2 = buildVerifiedSpan(MERIDIAN_RAW_REQUEST, 'integrate seamlessly');
const meridianVague3 = buildVerifiedSpan(MERIDIAN_RAW_REQUEST, 'super intuitive and fast');
const meridianVague4 = buildVerifiedSpan(MERIDIAN_RAW_REQUEST, 'enterprise-grade and scalable');
const meridianVague5 = buildVerifiedSpan(
  MERIDIAN_RAW_REQUEST,
  'AI forecasting widget or smart route optimization if possible'
);

const meridianBriefV1 = {
  title: 'Meridian Freight & Carrier Portal — Evidence-Based Project Brief',
  subtitle: 'Prepared for Meridian Logistics · Baseline Scope Analysis',
  lastEditedAt: '2026-11-28T14:20:00Z',
  definitionOfDone: {
    status: 'MISSING' as const,
    summary:
      'The client request does not define measurable browser/tablet support targets, performance SLAs, UAT sign-off ownership, or cutover verification criteria.',
    confirmedCriteria: [],
    missingCriteriaGaps: [
      'Supported tablet OS / browser versions for warehouse floor devices',
      'Measurable page-load and dashboard latency target (replaces "fast")',
      'UAT sign-off owner and acceptance defect threshold before July launch',
      'NetSuite invoice reconciliation verification test criteria',
    ],
  },
  sections: [
    {
      id: 'sec-exec',
      heading: 'Executive Summary',
      content:
        'Meridian Logistics is commissioning a web-based logistics operations and customer portal to replace spreadsheet-based shipment tracking. The platform serves internal dispatchers, warehouse managers, and external shipping customers, with a stated goal of launching ahead of Q3 peak season in early July.',
      evidenceGuardrail:
        'Derived exclusively from explicit client statements; unconfirmed timelines and optional AI features are isolated below.',
    },
    {
      id: 'sec-confirmed',
      heading: 'Confirmed Functional Scope (Evidence-Backed)',
      content:
        '1. Dispatcher shipment order creation, regional carrier assignment, and active delivery tracking dashboard (REQ-C01).\n2. Customer self-service login with PDF downloads for bills of lading and historical shipment invoices (REQ-C02).\n3. Automated email notifications triggered when any shipment is delayed by more than 4 hours (REQ-C03).\n4. Role-based access control restricting warehouse managers from viewing carrier pricing margins (REQ-C04).\n5. Tablet-compatible web interface for drivers and warehouse staff (REQ-C05).',
      evidenceGuardrail:
        'Every item maps to a verbatim quotation verified in the original request.',
    },
    {
      id: 'sec-unclear',
      heading: 'Open Ambiguities & Expectation Traps',
      content:
        'The following isolated phrases lack measurable acceptance criteria and must NOT enter active build deliverables until clarified:\n- "integrate seamlessly" & "synced in real time" with NetSuite ERP (REQ-U01).\n- "AI forecasting widget or smart route optimization if possible" (REQ-U02).\n- "enterprise-grade and scalable for future international expansion" (REQ-U03).\n- "super intuitive and fast" UX & latency expectation (REQ-U04).',
    },
    {
      id: 'sec-missing',
      heading: 'Critical Missing Decisions Required Before Build',
      content:
        'Omitted from original request: historical spreadsheet migration scope (REQ-M01), SSO/MFA identity standard (REQ-M02), source of shipment delay telemetry (REQ-M03), and cloud hosting & audit retention policy (REQ-M04).',
    },
  ],
};

// ---------------------------------------------------------------------------
// Project 2: VerveCare Telehealth Patient App
// ---------------------------------------------------------------------------
const VERVECARE_RAW_REQUEST = `We need to build a patient-facing telehealth web and mobile application for VerveCare Clinics. Patients must be able to book video appointments with licensed therapists, complete digital intake forms prior to their visit, and message their care provider securely between sessions.

Clinicians need a daily schedule view, session note templates, and one-click access to each patient's intake history during a call. The app must support Stripe payments for out-of-pocket visits and handle appointment cancellation reminders via SMS 24 hours before the session.

Because this is healthcare, everything obviously needs to be fully compliant and super secure. We also expect high-quality video calls that never drop, plus an easy onboarding flow for older patients. Ideally we want to sync with our EHR system later on, or maybe right away depending on cost.`;

const verveVague1 = buildVerifiedSpan(VERVECARE_RAW_REQUEST, 'fully compliant and super secure');
const verveVague2 = buildVerifiedSpan(VERVECARE_RAW_REQUEST, 'high-quality video calls that never drop');
const verveVague3 = buildVerifiedSpan(VERVECARE_RAW_REQUEST, 'easy onboarding flow for older patients');
const verveVague4 = buildVerifiedSpan(VERVECARE_RAW_REQUEST, 'maybe right away depending on cost');

const verveBriefV1 = {
  title: 'VerveCare Telehealth Patient Application — Evidence-Based Project Brief',
  subtitle: 'Prepared for VerveCare Clinics · Baseline Scope Analysis',
  lastEditedAt: '2026-11-30T11:15:00Z',
  definitionOfDone: {
    status: 'MISSING' as const,
    summary:
      'No concrete regulatory audit checklist, WCAG accessibility standard, or WebRTC fallback threshold was specified by the client.',
    confirmedCriteria: [],
    missingCriteriaGaps: [
      'Named healthcare compliance standard (HIPAA / PHIPA / GDPR) & signed BAA list',
      'Video call degradation / audio-fallback acceptance criteria',
      'WCAG 2.1 AA accessibility & usability benchmark for older patients',
      'Clinical UAT sign-off owner prior to patient onboarding',
    ],
  },
  sections: [
    {
      id: 'vc-exec',
      heading: 'Executive Summary',
      content:
        'VerveCare Clinics is commissioning a telehealth application connecting patients and licensed therapists for video consultations, pre-visit digital intake, secure asynchronous messaging, and out-of-pocket Stripe billing.',
      evidenceGuardrail:
        'Strict evidence grounding applied; unconfirmed EHR integration and compliance boundaries remain blocked.',
    },
    {
      id: 'vc-confirmed',
      heading: 'Confirmed Functional Scope (Evidence-Backed)',
      content:
        '1. Patient video appointment booking, digital intake forms, and secure inter-session messaging (REQ-C01).\n2. Clinician daily schedule view, session note templates, and in-call intake history access (REQ-C02).\n3. Stripe payments for out-of-pocket visits and 24-hour SMS cancellation reminders (REQ-C03).',
    },
    {
      id: 'vc-unclear',
      heading: 'Open Ambiguities & Expectation Traps',
      content:
        '- "maybe right away depending on cost" regarding EHR synchronization (REQ-U01).\n- "web and mobile application" delivery format (responsive PWA vs. native App Store builds) (REQ-U02).\n- "high-quality video calls that never drop" physical network impossibility (REQ-U03).',
    },
    {
      id: 'vc-missing',
      heading: 'Critical Missing Decisions Required Before Build',
      content:
        'Missing regulatory jurisdiction & BAA vendor list (REQ-M01), mental health crisis escalation disclaimer flows (REQ-M02), and refund / late-cancellation charge rules (REQ-M03).',
    },
  ],
};

// ---------------------------------------------------------------------------
// Project 3: Northstar B2B Commerce Replatform
// ---------------------------------------------------------------------------
const NORTHSTAR_RAW_REQUEST = `Northstar Industrial Supply wants to replatform our wholesale ordering website from an older PHP monolith to a faster storefront. Existing trade accounts need to log in, view their contract-specific tiered pricing, upload CSV part lists for quick bulk ordering, and submit purchase orders with net-30 terms.

Our sales reps must be able to impersonate a customer account to build draft quotes on their behalf and convert approved quotes directly into orders. Product search needs to handle 85,000 SKUs with attribute filtering by material, thread size, and pressure rating.

We want zero downtime during cutover and best-in-class SEO so we do not lose our organic rankings. Mobile should look great too for field engineers ordering from job sites. We haven't decided on the CMS yet, just pick something lightweight our marketing team can update easily.`;

const northVague1 = buildVerifiedSpan(NORTHSTAR_RAW_REQUEST, 'faster storefront');
const northVague2 = buildVerifiedSpan(NORTHSTAR_RAW_REQUEST, 'zero downtime during cutover');
const northVague3 = buildVerifiedSpan(NORTHSTAR_RAW_REQUEST, 'best-in-class SEO');
const northVague4 = buildVerifiedSpan(
  NORTHSTAR_RAW_REQUEST,
  'something lightweight our marketing team can update easily'
);

const northBriefV1 = {
  title: 'Northstar B2B Commerce Replatform — Evidence-Based Project Brief',
  subtitle: 'Prepared for Northstar Industrial Supply · Baseline Scope Analysis',
  lastEditedAt: '2026-12-01T09:10:00Z',
  definitionOfDone: {
    status: 'DEFINED' as const,
    summary:
      'Partial quantifiable constraints confirmed (85,000 SKUs indexed with 3 named facets), while Core Web Vitals and cutover freeze duration still require formal sign-off.',
    confirmedCriteria: [
      'Catalog search indexes 85,000 SKUs with filtering by material, thread size, and pressure rating',
      'Authenticated trade accounts view contract-tiered pricing and submit net-30 purchase orders',
    ],
    missingCriteriaGaps: [
      'Exact Core Web Vitals / search P95 latency threshold (replaces "faster storefront")',
      'Approved cutover maintenance window and 301 redirect verification checklist',
    ],
  },
  sections: [
    {
      id: 'ns-exec',
      heading: 'Executive Summary',
      content:
        'Northstar Industrial Supply is migrating its wholesale B2B ordering storefront off a legacy PHP monolith. Confirmed workflows center on contract-tiered pricing, 85,000-SKU faceted search, CSV bulk uploads, net-30 POs, and sales-rep quote assistance.',
    },
    {
      id: 'ns-confirmed',
      heading: 'Confirmed Functional Scope (Evidence-Backed)',
      content:
        '1. Trade account login with contract-specific tiered pricing, CSV bulk ordering, and net-30 PO submission (REQ-C01).\n2. Sales rep customer impersonation to draft quotes and convert approved quotes into orders (REQ-C02).\n3. 85,000-SKU faceted search filtering by material, thread size, and pressure rating (REQ-C03).',
    },
    {
      id: 'ns-unclear',
      heading: 'Open Ambiguities & Expectation Traps',
      content:
        '- "something lightweight our marketing team can update easily" CMS selection (REQ-U01).\n- "zero downtime during cutover" live order migration expectation (REQ-U02).\n- "best-in-class SEO" technical scope boundaries (REQ-U03).',
    },
    {
      id: 'ns-missing',
      heading: 'Critical Missing Decisions Required Before Build',
      content:
        'Missing credit-limit enforcement rules for net-30 accounts (REQ-M01) and audit logging / approval rules for sales rep impersonation (REQ-M02).',
    },
  ],
};

export const INITIAL_MOCK_PROJECTS: ScopeProject[] = [
  {
    id: 'proj-meridian-01',
    ownerId: DEFAULT_USER_PROFILE.id,
    name: 'Meridian Freight & Carrier Portal',
    clientOrganization: 'Meridian Logistics',
    domain: 'Supply Chain & Logistics',
    targetTimeline: 'Early July (Before Q3 Peak)',
    budgetIndication: 'Not stated in request',
    status: ProjectStatus.IN_REVIEW,
    createdAt: '2026-11-28T13:50:00Z',
    updatedAt: '2026-12-02T16:45:00Z',
    originalRequest: {
      id: 'req-orig-01',
      rawText: MERIDIAN_RAW_REQUEST,
      submittedAt: '2026-11-28T13:50:00Z',
      wordCount: MERIDIAN_RAW_REQUEST.trim().split(/\s+/).length,
      characterCount: MERIDIAN_RAW_REQUEST.length,
      sourceChannel: 'Email',
    },
    originalAiAnalysis: {
      analyzedAt: '2026-11-28T14:02:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [
        {
          id: 'm-c1',
          code: 'REQ-C01',
          title: 'Dispatcher Shipment Orders, Carrier Assignment & Delivery Dashboard',
          description:
            'Internal dispatchers create shipment orders, assign regional carriers, and monitor active deliveries on a dashboard.',
          category: 'Operations Workflow',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'create shipment orders, assign regional carriers, and track active deliveries on a dashboard'
          ),
          architectNote: 'Explicitly confirmed factual scope.',
        },
        {
          id: 'm-c2',
          code: 'REQ-C02',
          title: 'Customer Login with PDF Bill of Lading & Invoice Downloads',
          description:
            'External shipping customers authenticate and download PDF bills of lading and past shipment invoices.',
          category: 'Customer Self-Service',
          priority: PriorityLevel.HIGH,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'log in and download PDF bills of lading as well as invoices for their past shipments'
          ),
        },
        {
          id: 'm-c3',
          code: 'REQ-C03',
          title: 'Automated Email Delay Alerts (> 4 Hours)',
          description:
            'Trigger automated email alerts whenever an active shipment is delayed by more than 4 hours.',
          category: 'Notifications',
          priority: PriorityLevel.HIGH,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'automated email alerts whenever a shipment is delayed by more than 4 hours'
          ),
        },
        {
          id: 'm-c4',
          code: 'REQ-C04',
          title: 'Role-Based Access Hiding Carrier Pricing Margins',
          description:
            'Restrict warehouse manager permissions so carrier pricing margins are never exposed to them.',
          category: 'Security & RBAC',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'warehouse managers should not see carrier pricing margins'
          ),
        },
        {
          id: 'm-c5',
          code: 'REQ-C05',
          title: 'Warehouse Tablet Device Support',
          description:
            'Interface must support drivers and warehouse staff checking shipments on tablet devices.',
          category: 'UX & Devices',
          priority: PriorityLevel.MEDIUM,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'drivers or staff checking on tablets in the warehouse'
          ),
        },
      ],
      unclearRequirements: [
        {
          id: 'm-u1',
          code: 'REQ-U01',
          title: 'Seamless Real-Time NetSuite ERP Invoice Sync',
          description:
            'Isolated integration modifier lacks API tier, sync direction, webhook vs. polling latency, and error-retry semantics.',
          category: 'Integrations',
          impact: PriorityLevel.CRITICAL,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'Phrases "integrate seamlessly" and "synced in real time" hide complex ERP schema mapping, rate limits, and reconciliation rules.',
          impactCategory: 'Functionality',
          clientAssumption:
            'Connecting NetSuite is a quick plug-and-play toggle that instantly mirrors every invoice change with zero setup.',
          builderReality:
            'NetSuite requires sandbox provisioning, SuiteTalk/RESTlet auth, field-level tax mapping, rate-limit queuing, and dead-letter retry handling.',
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'integrate seamlessly with our existing NetSuite ERP so invoice records stay synced in real time'
          ),
          linkedQuestionId: 'm-q1',
          resolved: false,
        },
        {
          id: 'm-u2',
          code: 'REQ-U02',
          title: 'Conditional AI Forecasting & Smart Route Optimization',
          description:
            'Open-ended wish-list phrasing ("if possible") leaves ML scope completely unbounded.',
          category: 'AI & Analytics',
          impact: PriorityLevel.HIGH,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'No historical training data format, routing constraints, or MVP inclusion decision is stated.',
          impactCategory: 'Budget',
          clientAssumption:
            'Adding an "AI forecasting widget" or route optimizer is a minor bonus add-on included in the baseline website budget.',
          builderReality:
            'Vehicle routing optimization and predictive delay modeling require clean historical telemetry, geospatial APIs, and dedicated data engineering — often rivaling the cost of the core portal.',
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'AI forecasting widget or smart route optimization if possible'
          ),
          linkedQuestionId: 'm-q2',
          resolved: false,
        },
        {
          id: 'm-u3',
          code: 'REQ-U03',
          title: 'Enterprise-Grade International Scalability',
          description:
            'Broad architectural modifier without numeric concurrency, multi-currency, customs, or localization specifications.',
          category: 'Architecture',
          impact: PriorityLevel.HIGH,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'No target volume, currencies, languages, or uptime SLA numbers are provided.',
          impactCategory: 'Timeline',
          clientAssumption:
            'Standard clean code automatically handles international customs, multi-currency invoicing, and global peak load later.',
          builderReality:
            'Multi-currency ledger precision, regional tax/customs schemas, and multi-region failover materially change database design and extend initial architecture time.',
          evidence: buildVerifiedEvidence(
            MERIDIAN_RAW_REQUEST,
            'enterprise-grade and scalable for future international expansion'
          ),
          linkedQuestionId: 'm-q6',
          resolved: false,
        },
        {
          id: 'm-u4',
          code: 'REQ-U04',
          title: 'Subjective "Super Intuitive and Fast" Tablet UX',
          description:
            'Unquantified UX and speed descriptor lacking latency budgets or warehouse offline-Wi-Fi expectations.',
          category: 'UX & Performance',
          impact: PriorityLevel.MEDIUM,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'Does not define P95 latency targets, tablet viewport minimums, or offline queueing behavior.',
          impactCategory: 'Design',
          clientAssumption:
            'A standard desktop web layout automatically feels fast and effortless on warehouse tablets with weak Wi-Fi.',
          builderReality:
            'Warehouse tablets require dedicated large touch targets, barcode/high-glare contrast, and explicit offline/retry state design if Wi-Fi drops in loading bays.',
          evidence: buildVerifiedEvidence(MERIDIAN_RAW_REQUEST, 'super intuitive and fast'),
          linkedQuestionId: 'm-q4',
          resolved: false,
        },
      ],
      missingRequirements: [
        {
          id: 'm-m1',
          code: 'REQ-M01',
          title: 'Legacy Spreadsheet Historical Data Migration Scope',
          category: 'Data Migration',
          importance: PriorityLevel.CRITICAL,
          classification: RequirementClassification.MISSING,
          rationale:
            'Replacing legacy spreadsheets requires knowing how many years of historical shipments and PDF invoices must be cleaned and imported prior to launch.',
          recommendedQuestion:
            'How many months or years of historical shipment spreadsheets and invoice PDFs need to be migrated before go-live?',
          evidence: null,
          status: 'Added to Questions',
        },
        {
          id: 'm-m2',
          code: 'REQ-M02',
          title: 'Authentication Standard (SSO / MFA) & Customer Provisioning',
          category: 'Security & Identity',
          importance: PriorityLevel.HIGH,
          classification: RequirementClassification.MISSING,
          rationale:
            'Login and RBAC are confirmed, but identity provider (Microsoft Entra/Google SSO vs. password), MFA rules, and customer invite flows are omitted.',
          recommendedQuestion:
            'Should internal staff sign in via corporate SSO (Microsoft Entra ID / Google), and how will external customer accounts be invited and verified?',
          evidence: null,
          status: 'Added to Questions',
        },
        {
          id: 'm-m3',
          code: 'REQ-M03',
          title: 'Source of Truth for 4-Hour Shipment Delay Telemetry',
          category: 'Integrations',
          importance: PriorityLevel.CRITICAL,
          classification: RequirementClassification.MISSING,
          rationale:
            'Automated 4-hour delay email alerts cannot function without defining whether delay timestamps come from manual dispatcher entry, carrier EDI feeds, or GPS telematics.',
          recommendedQuestion:
            'Where do shipment delay timestamps originate — manual dispatcher status updates, carrier EDI/APIs, or GPS ELD feeds?',
          evidence: null,
          status: 'Open',
        },
        {
          id: 'm-m4',
          code: 'REQ-M04',
          title: 'Production Hosting, Backup SLA & Financial Audit Retention',
          category: 'Infrastructure & Compliance',
          importance: PriorityLevel.MEDIUM,
          classification: RequirementClassification.MISSING,
          rationale:
            'No cloud hosting preference, data residency constraints, or retention period for margin and invoice audit logs are specified.',
          recommendedQuestion:
            'Do you have a preferred cloud host (GCP/AWS/Azure) and required retention period for invoice and shipment audit trails?',
          evidence: null,
          status: 'Open',
        },
      ],
      vagueTerms: [
        {
          id: 'm-v1',
          term: 'modern web portal',
          category: 'Design',
          severity: RiskSeverity.MEDIUM,
          contextQuote:
            'replace our legacy shipment tracking spreadsheets with a modern web portal for Meridian Logistics.',
          ...meridianVague1,
          whyAmbiguous:
            '"Modern" provides no concrete browser support matrix, design system standards, or WCAG accessibility target.',
          measurableAlternatives: [
            'Responsive web application supporting latest 2 versions of Chrome, Safari, and Edge',
            'WCAG 2.1 AA accessibility compliance with documented component library',
          ],
        },
        {
          id: 'm-v2',
          term: 'integrate seamlessly',
          category: 'Integration',
          severity: RiskSeverity.CRITICAL,
          contextQuote:
            'The portal needs to integrate seamlessly with our existing NetSuite ERP so invoice records stay synced in real time.',
          ...meridianVague2,
          whyAmbiguous:
            'Hides ERP authentication tier, sync direction, rate limits, and failed-sync alerting.',
          measurableAlternatives: [
            'One-way NetSuite RESTlet invoice sync with <= 5-minute latency and dead-letter retry queue',
            'Signed-off field mapping for Invoice ID, Line Items, Tax, and Payment Status',
          ],
        },
        {
          id: 'm-v3',
          term: 'super intuitive and fast',
          category: 'Performance',
          severity: RiskSeverity.HIGH,
          contextQuote:
            'Please make the interface super intuitive and fast, even for drivers or staff checking on tablets in the warehouse.',
          ...meridianVague3,
          whyAmbiguous:
            'Lacks testable latency budgets, offline behavior on patchy warehouse Wi-Fi, or usability benchmarks.',
          measurableAlternatives: [
            'P95 dashboard load < 1.2s on warehouse Wi-Fi with 5,000 active shipments',
            'Dispatcher creates a shipment order in under 45 seconds during UAT',
          ],
        },
        {
          id: 'm-v4',
          term: 'enterprise-grade and scalable',
          category: 'Architecture',
          severity: RiskSeverity.HIGH,
          contextQuote:
            'everything needs to be enterprise-grade and scalable for future international expansion.',
          ...meridianVague4,
          whyAmbiguous:
            'Could mean simple relational indexing or multi-region active-active failover and SOC 2 controls.',
          measurableAlternatives: [
            'Supports up to 25,000 shipments/month and 250 concurrent users with 99.9% uptime target',
            'ISO-4217 currency fields and UTC timestamps stored from day one for future i18n',
          ],
        },
        {
          id: 'm-v5',
          term: 'AI forecasting widget or smart route optimization if possible',
          category: 'Architecture',
          severity: RiskSeverity.CRITICAL,
          contextQuote:
            "We'd love an AI forecasting widget or smart route optimization if possible, and everything needs to be enterprise-grade",
          ...meridianVague5,
          whyAmbiguous:
            'Open-ended ML/optimization wish item that could double project scope if left unbounded.',
          measurableAlternatives: [
            'Explicitly exclude route optimization from Phase 1 MVP; scope separately for Phase 2',
            'Deliver deterministic carrier on-time rate chart in Phase 1 instead of predictive ML',
          ],
        },
      ],
      risks: [
        {
          id: 'm-r1',
          code: 'RSK-01',
          title: 'NetSuite ERP Sync Complexity Threatening Early July Launch',
          category: 'Integration',
          severity: RiskSeverity.CRITICAL,
          likelihood: 'High',
          rootCause:
            'Real-time NetSuite synchronization requires sandbox credentials, custom RESTlet/SuiteTalk mapping, and ERP rate-limit handling.',
          linkedRequirementCodes: ['REQ-U01'],
          businessImpact:
            'Could delay the Q3 peak-season launch if NetSuite sandbox access and invoice schemas are not locked before Sprint 1.',
          mitigationStrategy:
            'Lock one-way 5-minute read polling of finalized NetSuite invoices for MVP; decouple PDF caching.',
          status: RiskStatus.OPEN,
        },
        {
          id: 'm-r2',
          code: 'RSK-02',
          title: 'Unbounded Scope Creep from Conditional AI Route Optimization',
          category: 'Scope Creep',
          severity: RiskSeverity.HIGH,
          likelihood: 'High',
          rootCause:
            'Client mentioned "AI forecasting widget or smart route optimization if possible" with no data spec.',
          linkedRequirementCodes: ['REQ-U02'],
          businessImpact:
            'Can consume major engineering budget on unvalidated ML prototypes while core shipment tracking stalls.',
          mitigationStrategy:
            'Formally classify AI forecasting/routing as Phase 2 in the Statement of Work.',
          status: RiskStatus.OPEN,
        },
        {
          id: 'm-r3',
          code: 'RSK-03',
          title: 'Missing Delay Telemetry Source Breaks 4-Hour Alert Guarantee',
          category: 'Technical',
          severity: RiskSeverity.HIGH,
          likelihood: 'Medium',
          rootCause:
            'Automated 4-hour delay email alerts are confirmed, yet no automated carrier feed or manual check-in trigger is defined.',
          linkedRequirementCodes: ['REQ-C03', 'REQ-M03'],
          businessImpact:
            'Alerts either never trigger or send false alarms, eroding operational trust at launch.',
          mitigationStrategy:
            'Define MVP delay trigger on scheduled ETA vs. dispatcher status check-ins until carrier EDI is confirmed.',
          status: RiskStatus.OPEN,
        },
        {
          id: 'm-r4',
          code: 'RSK-04',
          title: 'Pricing Margin Exposure via Unfiltered API Payloads',
          category: 'Compliance',
          severity: RiskSeverity.HIGH,
          likelihood: 'Low',
          rootCause:
            'Warehouse managers must not see carrier pricing margins, requiring server-side DTO projection.',
          linkedRequirementCodes: ['REQ-C04', 'REQ-M02'],
          businessImpact:
            'Commercial confidentiality breach if margin fields leak into browser JSON responses.',
          mitigationStrategy:
            'Enforce strict server-side role field filtering and automated RBAC regression tests.',
          status: RiskStatus.OPEN,
        },
      ],
      clarificationQuestions: [
        {
          id: 'm-q1',
          code: 'CLQ-01',
          topic: 'Technical Architecture',
          priority: PriorityLevel.CRITICAL,
          question:
            'For NetSuite ERP invoice sync, is one-way read sync into the portal (e.g. every 5 minutes) sufficient for launch, or must the portal write records back to NetSuite?',
          context: 'Directly governs ERP integration complexity and July readiness.',
          linkedCodes: ['REQ-U01', 'RSK-01'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'm-q2',
          code: 'CLQ-02',
          topic: 'Product Scope',
          priority: PriorityLevel.HIGH,
          question:
            'Can we formally defer the AI forecasting widget and smart route optimization to Phase 2 so Phase 1 stays focused on core dispatch and customer portal workflows?',
          context: 'Prevents unbounded ML scope creep from jeopardizing Q3 launch.',
          linkedCodes: ['REQ-U02', 'RSK-02'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'm-q3',
          code: 'CLQ-03',
          topic: 'Technical Architecture',
          priority: PriorityLevel.CRITICAL,
          question:
            'Where will shipment delay timestamps come from to trigger the 4-hour email alert — manual dispatcher updates, carrier EDI/APIs, or GPS telematics?',
          context: 'Required to implement the delay detection rule accurately.',
          linkedCodes: ['REQ-C03', 'REQ-M03', 'RSK-03'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'm-q4',
          code: 'CLQ-04',
          topic: 'Security & Compliance',
          priority: PriorityLevel.HIGH,
          question:
            'Should internal staff authenticate via corporate SSO (Microsoft Entra ID / Google Workspace), and do warehouse tablets need offline queuing when Wi-Fi drops?',
          context: 'Clarifies authentication and tablet resilience scope.',
          linkedCodes: ['REQ-C04', 'REQ-C05', 'REQ-U04', 'REQ-M02'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'm-q5',
          code: 'CLQ-05',
          topic: 'Timeline & Budget',
          priority: PriorityLevel.HIGH,
          question:
            'How many months of historical shipment spreadsheets and invoice PDFs must be migrated before early July, and who owns UAT sign-off?',
          context: 'Establishes data migration scope and Definition of Done.',
          linkedCodes: ['REQ-M01'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'm-q6',
          code: 'CLQ-06',
          topic: 'Product Scope',
          priority: PriorityLevel.MEDIUM,
          question:
            'What peak monthly shipment volume and international currencies/regions do you expect over the next 18 months?',
          context: 'Translates "enterprise-grade and scalable" into concrete sizing.',
          linkedCodes: ['REQ-U03'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
      ],
    },
    analysis: {
      analyzedAt: '2026-11-28T14:02:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [],
      unclearRequirements: [],
      missingRequirements: [],
      vagueTerms: [],
      risks: [],
      clarificationQuestions: [],
    },
    originalAiBrief: meridianBriefV1,
    workingBrief: meridianBriefV1,
    briefVersions: [
      {
        id: 'm-ver-1',
        versionLabel: 'v1.0 — AI Evidence Baseline',
        createdAt: '2026-11-28T14:20:00Z',
        author: 'ScopeLens Analysis Engine',
        changeSummary: 'Initial evidence-grounded extraction from original client email.',
        source: 'AI Baseline',
        briefSnapshot: meridianBriefV1,
        requirementSnapshots: [
          {
            code: 'REQ-C01',
            title: 'Dispatcher Shipment Orders, Carrier Assignment & Delivery Dashboard',
            category: 'Operations Workflow',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified in original client email',
          },
          {
            code: 'REQ-C02',
            title: 'Customer Login with PDF Bill of Lading & Invoice Downloads',
            category: 'Customer Self-Service',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.HIGH,
            evidenceSummary: 'Exact quote verified in original client email',
          },
          {
            code: 'REQ-C03',
            title: 'Automated Email Delay Alerts (> 4 Hours)',
            category: 'Notifications',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.HIGH,
            evidenceSummary: 'Exact quote verified in original client email',
          },
          {
            code: 'REQ-C04',
            title: 'Role-Based Access Hiding Carrier Pricing Margins',
            category: 'Security & RBAC',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified in original client email',
          },
          {
            code: 'REQ-C05',
            title: 'Warehouse Tablet Device Support',
            category: 'UX & Devices',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.MEDIUM,
            evidenceSummary: 'Exact quote verified in original client email',
          },
          {
            code: 'REQ-U01',
            title: 'Seamless Real-Time NetSuite ERP Invoice Sync',
            category: 'Integrations',
            classification: RequirementClassification.UNCLEAR,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Ambiguous real-time sync mechanics; awaiting NetSuite spec',
          },
          {
            code: 'REQ-U02',
            title: 'Conditional AI Forecasting & Smart Route Optimization',
            category: 'AI & Analytics',
            classification: RequirementClassification.UNCLEAR,
            priority: PriorityLevel.HIGH,
            evidenceSummary: 'Tentative wish-list item ("if possible")',
          },
          {
            code: 'REQ-M01',
            title: 'Legacy Spreadsheet Historical Data Migration Scope',
            category: 'Data Migration',
            classification: RequirementClassification.MISSING,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'No client quotation — missing information',
          },
        ],
      },
    ],
    /** STRICTLY Confirmed (REQ-C*) deliverables only — ZERO day estimates, ZERO invented roles */
    deliverables: [
      {
        id: 'm-d1',
        code: 'DEL-01',
        title: 'Dispatcher Shipment Order Creation, Carrier Assignment & Tracking Dashboard',
        category: 'Operations Workflow',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C01'],
        completed: false,
      },
      {
        id: 'm-d2',
        code: 'DEL-02',
        title: 'Customer Portal Login with PDF Bill of Lading & Historical Invoice Downloads',
        category: 'Customer Self-Service',
        priority: PriorityLevel.HIGH,
        linkedRequirementCodes: ['REQ-C02'],
        completed: false,
      },
      {
        id: 'm-d3',
        code: 'DEL-03',
        title: 'Automated Email Alert Rule for Shipments Delayed Beyond 4 Hours',
        category: 'Notifications',
        priority: PriorityLevel.HIGH,
        linkedRequirementCodes: ['REQ-C03'],
        completed: false,
      },
      {
        id: 'm-d4',
        code: 'DEL-04',
        title: 'Role-Based Access Enforcement Concealing Carrier Pricing Margins from Warehouse Managers',
        category: 'Security & RBAC',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C04'],
        completed: false,
      },
      {
        id: 'm-d5',
        code: 'DEL-05',
        title: 'Tablet-Responsive Operational Views for Drivers & Warehouse Staff',
        category: 'UX & Devices',
        priority: PriorityLevel.MEDIUM,
        linkedRequirementCodes: ['REQ-C05'],
        completed: false,
      },
    ],
    /** Non-checkable blocked deliverables pending client confirmation on REQ-U* / REQ-M* */
    blockedDeliverables: [
      {
        id: 'm-b1',
        code: 'BLK-01',
        title: 'NetSuite ERP Real-Time Invoice Synchronization Pipeline',
        blockedByCodes: ['REQ-U01'],
        blockingReason:
          'Awaiting confirmation on NetSuite API tier, one-way vs. bidirectional sync, and latency SLA.',
      },
      {
        id: 'm-b2',
        code: 'BLK-02',
        title: 'AI Forecasting Widget & Smart Route Optimization Module',
        blockedByCodes: ['REQ-U02'],
        blockingReason:
          'Phrased conditionally ("if possible") — blocked until confirmed as Phase 1 or formally deferred to Phase 2.',
      },
      {
        id: 'm-b3',
        code: 'BLK-03',
        title: 'Legacy Shipment Spreadsheet Migration & Cleansing Utility',
        blockedByCodes: ['REQ-M01'],
        blockingReason:
          'Missing historical data volume, schema samples, and cutover cutoff date.',
      },
      {
        id: 'm-b4',
        code: 'BLK-04',
        title: 'Corporate SSO / MFA Identity Integration & Delay Telemetry Feed',
        blockedByCodes: ['REQ-M02', 'REQ-M03'],
        blockingReason:
          'Identity provider and automated shipment delay telemetry source have not been specified.',
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Project 2: VerveCare Telehealth Patient App
  // -------------------------------------------------------------------------
  {
    id: 'proj-vervecare-02',
    ownerId: DEFAULT_USER_PROFILE.id,
    name: 'VerveCare Telehealth Patient App',
    clientOrganization: 'VerveCare Clinics',
    domain: 'Healthcare & Telemedicine',
    targetTimeline: 'Not stated in request',
    budgetIndication: 'Not stated in request',
    status: ProjectStatus.AWAITING_CLIENT,
    createdAt: '2026-11-30T10:40:00Z',
    updatedAt: '2026-11-30T11:15:00Z',
    originalRequest: {
      id: 'req-orig-02',
      rawText: VERVECARE_RAW_REQUEST,
      submittedAt: '2026-11-30T10:40:00Z',
      wordCount: VERVECARE_RAW_REQUEST.trim().split(/\s+/).length,
      characterCount: VERVECARE_RAW_REQUEST.length,
      sourceChannel: 'Discovery Call Notes',
    },
    originalAiAnalysis: {
      analyzedAt: '2026-11-30T10:52:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [
        {
          id: 'v-c1',
          code: 'REQ-C01',
          title: 'Patient Video Booking, Digital Intake & Secure Messaging',
          description:
            'Patients book video appointments with licensed therapists, submit pre-visit digital intake forms, and message providers between sessions.',
          category: 'Patient Experience',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            'book video appointments with licensed therapists, complete digital intake forms prior to their visit, and message their care provider securely between sessions'
          ),
        },
        {
          id: 'v-c2',
          code: 'REQ-C02',
          title: 'Clinician Daily Schedule, Note Templates & In-Call Intake Access',
          description:
            'Clinicians view a daily schedule, use session note templates, and access patient intake history in one click during calls.',
          category: 'Clinician Workflow',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            "daily schedule view, session note templates, and one-click access to each patient's intake history during a call"
          ),
        },
        {
          id: 'v-c3',
          code: 'REQ-C03',
          title: 'Stripe Out-of-Pocket Payments & 24-Hour SMS Reminders',
          description:
            'Process out-of-pocket visit payments via Stripe and send SMS cancellation reminders 24 hours prior to sessions.',
          category: 'Billing & Notifications',
          priority: PriorityLevel.HIGH,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            'support Stripe payments for out-of-pocket visits and handle appointment cancellation reminders via SMS 24 hours before the session'
          ),
        },
      ],
      unclearRequirements: [
        {
          id: 'v-u1',
          code: 'REQ-U01',
          title: 'Conditional EHR Sync Timing',
          description:
            'Leaves EHR integration undecided between immediate MVP or later phase without naming the EHR vendor.',
          category: 'Integrations',
          impact: PriorityLevel.CRITICAL,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'Vendor (Epic, Athenahealth, SimplePractice) and HL7/FHIR scope are unspecified.',
          impactCategory: 'Budget',
          clientAssumption:
            'Syncing our EHR is an optional add-on we can decide on casually once we see the quote.',
          builderReality:
            'EHR integrations require vendor sandbox fees, HL7/FHIR mapping, and marketplace security reviews that can add months and double integration cost.',
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            'sync with our EHR system later on, or maybe right away depending on cost'
          ),
          linkedQuestionId: 'v-q1',
          resolved: false,
        },
        {
          id: 'v-u2',
          code: 'REQ-U02',
          title: 'Undefined "Web and Mobile Application" Delivery Format',
          description:
            'Mentions web and mobile without clarifying responsive mobile web vs. separate native iOS and Android apps.',
          category: 'Platform',
          impact: PriorityLevel.HIGH,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'Native App Store builds vs. responsive browser WebRTC carry vastly different cost and review timelines.',
          impactCategory: 'Timeline',
          clientAssumption:
            'Building for web and mobile means one unified build that works everywhere at the same price.',
          builderReality:
            'Native iOS/Android apps add Apple/Google store review cycles, push notification infrastructure, and separate mobile QA.',
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            'telehealth web and mobile application'
          ),
          linkedQuestionId: 'v-q2',
          resolved: false,
        },
        {
          id: 'v-u3',
          code: 'REQ-U03',
          title: 'Unachievable "Video Calls That Never Drop" Expectation',
          description:
            'Phrased as an absolute zero-drop guarantee without defining adaptive bitrate or audio/phone fallbacks.',
          category: 'Media & Reliability',
          impact: PriorityLevel.HIGH,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'Consumer Wi-Fi/cellular drops are outside software control; graceful fallback behavior must be agreed upon.',
          impactCategory: 'Functionality',
          clientAssumption:
            'The engineering team can guarantee 100% uninterrupted HD video on any patient home connection.',
          builderReality:
            'Reliable telehealth requires adaptive WebRTC bitrates, automatic reconnects, audio-only downgrade, and PSTN dial-in backup.',
          evidence: buildVerifiedEvidence(
            VERVECARE_RAW_REQUEST,
            'high-quality video calls that never drop'
          ),
          resolved: false,
        },
      ],
      missingRequirements: [
        {
          id: 'v-m1',
          code: 'REQ-M01',
          title: 'Healthcare Privacy Jurisdiction & Signed BAA Vendors',
          category: 'Regulatory & Compliance',
          importance: PriorityLevel.CRITICAL,
          classification: RequirementClassification.MISSING,
          rationale:
            'Healthcare platforms require explicit regulatory jurisdiction (HIPAA, PHIPA, GDPR) and BAA-eligible video, SMS, and hosting vendors.',
          recommendedQuestion:
            'Which privacy regulations apply (e.g., US HIPAA, Canadian PHIPA), and which BAA-covered video/SMS vendors will VerveCare contract with?',
          evidence: null,
          status: 'Added to Questions',
        },
        {
          id: 'v-m2',
          code: 'REQ-M02',
          title: 'Telehealth Informed Consent & Crisis Escalation Disclaimers',
          category: 'Clinical Safety',
          importance: PriorityLevel.CRITICAL,
          classification: RequirementClassification.MISSING,
          rationale:
            'Therapy apps require informed telehealth consent capture and non-emergency messaging disclaimers (e.g., 988 routing).',
          recommendedQuestion:
            'What informed consent agreements and non-emergency crisis disclaimers are required by your clinical compliance lead?',
          evidence: null,
          status: 'Open',
        },
        {
          id: 'v-m3',
          code: 'REQ-M03',
          title: 'Refund, No-Show & Late Cancellation Policy',
          category: 'Commercial Logic',
          importance: PriorityLevel.HIGH,
          classification: RequirementClassification.MISSING,
          rationale:
            'Stripe payments and 24-hour SMS reminders are requested, but refund automation and no-show fee rules are omitted.',
          recommendedQuestion:
            'What automated refund or late-cancellation charge rules should apply inside the 24-hour window?',
          evidence: null,
          status: 'Open',
        },
      ],
      vagueTerms: [
        {
          id: 'v-v1',
          term: 'fully compliant and super secure',
          category: 'Security',
          severity: RiskSeverity.CRITICAL,
          contextQuote:
            'Because this is healthcare, everything obviously needs to be fully compliant and super secure.',
          ...verveVague1,
          whyAmbiguous:
            'Lacks named compliance framework, encryption standards, session timeout rules, and audit log retention.',
          measurableAlternatives: [
            'HIPAA-aligned architecture with signed BAAs, AES-256 at rest, TLS 1.3 in transit, and immutable PHI audit logs',
          ],
        },
        {
          id: 'v-v2',
          term: 'high-quality video calls that never drop',
          category: 'Performance',
          severity: RiskSeverity.HIGH,
          contextQuote:
            'We also expect high-quality video calls that never drop, plus an easy onboarding flow for older patients.',
          ...verveVague2,
          whyAmbiguous: 'No software can guarantee zero drops on unstable home networks.',
          measurableAlternatives: [
            'Adaptive WebRTC 720p video with automatic audio fallback below 300 kbps and auto-reconnect within 5 seconds',
          ],
        },
        {
          id: 'v-v3',
          term: 'easy onboarding flow for older patients',
          category: 'Design',
          severity: RiskSeverity.MEDIUM,
          contextQuote: 'plus an easy onboarding flow for older patients.',
          ...verveVague3,
          whyAmbiguous: 'Needs measurable accessibility and pre-call device test specifications.',
          measurableAlternatives: [
            'WCAG 2.1 AA contrast, minimum 16px body type, passwordless SMS/magic-link login, and pre-call camera/mic check',
          ],
        },
        {
          id: 'v-v4',
          term: 'maybe right away depending on cost',
          category: 'Integration',
          severity: RiskSeverity.CRITICAL,
          contextQuote:
            'Ideally we want to sync with our EHR system later on, or maybe right away depending on cost.',
          ...verveVague4,
          whyAmbiguous: 'Binary pricing uncertainty around EHR API licensing and mapping.',
          measurableAlternatives: [
            'Deliver itemized optional add-on quote for named EHR vendor separate from core telehealth MVP',
          ],
        },
      ],
      risks: [
        {
          id: 'v-r1',
          code: 'RSK-01',
          title: 'PHI Exposure via Unencrypted 24-Hour SMS Reminders',
          category: 'Compliance',
          severity: RiskSeverity.CRITICAL,
          likelihood: 'High',
          rootCause:
            'Standard SMS is unencrypted; including therapist specialty or visit details violates HIPAA privacy rules.',
          linkedRequirementCodes: ['REQ-C03', 'REQ-M01'],
          businessImpact: 'Regulatory penalties and blocked clinical compliance sign-off.',
          mitigationStrategy:
            'Send strictly PHI-free SMS text linking into the authenticated patient portal.',
          status: RiskStatus.OPEN,
        },
        {
          id: 'v-r2',
          code: 'RSK-02',
          title: 'EHR Vendor Marketplace Approval Bottlenecks',
          category: 'Integration',
          severity: RiskSeverity.CRITICAL,
          likelihood: 'High',
          rootCause: 'Conditional EHR sync lacks vendor name and API certification timeline.',
          linkedRequirementCodes: ['REQ-U01'],
          businessImpact: 'Can stall production release indefinitely waiting on EHR vendor review.',
          mitigationStrategy: 'Isolate EHR integration as Phase 2 with structured PDF export in Phase 1.',
          status: RiskStatus.OPEN,
        },
      ],
      clarificationQuestions: [
        {
          id: 'v-q1',
          code: 'CLQ-01',
          topic: 'Technical Architecture',
          priority: PriorityLevel.CRITICAL,
          question:
            'Which EHR vendor do your clinics use, and should we quote EHR synchronization as an itemized Phase 2 add-on?',
          context: 'Removes major integration cost and schedule ambiguity.',
          linkedCodes: ['REQ-U01', 'RSK-02'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'v-q2',
          code: 'CLQ-02',
          topic: 'Product Scope',
          priority: PriorityLevel.HIGH,
          question:
            'Do patients require native iOS/Android App Store apps at launch, or is a no-download mobile browser experience preferred for older patients?',
          context: 'Directly controls platform build scope and patient onboarding friction.',
          linkedCodes: ['REQ-U02'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'v-q3',
          code: 'CLQ-03',
          topic: 'Security & Compliance',
          priority: PriorityLevel.CRITICAL,
          question:
            'Which healthcare privacy jurisdictions apply (e.g., US HIPAA), and will VerveCare sign BAAs with the video and hosting providers?',
          context: 'Mandatory legal prerequisite prior to handling PHI.',
          linkedCodes: ['REQ-M01', 'RSK-01'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
      ],
    },
    analysis: {
      analyzedAt: '2026-11-30T10:52:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [],
      unclearRequirements: [],
      missingRequirements: [],
      vagueTerms: [],
      risks: [],
      clarificationQuestions: [],
    },
    originalAiBrief: verveBriefV1,
    workingBrief: verveBriefV1,
    briefVersions: [
      {
        id: 'v-ver-1',
        versionLabel: 'v1.0 — AI Evidence Baseline',
        createdAt: '2026-11-30T11:15:00Z',
        author: 'ScopeLens Analysis Engine',
        changeSummary: 'Initial evidence extraction from clinical discovery notes.',
        source: 'AI Baseline',
        briefSnapshot: verveBriefV1,
        requirementSnapshots: [
          {
            code: 'REQ-C01',
            title: 'Patient Video Booking, Digital Intake & Secure Messaging',
            category: 'Patient Experience',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified against discovery notes',
          },
          {
            code: 'REQ-C02',
            title: 'Clinician Daily Schedule, Note Templates & In-Call Intake Access',
            category: 'Clinician Workflow',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified against discovery notes',
          },
          {
            code: 'REQ-C03',
            title: 'Stripe Out-of-Pocket Payments & 24-Hour SMS Reminders',
            category: 'Billing & Notifications',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.HIGH,
            evidenceSummary: 'Exact quote verified against discovery notes',
          },
          {
            code: 'REQ-U01',
            title: 'Conditional EHR Sync Timing',
            category: 'Integrations',
            classification: RequirementClassification.UNCLEAR,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'EHR vendor & budget inclusion undecided',
          },
        ],
      },
    ],
    deliverables: [
      {
        id: 'v-d1',
        code: 'DEL-01',
        title: 'Patient Video Appointment Booking, Digital Intake Forms & Secure Messaging',
        category: 'Patient Experience',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C01'],
        completed: false,
      },
      {
        id: 'v-d2',
        code: 'DEL-02',
        title: 'Clinician Daily Schedule View, Session Note Templates & In-Call Intake Panel',
        category: 'Clinician Workflow',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C02'],
        completed: false,
      },
      {
        id: 'v-d3',
        code: 'DEL-03',
        title: 'Stripe Out-of-Pocket Checkout & 24-Hour SMS Cancellation Reminder Flow',
        category: 'Billing & Notifications',
        priority: PriorityLevel.HIGH,
        linkedRequirementCodes: ['REQ-C03'],
        completed: false,
      },
    ],
    blockedDeliverables: [
      {
        id: 'v-b1',
        code: 'BLK-01',
        title: 'EHR System Data Synchronization',
        blockedByCodes: ['REQ-U01'],
        blockingReason: 'EHR vendor and Phase 1 vs. Phase 2 budget decision not yet confirmed.',
      },
      {
        id: 'v-b2',
        code: 'BLK-02',
        title: 'Native iOS & Android App Store Packaging',
        blockedByCodes: ['REQ-U02'],
        blockingReason: 'Blocked pending confirmation of responsive web vs. native mobile delivery.',
      },
      {
        id: 'v-b3',
        code: 'BLK-03',
        title: 'Compliance BAA Architecture & Crisis Escalation Consent Workflow',
        blockedByCodes: ['REQ-M01', 'REQ-M02'],
        blockingReason: 'Privacy jurisdiction, BAA vendors, and clinical disclaimer copy are missing.',
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Project 3: Northstar B2B Commerce Replatform
  // -------------------------------------------------------------------------
  {
    id: 'proj-northstar-03',
    ownerId: DEFAULT_USER_PROFILE.id,
    name: 'Northstar B2B Commerce Replatform',
    clientOrganization: 'Northstar Industrial Supply',
    domain: 'B2B E-Commerce',
    targetTimeline: 'Not stated in request',
    budgetIndication: 'Not stated in request',
    status: ProjectStatus.APPROVED,
    createdAt: '2026-11-22T08:15:00Z',
    updatedAt: '2026-12-01T09:10:00Z',
    originalRequest: {
      id: 'req-orig-03',
      rawText: NORTHSTAR_RAW_REQUEST,
      submittedAt: '2026-11-22T08:15:00Z',
      wordCount: NORTHSTAR_RAW_REQUEST.trim().split(/\s+/).length,
      characterCount: NORTHSTAR_RAW_REQUEST.length,
      sourceChannel: 'RFP Document',
    },
    originalAiAnalysis: {
      analyzedAt: '2026-11-22T08:30:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [
        {
          id: 'n-c1',
          code: 'REQ-C01',
          title: 'Trade Account Login, Contract Tiered Pricing & CSV Bulk Orders',
          description:
            'Authenticated trade accounts view contract-specific tiered pricing, upload CSV part lists, and submit net-30 purchase orders.',
          category: 'Wholesale Ordering',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            NORTHSTAR_RAW_REQUEST,
            'log in, view their contract-specific tiered pricing, upload CSV part lists for quick bulk ordering, and submit purchase orders with net-30 terms'
          ),
        },
        {
          id: 'n-c2',
          code: 'REQ-C02',
          title: 'Sales Rep Customer Impersonation & Quote-to-Order Conversion',
          description:
            'Sales reps impersonate customer accounts to build draft quotes and convert approved quotes directly into orders.',
          category: 'Sales Enablement',
          priority: PriorityLevel.HIGH,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            NORTHSTAR_RAW_REQUEST,
            'impersonate a customer account to build draft quotes on their behalf and convert approved quotes directly into orders'
          ),
        },
        {
          id: 'n-c3',
          code: 'REQ-C03',
          title: '85,000-SKU Faceted Search (Material, Thread Size, Pressure Rating)',
          description:
            'Catalog search indexes 85,000 SKUs with attribute filtering by material, thread size, and pressure rating.',
          category: 'Catalog & Search',
          priority: PriorityLevel.CRITICAL,
          classification: RequirementClassification.CONFIRMED,
          evidence: buildVerifiedEvidence(
            NORTHSTAR_RAW_REQUEST,
            'handle 85,000 SKUs with attribute filtering by material, thread size, and pressure rating'
          ),
        },
      ],
      unclearRequirements: [
        {
          id: 'n-u1',
          code: 'REQ-U01',
          title: 'Undefined Lightweight Marketing CMS Selection',
          description:
            'Delegated CMS choice without defining content types, licensing budget, or ERP product-spec boundaries.',
          category: 'Content Management',
          impact: PriorityLevel.MEDIUM,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason: 'Licensing limits and editorial vs. SKU data ownership are unspecified.',
          impactCategory: 'Functionality',
          clientAssumption:
            'Any lightweight CMS lets marketing freely edit landing pages and product datasheets without technical help.',
          builderReality:
            'Editing 85,000 ERP-mastered SKUs inside a marketing CMS creates dual-source sync conflicts unless CMS scope is strictly limited to editorial blocks.',
          evidence: buildVerifiedEvidence(
            NORTHSTAR_RAW_REQUEST,
            'pick something lightweight our marketing team can update easily'
          ),
          linkedQuestionId: 'n-q1',
          resolved: false,
        },
        {
          id: 'n-u2',
          code: 'REQ-U02',
          title: 'Zero-Downtime Cutover Requirement',
          description:
            'Requests strict zero downtime during cutover without clarifying acceptable checkout freeze windows.',
          category: 'Migration & Cutover',
          impact: PriorityLevel.HIGH,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason:
            'True zero-downtime live order cutover requires complex dual-write synchronization.',
          impactCategory: 'Budget',
          clientAssumption:
            'Switching domains to the new site happens instantaneously with zero paused orders.',
          builderReality:
            'Zero-downtime live order migration requires dual-write ERP/DB sync pipelines; a 30-minute off-hours checkout freeze avoids substantial migration engineering cost.',
          evidence: buildVerifiedEvidence(NORTHSTAR_RAW_REQUEST, 'zero downtime during cutover'),
          linkedQuestionId: 'n-q2',
          resolved: false,
        },
        {
          id: 'n-u3',
          code: 'REQ-U03',
          title: 'Subjective "Best-in-Class SEO" Target',
          description:
            'Broad SEO phrase without defining legacy URL redirect count, structured data, or SSR scope.',
          category: 'SEO & Growth',
          impact: PriorityLevel.MEDIUM,
          classification: RequirementClassification.UNCLEAR,
          ambiguityReason: 'Organic ranking preservation depends on exact legacy URL redirect mapping.',
          impactCategory: 'Design',
          clientAssumption:
            'Launching a modern storefront automatically preserves all existing Google rankings.',
          builderReality:
            'Preserving rankings across 85,000 SKUs requires crawling legacy PHP URLs, edge 301 redirect rules, canonical tags, and server-rendered Product JSON-LD.',
          evidence: buildVerifiedEvidence(NORTHSTAR_RAW_REQUEST, 'best-in-class SEO'),
          resolved: false,
        },
      ],
      missingRequirements: [
        {
          id: 'n-m1',
          code: 'REQ-M01',
          title: 'Net-30 Credit Limit Validation & Tax Exemption Rules',
          category: 'Financial Controls',
          importance: PriorityLevel.CRITICAL,
          classification: RequirementClassification.MISSING,
          rationale:
            'Net-30 purchase orders require knowing whether credit limits and state tax-exemption certificates are validated at checkout.',
          recommendedQuestion:
            'Should checkout enforce live ERP credit-limit holds on net-30 orders and validate uploaded tax-exemption certificates?',
          evidence: null,
          status: 'Added to Questions',
        },
        {
          id: 'n-m2',
          code: 'REQ-M02',
          title: 'Impersonation Audit Trail & Customer Quote Approval Policy',
          category: 'Security & Audit',
          importance: PriorityLevel.HIGH,
          classification: RequirementClassification.MISSING,
          rationale:
            'Sales rep impersonation requires immutable actor audit logs and clear rules on whether customers must approve rep-created orders.',
          recommendedQuestion:
            'Do rep-initiated quotes require written customer click-to-approve before fulfillment, and what audit fields are required?',
          evidence: null,
          status: 'Added to Questions',
        },
      ],
      vagueTerms: [
        {
          id: 'n-v1',
          term: 'faster storefront',
          category: 'Performance',
          severity: RiskSeverity.MEDIUM,
          contextQuote:
            'replatform our wholesale ordering website from an older PHP monolith to a faster storefront.',
          ...northVague1,
          whyAmbiguous: 'No Core Web Vitals or search latency targets defined.',
          measurableAlternatives: [
            'LCP < 1.8s on SKU pages and faceted search P95 < 200ms across 85,000 SKUs',
          ],
        },
        {
          id: 'n-v2',
          term: 'zero downtime during cutover',
          category: 'Architecture',
          severity: RiskSeverity.HIGH,
          contextQuote:
            'We want zero downtime during cutover and best-in-class SEO so we do not lose our organic rankings.',
          ...northVague2,
          whyAmbiguous: 'Strict zero-downtime live order cutover adds dual-write infrastructure cost.',
          measurableAlternatives: [
            '100% read-only catalog uptime with scheduled 30-minute off-hours checkout freeze window',
          ],
        },
        {
          id: 'n-v3',
          term: 'best-in-class SEO',
          category: 'Design',
          severity: RiskSeverity.MEDIUM,
          contextQuote: 'and best-in-class SEO so we do not lose our organic rankings.',
          ...northVague3,
          whyAmbiguous: 'Lacks concrete technical SEO deliverables.',
          measurableAlternatives: [
            'Automated 301 redirect map for indexed PHP SKU URLs, SSR Product schema, and XML sitemaps',
          ],
        },
        {
          id: 'n-v4',
          term: 'something lightweight our marketing team can update easily',
          category: 'Architecture',
          severity: RiskSeverity.LOW,
          contextQuote: 'just pick something lightweight our marketing team can update easily.',
          ...northVague4,
          whyAmbiguous: 'Unclear whether marketing edits SKU specs or only editorial banners.',
          measurableAlternatives: [
            'Headless CMS strictly for homepage banners and guides; ERP remains master for SKU specs',
          ],
        },
      ],
      risks: [
        {
          id: 'n-r1',
          code: 'RSK-01',
          title: 'Organic Traffic Loss from Unmapped Legacy PHP SKU URLs',
          category: 'Technical',
          severity: RiskSeverity.HIGH,
          likelihood: 'Medium',
          rootCause: '85,000 SKU pages require automated 301 redirect rules at launch.',
          linkedRequirementCodes: ['REQ-C03', 'REQ-U03'],
          businessImpact: 'Significant drop in organic industrial search traffic if old URLs 404.',
          mitigationStrategy:
            'Crawl existing PHP sitemap prior to build and verify 301 edge redirect table in staging.',
          status: RiskStatus.OPEN,
        },
        {
          id: 'n-r2',
          code: 'RSK-02',
          title: 'Unchecked Credit Exposure on Net-30 Purchase Orders',
          category: 'Commercial',
          severity: RiskSeverity.HIGH,
          likelihood: 'Medium',
          rootCause: 'Net-30 checkout requested without specifying credit-hold verification.',
          linkedRequirementCodes: ['REQ-C01', 'REQ-M01'],
          businessImpact: 'Delinquent trade accounts could place high-value POs automatically.',
          mitigationStrategy:
            'Route net-30 orders above ERP credit limit into finance approval queue.',
          status: RiskStatus.OPEN,
        },
      ],
      clarificationQuestions: [
        {
          id: 'n-q1',
          code: 'CLQ-01',
          topic: 'Product Scope',
          priority: PriorityLevel.MEDIUM,
          question:
            'Should the CMS manage only marketing banners and guides while SKU specs stay mastered in your ERP?',
          context: 'Prevents dual source-of-truth conflicts across 85,000 SKUs.',
          linkedCodes: ['REQ-U01'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
        {
          id: 'n-q2',
          code: 'CLQ-02',
          topic: 'Technical Architecture',
          priority: PriorityLevel.HIGH,
          question:
            'Is a 30-minute Sunday night checkout freeze acceptable during cutover while keeping product browsing online?',
          context: 'Avoids expensive dual-write legacy database synchronization.',
          linkedCodes: ['REQ-U02', 'RSK-01'],
          clientAnswer: '',
          answered: false,
          selectedForExport: true,
        },
      ],
    },
    analysis: {
      analyzedAt: '2026-11-22T08:30:00Z',
      engineVersion: 'Gemini Structured Evidence Analyzer',
      evidenceVerificationRate: 100,
      confirmedRequirements: [],
      unclearRequirements: [],
      missingRequirements: [],
      vagueTerms: [],
      risks: [],
      clarificationQuestions: [],
    },
    originalAiBrief: northBriefV1,
    workingBrief: northBriefV1,
    briefVersions: [
      {
        id: 'n-ver-1',
        versionLabel: 'v1.0 — AI Evidence Baseline',
        createdAt: '2026-11-22T09:00:00Z',
        author: 'ScopeLens Analysis Engine',
        changeSummary: 'Initial extraction from Northstar RFP document.',
        source: 'AI Baseline',
        briefSnapshot: northBriefV1,
        requirementSnapshots: [
          {
            code: 'REQ-C01',
            title: 'Trade Account Login, Contract Tiered Pricing & CSV Bulk Orders',
            category: 'Wholesale Ordering',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified from RFP',
          },
          {
            code: 'REQ-C02',
            title: 'Sales Rep Customer Impersonation & Quote-to-Order Conversion',
            category: 'Sales Enablement',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.HIGH,
            evidenceSummary: 'Exact quote verified from RFP',
          },
          {
            code: 'REQ-C03',
            title: '85,000-SKU Faceted Search (Material, Thread Size, Pressure Rating)',
            category: 'Catalog & Search',
            classification: RequirementClassification.CONFIRMED,
            priority: PriorityLevel.CRITICAL,
            evidenceSummary: 'Exact quote verified from RFP',
          },
        ],
      },
    ],
    deliverables: [
      {
        id: 'n-d1',
        code: 'DEL-01',
        title: 'Trade Account Authentication, Contract Tiered Pricing & CSV Bulk Order Importer',
        category: 'Wholesale Ordering',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C01'],
        completed: false,
      },
      {
        id: 'n-d2',
        code: 'DEL-02',
        title: 'Sales Rep Customer Impersonation & Quote-to-Order Conversion Workflow',
        category: 'Sales Enablement',
        priority: PriorityLevel.HIGH,
        linkedRequirementCodes: ['REQ-C02'],
        completed: false,
      },
      {
        id: 'n-d3',
        code: 'DEL-03',
        title: '85,000-SKU Faceted Search (Material, Thread Size, Pressure Rating)',
        category: 'Catalog & Search',
        priority: PriorityLevel.CRITICAL,
        linkedRequirementCodes: ['REQ-C03'],
        completed: false,
      },
    ],
    blockedDeliverables: [
      {
        id: 'n-b1',
        code: 'BLK-01',
        title: 'Headless Marketing CMS Integration',
        blockedByCodes: ['REQ-U01'],
        blockingReason: 'CMS platform selection and editorial vs. SKU data boundary not yet confirmed.',
      },
      {
        id: 'n-b2',
        code: 'BLK-02',
        title: 'Production Cutover & Legacy PHP 301 Redirect Deployment',
        blockedByCodes: ['REQ-U02', 'REQ-U03'],
        blockingReason: 'Cutover freeze window and legacy URL sitemap audit are still pending confirmation.',
      },
      {
        id: 'n-b3',
        code: 'BLK-03',
        title: 'Net-30 Credit Hold Checks & Rep Impersonation Audit Logging',
        blockedByCodes: ['REQ-M01', 'REQ-M02'],
        blockingReason: 'Financial credit validation and quote sign-off policies omitted from RFP.',
      },
    ],
  },
];

export function getSeededMockProjects(): ScopeProject[] {
  return INITIAL_MOCK_PROJECTS.map((project) => ({
    ...project,
    analysis: JSON.parse(JSON.stringify(project.originalAiAnalysis)),
  }));
}
