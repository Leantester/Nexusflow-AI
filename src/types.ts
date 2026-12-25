export type NavTab =
  | 'overview'
  | 'agents'
  | 'documents'
  | 'quotes'
  | 'invoices'
  | 'integrations'
  | 'rules'
  | 'security';

export type ForecastHorizon = '30d' | '90d' | '1yr';

export interface ActivityEntry {
  id: string;
  prompt: string;
  summary: string;
  actionsTaken: string[];
  timeSavedMins: number;
  timestamp: string;
  category: 'quote' | 'invoice' | 'sync' | 'forecast' | 'general';
}

export interface AgentItem {
  id: string;
  name: string;
  description: string;
  channel: string;
  status: 'Active' | 'Paused';
  runsToday: number;
  lastRun: string;
}

export interface QuoteLineItem {
  description: string;
  qty: number;
  rate: number;
  total: number;
}

export interface QuoteRecord {
  id: string;
  quoteNumber: string;
  clientName: string;
  projectScope: string;
  summary: string;
  lineItems: QuoteLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  marginAnalysis: string;
  upsellSuggestion?: string;
  status: 'Draft' | 'Sent' | 'Accepted';
  createdAt: string;
}

export type InvoiceStatus = 'Pending' | 'On Hold' | 'Approved';

export interface InvoiceAuditResult {
  status: 'approved' | 'exception_flagged';
  riskLevel: 'low' | 'medium' | 'high';
  discrepancySummary: string;
  recommendedAction: string;
  auditLogs: string[];
}

export interface InvoiceRecord {
  id: string;
  vendor: string;
  amountValue: number;
  amountLabel: string;
  date: string;
  dueDate: string;
  category: string;
  text: string;
  status: InvoiceStatus;
  audit?: InvoiceAuditResult;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  status: 'Connected' | 'Disconnected';
  lastSync: string;
  summary: string;
}

export interface AutomationRule {
  id: string;
  trigger: string;
  action: string;
  status: 'Active' | 'Paused';
  executions: number;
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  size: string;
  scope: string;
  status: 'Verified';
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Finance Editor' | 'Operations' | 'Viewer';
  lastActive: string;
}

export interface ForecastPoint {
  label: string;
  actual: number | null;
  forecast: number;
}

export type DocumentType = 'Invoice' | 'Contract' | 'Receipt' | 'Purchase Order';

export type DocumentStatus = 'Needs review' | 'Synced' | 'Flagged';

export interface DocumentField {
  label: string;
  value: string;
}

export interface ProcessedDocument {
  id: string;
  fileName: string;
  documentType: DocumentType;
  party: string;
  referenceNumber: string;
  issueDate: string;
  totalAmount: string;
  summary: string;
  extractedFields: DocumentField[];
  validationNotes: string[];
  destination: string;
  status: DocumentStatus;
  processedAt: string;
}
