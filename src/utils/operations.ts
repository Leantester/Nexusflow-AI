import type {
  AutomationRule,
  DocumentType,
  ForecastHorizon,
  ForecastPoint,
  InvoiceRecord,
  InvoiceStatus,
  ProcessedDocument,
  QuoteLineItem,
} from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getForecastSeries(horizon: ForecastHorizon): {
  points: ForecastPoint[];
  projectedTotal: string;
  runwayMonths: number;
  summary: string;
} {
  if (horizon === '30d') {
    return {
      points: [
        { label: 'Wk 1', actual: 15200, forecast: 15000 },
        { label: 'Wk 2', actual: 16400, forecast: 16100 },
        { label: 'Wk 3', actual: null, forecast: 17300 },
        { label: 'Wk 4', actual: null, forecast: 18500 },
      ],
      projectedTotal: '$67,400',
      runwayMonths: 34,
      summary: 'Next 30 days cash inflow projection',
    };
  }

  if (horizon === '1yr') {
    return {
      points: [
        { label: 'Q1', actual: 182000, forecast: 178000 },
        { label: 'Q2', actual: null, forecast: 214000 },
        { label: 'Q3', actual: null, forecast: 249000 },
        { label: 'Q4', actual: null, forecast: 292000 },
      ],
      projectedTotal: '$937,000',
      runwayMonths: 38,
      summary: 'Annualized revenue outlook based on current contracts',
    };
  }

  return {
    points: [
      { label: 'Oct', actual: 46000, forecast: 45000 },
      { label: 'Nov', actual: 52500, forecast: 51000 },
      { label: 'Dec', actual: 58200, forecast: 57500 },
      { label: 'Jan', actual: 64820, forecast: 63500 },
      { label: 'Feb', actual: null, forecast: 71000 },
      { label: 'Mar', actual: null, forecast: 79400 },
    ],
    projectedTotal: '$215,220',
    runwayMonths: 34,
    summary: 'Rolling 90-day revenue and cash runway outlook',
  };
}

export function calculateQuoteTotals(
  items: QuoteLineItem[],
  discount: number
): { subtotal: number; discount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const safeDiscount = Math.max(0, Math.min(discount, subtotal));
  return {
    subtotal,
    discount: safeDiscount,
    total: subtotal - safeDiscount,
  };
}

export function filterInvoices(
  invoices: InvoiceRecord[],
  statusFilter: 'All' | InvoiceStatus,
  searchQuery: string
): InvoiceRecord[] {
  const query = searchQuery.trim().toLowerCase();
  return invoices.filter((inv) => {
    const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
    const matchesQuery =
      !query ||
      inv.id.toLowerCase().includes(query) ||
      inv.vendor.toLowerCase().includes(query) ||
      inv.category.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });
}

export function summarizeInvoices(invoices: InvoiceRecord[]): {
  pendingCount: number;
  onHoldCount: number;
  approvedCount: number;
  totalAtRisk: number;
} {
  return invoices.reduce(
    (acc, inv) => {
      if (inv.status === 'Pending') {
        acc.pendingCount += 1;
        acc.totalAtRisk += inv.amountValue;
      } else if (inv.status === 'On Hold') {
        acc.onHoldCount += 1;
        acc.totalAtRisk += inv.amountValue;
      } else {
        acc.approvedCount += 1;
      }
      return acc;
    },
    { pendingCount: 0, onHoldCount: 0, approvedCount: 0, totalAtRisk: 0 }
  );
}

export function validateNewRule(
  trigger: string,
  action: string
): { valid: boolean; error?: string } {
  if (!trigger.trim() || trigger.trim().length < 5) {
    return { valid: false, error: 'Describe a trigger condition (at least 5 characters).' };
  }
  if (!action.trim() || action.trim().length < 5) {
    return { valid: false, error: 'Describe the action to run (at least 5 characters).' };
  }
  return { valid: true };
}

export function toggleRuleStatus(rules: AutomationRule[], id: string): AutomationRule[] {
  return rules.map((rule) =>
    rule.id === id
      ? { ...rule, status: rule.status === 'Active' ? 'Paused' : 'Active' }
      : rule
  );
}

export function inferActivityCategory(prompt: string): 'quote' | 'invoice' | 'sync' | 'forecast' | 'general' {
  const lower = prompt.toLowerCase();
  if (lower.includes('quote') || lower.includes('proposal')) return 'quote';
  if (lower.includes('invoice') || lower.includes('audit') || lower.includes('tax')) return 'invoice';
  if (lower.includes('sync') || lower.includes('hubspot') || lower.includes('quickbooks')) return 'sync';
  if (lower.includes('forecast') || lower.includes('cash') || lower.includes('runway')) return 'forecast';
  return 'general';
}

export function filterDocuments(
  docs: ProcessedDocument[],
  typeFilter: 'All' | DocumentType,
  searchQuery: string
): ProcessedDocument[] {
  const q = searchQuery.trim().toLowerCase();
  return docs.filter((doc) => {
    const matchesType = typeFilter === 'All' || doc.documentType === typeFilter;
    const matchesQuery =
      !q ||
      doc.fileName.toLowerCase().includes(q) ||
      doc.party.toLowerCase().includes(q) ||
      doc.referenceNumber.toLowerCase().includes(q) ||
      doc.destination.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });
}

export function summarizeDocuments(docs: ProcessedDocument[]): {
  totalCount: number;
  reviewCount: number;
  syncedCount: number;
  flaggedCount: number;
} {
  return docs.reduce(
    (acc, doc) => {
      acc.totalCount += 1;
      if (doc.status === 'Needs review') acc.reviewCount += 1;
      else if (doc.status === 'Synced') acc.syncedCount += 1;
      else acc.flaggedCount += 1;
      return acc;
    },
    { totalCount: 0, reviewCount: 0, syncedCount: 0, flaggedCount: 0 }
  );
}

export function validateDocumentInput(
  fileName: string,
  content: string
): { valid: boolean; error?: string } {
  if (!fileName.trim()) {
    return { valid: false, error: 'Provide a file name or choose a file.' };
  }
  if (!content.trim() || content.trim().length < 10) {
    return { valid: false, error: 'Paste at least a short excerpt of document text (10+ characters).' };
  }
  return { valid: true };
}
