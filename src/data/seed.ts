import type {
  ActivityEntry,
  AgentItem,
  AutomationRule,
  BackupSnapshot,
  IntegrationItem,
  InvoiceRecord,
  ProcessedDocument,
  QuoteRecord,
  TeamMember,
} from '../types';

export const INITIAL_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act-1',
    prompt: 'Prepare proposal for Delta Logistics using Q4 contract rates',
    summary: 'Drafted quote Q-2027-8912 totaling $6,000 with an estimated 78% gross margin.',
    actionsTaken: [
      'Reviewed Delta Logistics account history in HubSpot',
      'Applied standard annual discount tier',
      'Saved draft PDF and follow-up email in Gmail',
    ],
    timeSavedMins: 45,
    timestamp: '10m ago',
    category: 'quote',
  },
  {
    id: 'act-2',
    prompt: 'Review incoming vendor invoices for tax and PO mismatches',
    summary: 'Audited 12 invoices and flagged 1 tax-rate discrepancy on INV-9021 ($142.50 variance).',
    actionsTaken: [
      'Matched invoice lines against open purchase orders',
      'Checked state tax rates for Delaware nexus',
      'Queued vendor adjustment note for finance review',
    ],
    timeSavedMins: 60,
    timestamp: '1h ago',
    category: 'invoice',
  },
  {
    id: 'act-3',
    prompt: 'Reconcile paid Stripe invoices with QuickBooks ledger',
    summary: 'Matched 28 payouts totaling $19,420 with zero unmatched entries.',
    actionsTaken: [
      'Pulled settled Stripe transfers from the past 7 days',
      'Updated invoice statuses in QuickBooks Online',
    ],
    timeSavedMins: 28,
    timestamp: '3h ago',
    category: 'sync',
  },
];

export const INITIAL_AGENTS: AgentItem[] = [
  {
    id: 'ag-1',
    name: 'Lead-to-Quote Assistant',
    description: 'Drafts itemized proposals from HubSpot deal notes and prepares client follow-up emails.',
    channel: 'HubSpot · Gmail',
    status: 'Active',
    runsToday: 42,
    lastRun: '10m ago',
  },
  {
    id: 'ag-2',
    name: 'Invoice Exception Reviewer',
    description: 'Cross-checks vendor invoices against purchase orders and flags tax or unit-rate mismatches.',
    channel: 'QuickBooks · Gmail',
    status: 'Active',
    runsToday: 19,
    lastRun: '1h ago',
  },
  {
    id: 'ag-3',
    name: 'Payment Follow-Up Assistant',
    description: 'Schedules polite reminders for invoices past Net 30 and logs client replies in the CRM.',
    channel: 'QuickBooks · Stripe',
    status: 'Active',
    runsToday: 11,
    lastRun: '2h ago',
  },
  {
    id: 'ag-4',
    name: 'Weekly Cash Flow Digest',
    description: 'Compiles MRR, receivables, and 90-day runway projections every Monday morning.',
    channel: 'Stripe · QuickBooks',
    status: 'Paused',
    runsToday: 0,
    lastRun: 'Mon, 8:00 AM',
  },
];

export const INITIAL_QUOTES: QuoteRecord[] = [
  {
    id: 'q-1',
    quoteNumber: 'Q-2027-8912',
    clientName: 'Delta Logistics',
    projectScope: 'CRM pipeline sync and automated invoice approval workflow',
    summary: 'Prepared proposal for Delta Logistics',
    lineItems: [
      { description: 'Workflow Automation Setup', qty: 1, rate: 3500, total: 3500 },
      { description: 'CRM & Accounting Sync', qty: 1, rate: 1800, total: 1800 },
      { description: 'Invoice Review Configuration', qty: 1, rate: 1200, total: 1200 },
    ],
    subtotal: 6500,
    discount: 500,
    total: 6000,
    marginAnalysis: 'Estimated gross margin: 78%. Suggested terms: Net 30 with 50% deposit.',
    upsellSuggestion: 'Quarterly cash-flow review package ($450/mo).',
    status: 'Sent',
    createdAt: 'Today, 9:40 AM',
  },
  {
    id: 'q-2',
    quoteNumber: 'Q-2027-8904',
    clientName: 'Northwind Supply',
    projectScope: 'Accounts payable exception auditing for multi-state vendors',
    summary: 'Prepared proposal for Northwind Supply',
    lineItems: [
      { description: 'PO Matching Ruleset', qty: 1, rate: 2800, total: 2800 },
      { description: 'Tax Nexus Table Integration', qty: 1, rate: 1400, total: 1400 },
    ],
    subtotal: 4200,
    discount: 200,
    total: 4000,
    marginAnalysis: 'Estimated gross margin: 74%. Suggested terms: Net 15.',
    status: 'Accepted',
    createdAt: 'Dec 19',
  },
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'INV-9021',
    vendor: 'CloudScale Infrastructure',
    amountValue: 1450,
    amountLabel: '$1,450.00',
    date: 'Yesterday',
    dueDate: 'Jan 12',
    category: 'Infrastructure',
    text: 'Cloud hosting compute resources and storage. Subtotal $1,300.00 + Tax (10.5%) $150.00.',
    status: 'Pending',
  },
  {
    id: 'INV-9022',
    vendor: 'Apex Legal Counsel',
    amountValue: 3200,
    amountLabel: '$3,200.00',
    date: '2 days ago',
    dueDate: 'Jan 18',
    category: 'Legal',
    text: 'Contract review and compliance filing, Milestone 2. Tax exempt.',
    status: 'Approved',
    audit: {
      status: 'approved',
      riskLevel: 'low',
      discrepancySummary: 'Matches engagement letter EL-2026-14 with no rate or tax discrepancies.',
      recommendedAction: 'Ready for scheduled ACH payment on Jan 18.',
      auditLogs: [
        'Verified retainer milestone against approved SOW',
        'Confirmed tax-exempt service classification',
      ],
    },
  },
  {
    id: 'INV-9023',
    vendor: 'Global Logistics Express',
    amountValue: 840.5,
    amountLabel: '$840.50',
    date: '3 days ago',
    dueDate: 'Jan 09',
    category: 'Freight',
    text: 'Freight delivery #883. Billed unit rate $45.00 vs PO contracted rate $42.00.',
    status: 'On Hold',
    audit: {
      status: 'exception_flagged',
      riskLevel: 'medium',
      discrepancySummary: 'Unit rate billed at $45.00 instead of contracted $42.00 on PO-8841 (+7.1%).',
      recommendedAction: 'Request revised invoice reflecting the contracted $42.00 rate before releasing payment.',
      auditLogs: [
        'Matched shipment #883 against Purchase Order PO-8841',
        'Flagged unit price difference of $3.00 per unit',
      ],
    },
  },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'int-hubspot',
    name: 'HubSpot CRM',
    category: 'CRM',
    status: 'Connected',
    lastSync: '2m ago',
    summary: '1,420 contacts · 18 open deals',
  },
  {
    id: 'int-quickbooks',
    name: 'QuickBooks Online',
    category: 'Accounting',
    status: 'Connected',
    lastSync: '5m ago',
    summary: '342 invoices · chart of accounts synced',
  },
  {
    id: 'int-gmail',
    name: 'Google Workspace',
    category: 'Email & Docs',
    status: 'Connected',
    lastSync: 'Just now',
    summary: 'Inbox drafting and proposal delivery enabled',
  },
  {
    id: 'int-stripe',
    name: 'Stripe Billing',
    category: 'Payments',
    status: 'Connected',
    lastSync: '12m ago',
    summary: '$64,820 monthly recurring revenue',
  },
];

export const INITIAL_RULES: AutomationRule[] = [
  {
    id: 'rule-1',
    trigger: 'Invoice remains unpaid 7 days past due',
    action: 'Draft follow-up reminder email and notify owner',
    status: 'Active',
    executions: 42,
  },
  {
    id: 'rule-2',
    trigger: 'New qualified deal enters HubSpot pipeline',
    action: 'Prepare draft quote using standard rate card',
    status: 'Active',
    executions: 18,
  },
  {
    id: 'rule-3',
    trigger: 'Vendor invoice tax rate differs by more than 1%',
    action: 'Place invoice on hold and alert finance lead',
    status: 'Active',
    executions: 7,
  },
];

export const INITIAL_BACKUPS: BackupSnapshot[] = [
  {
    id: 'bk-1',
    timestamp: 'Today, 2:00 AM UTC',
    size: '48.2 MB',
    scope: 'CRM links, quotes, invoices, rules',
    status: 'Verified',
  },
  {
    id: 'bk-2',
    timestamp: 'Yesterday, 2:00 AM UTC',
    size: '47.9 MB',
    scope: 'CRM links, quotes, invoices, rules',
    status: 'Verified',
  },
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Sarah Jenkins',
    email: 'sarah@apexventures.co',
    role: 'Owner',
    lastActive: 'Online',
  },
  {
    id: 'tm-2',
    name: 'Marcus Vance',
    email: 'marcus@apexventures.co',
    role: 'Finance Editor',
    lastActive: '14m ago',
  },
  {
    id: 'tm-3',
    name: 'Priya Nair',
    email: 'priya@apexventures.co',
    role: 'Operations',
    lastActive: '2h ago',
  },
];

export const INITIAL_DOCUMENTS: ProcessedDocument[] = [
  {
    id: 'doc-1',
    fileName: 'cloudscale-jan-invoice.pdf',
    documentType: 'Invoice',
    party: 'CloudScale Infrastructure',
    referenceNumber: 'INV-9021',
    issueDate: 'Jan 03, 2027',
    totalAmount: '$1,450.00',
    summary: 'Monthly compute and storage invoice extracted and matched against vendor profile.',
    extractedFields: [
      { label: 'Vendor', value: 'CloudScale Infrastructure' },
      { label: 'Invoice #', value: 'INV-9021' },
      { label: 'Subtotal', value: '$1,300.00' },
      { label: 'Tax (10.5%)', value: '$150.00' },
    ],
    validationNotes: [
      'Tax rate (10.5%) exceeds configured Delaware nexus rate (8.25%).',
      'Due date detected as Jan 12, 2027.',
    ],
    destination: 'QuickBooks Online',
    status: 'Needs review',
    processedAt: '22m ago',
  },
  {
    id: 'doc-2',
    fileName: 'northwind-msa-signed.pdf',
    documentType: 'Contract',
    party: 'Northwind Supply',
    referenceNumber: 'MSA-2027-04',
    issueDate: 'Dec 19, 2026',
    totalAmount: '$4,000',
    summary: 'Signed master services agreement archived and linked to the HubSpot account.',
    extractedFields: [
      { label: 'Client', value: 'Northwind Supply' },
      { label: 'Term', value: '12 months' },
      { label: 'Payment terms', value: 'Net 15' },
      { label: 'Renewal', value: 'Auto-renew with 30-day notice' },
    ],
    validationNotes: [
      'Both signatures detected and dated.',
      'Payment terms match quote Q-2027-8904.',
    ],
    destination: 'HubSpot CRM · Files',
    status: 'Synced',
    processedAt: 'Yesterday',
  },
  {
    id: 'doc-3',
    fileName: 'global-logistics-po8841.txt',
    documentType: 'Purchase Order',
    party: 'Global Logistics Express',
    referenceNumber: 'PO-8841',
    issueDate: 'Dec 14, 2026',
    totalAmount: '$784.00',
    summary: 'Approved freight purchase order at $42.00 per unit for shipment #883.',
    extractedFields: [
      { label: 'Vendor', value: 'Global Logistics Express' },
      { label: 'PO number', value: 'PO-8841' },
      { label: 'Contracted unit rate', value: '$42.00' },
      { label: 'Units', value: '18' },
    ],
    validationNotes: [
      'Variance flagged when cross-checked against INV-9023 ($45.00 billed).',
    ],
    destination: 'QuickBooks Online · Vendor POs',
    status: 'Flagged',
    processedAt: '3d ago',
  },
];
