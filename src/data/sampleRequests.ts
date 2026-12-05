import { CreateProjectInput } from '../types/scope';

export interface SampleRequestTemplate {
  id: string;
  label: string;
  name: string;
  clientOrganization: string;
  domain: string;
  targetTimeline: string;
  budgetIndication: string;
  sourceChannel: CreateProjectInput['sourceChannel'];
  rawRequestText: string;
  sampleFollowUpText: string;
}

export const SAMPLE_CLIENT_REQUESTS: SampleRequestTemplate[] = [
  {
    id: 'tpl-hotel-site',
    label: 'Boutique Hotel Website',
    name: 'Halcyon Boutique Hotel Website',
    clientOrganization: 'Halcyon Hospitality',
    domain: 'Hospitality & Web',
    targetTimeline: 'Quickly (No date stated)',
    budgetIndication: 'Not specified',
    sourceChannel: 'Email',
    rawRequestText: `Hi! We need a modern website built quickly for our boutique hotel, Halcyon House. Guests should be able to browse our 18 rooms with photo galleries, log into a guest portal to view their reservation details, and submit spa booking requests online.

It should connect seamlessly with our booking engine in real time so room availability is always accurate. Please make the design look luxury and super fast on mobile. Also if possible we'd love a multi-language toggle and an AI concierge chat widget.`,
    sampleFollowUpText: `Thanks for the great questions! Quick update from our owners:
1. We confirmed we only need English for launch — let's drop the multi-language toggle for now.
2. Our booking engine is Cloudbeds, and a 15-minute availability sync is totally fine instead of real-time.
3. We definitely want to add a gift voucher purchase page powered by Stripe before launch.
4. For the spa booking requests, we also want guests to receive an instant SMS confirmation automatically, and we need the site live before our Memorial Day weekend rush.`,
  },
  {
    id: 'tpl-saas-analytics',
    label: 'B2B Carbon Reporting SaaS',
    name: 'EcoLedger ESG Reporting Platform',
    clientOrganization: 'EcoLedger Advisory',
    domain: 'Climate & Compliance SaaS',
    targetTimeline: '12 Weeks (Before Annual Audit Cycle)',
    budgetIndication: 'Not specified',
    sourceChannel: 'Email',
    rawRequestText: `We are launching a B2B web platform for mid-market manufacturers to track Scope 1 and Scope 2 carbon emissions. Sustainability managers need to upload monthly utility bills (CSV or PDF), map energy usage by factory location, and export board-ready compliance reports in PDF format.

Admins should be able to invite external auditors with read-only access to verify submitted calculations and leave review comments. We also need a dashboard comparing year-over-year emissions across facilities.

Ideally the PDF bill extraction should be super accurate using AI, and the system needs to be fast, intuitive, and scalable to hundreds of enterprise tenants. We'd like to integrate seamlessly with QuickBooks or SAP if that doesn't add too much time. Let's aim to launch in 12 weeks before our clients' annual audit cycle.`,
    sampleFollowUpText: `Following up after our internal sync:
1. Let's defer QuickBooks and SAP integrations to Phase 2 and stick to CSV/PDF uploads for v1.
2. External auditors must also be able to digitally sign off and lock a reporting period so factory managers can't edit numbers afterward.
3. For AI PDF extraction, 90% accuracy with a human review confirmation step works for us.
4. Also our largest prospect asked if we can support Scope 3 supplier emissions too — maybe we can squeeze in a lightweight version of that before launch?`,
  },
  {
    id: 'tpl-field-service',
    label: 'Solar Field Inspection App',
    name: 'HelioGrid Field Technician App',
    clientOrganization: 'HelioGrid Energy Services',
    domain: 'Field Operations & CleanTech',
    targetTimeline: 'Q1 Pilot Rollout',
    budgetIndication: 'Not specified',
    sourceChannel: 'Discovery Call Notes',
    rawRequestText: `Our solar maintenance technicians need a mobile app to log site inspections at commercial rooftop installations. Technicians must capture geotagged photos of inverters and panels, complete a 25-point safety checklist, and collect a digital sign-off from the site manager before closing a ticket.

Operations dispatchers back at HQ need a web console to schedule weekly maintenance routes and view failed inspection alerts immediately. Reports should automatically sync to our CRM so account managers can send repair quotes.

Since technicians work on rooftops with poor cell signal, everything needs to work reliably offline and look super modern. We also want smart predictive maintenance alerts eventually if feasible.`,
    sampleFollowUpText: `Here are the answers from our operations director:
1. Our CRM is HubSpot — we only need completed inspection PDF links pushed into HubSpot deals.
2. We confirmed technicians use company-issued iPads (iOS 17+), so we don't need Android for the pilot.
3. We need to add barcode scanning for inverter serial numbers on the 25-point checklist.
4. Also the sales team wants customers to get a self-service portal later, or maybe a simple status link right away so they stop calling dispatch.`,
  },
];

export const DEFAULT_SAMPLE_FOLLOWUP = `Thanks for sending those clarification questions! Here is where our team landed:
1. For NetSuite ERP invoice sync, one-way read polling every 5 minutes into the portal is completely fine for Phase 1 — we do not need write-back.
2. Let's formally defer the AI forecasting widget and smart route optimization to Phase 2 so we protect our early July target.
3. We do need to add a carrier onboarding invite link so regional carriers can upload their insurance certificates before taking shipments.
4. For the 4-hour delay email alert, let's also send an automated SMS text to the assigned dispatcher whenever a high-priority load slips — and ideally add live map pins for trucks if that's quick.`;
