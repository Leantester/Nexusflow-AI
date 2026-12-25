import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuoteTotals,
  filterDocuments,
  filterInvoices,
  formatCurrency,
  getForecastSeries,
  inferActivityCategory,
  summarizeDocuments,
  summarizeInvoices,
  toggleRuleStatus,
  validateDocumentInput,
  validateNewRule,
} from './operations';
import type { AutomationRule, InvoiceRecord, ProcessedDocument } from '../types';

test('formatCurrency formats whole and fractional USD values', () => {
  assert.equal(formatCurrency(64820), '$64,820');
  assert.equal(formatCurrency(840.5), '$840.50');
});

test('getForecastSeries returns distinct datasets for 30d, 90d, and 1yr', () => {
  const short = getForecastSeries('30d');
  const mid = getForecastSeries('90d');
  const long = getForecastSeries('1yr');

  assert.equal(short.points.length, 4);
  assert.equal(mid.points.length, 6);
  assert.equal(long.points.length, 4);
  assert.notEqual(short.projectedTotal, long.projectedTotal);
});

test('calculateQuoteTotals clamps discount within subtotal', () => {
  const totals = calculateQuoteTotals(
    [
      { description: 'Setup', qty: 1, rate: 3000, total: 3000 },
      { description: 'Sync', qty: 2, rate: 500, total: 1000 },
    ],
    500
  );
  assert.deepEqual(totals, { subtotal: 4000, discount: 500, total: 3500 });

  const clamped = calculateQuoteTotals(
    [{ description: 'Setup', qty: 1, rate: 1000, total: 1000 }],
    5000
  );
  assert.equal(clamped.total, 0);
  assert.equal(clamped.discount, 1000);
});

test('filterInvoices and summarizeInvoices compute accurate subsets and totals', () => {
  const sample: InvoiceRecord[] = [
    {
      id: 'INV-1',
      vendor: 'CloudScale',
      amountValue: 1450,
      amountLabel: '$1,450',
      date: 'Yesterday',
      dueDate: 'Jan 12',
      category: 'Infrastructure',
      text: 'Hosting',
      status: 'Pending',
    },
    {
      id: 'INV-2',
      vendor: 'Apex Legal',
      amountValue: 3200,
      amountLabel: '$3,200',
      date: '2 days ago',
      dueDate: 'Jan 15',
      category: 'Legal',
      text: 'Review',
      status: 'Approved',
    },
    {
      id: 'INV-3',
      vendor: 'Global Logistics',
      amountValue: 840.5,
      amountLabel: '$840.50',
      date: '3 days ago',
      dueDate: 'Jan 10',
      category: 'Freight',
      text: 'Shipping',
      status: 'On Hold',
    },
  ];

  assert.equal(filterInvoices(sample, 'Pending', '').length, 1);
  assert.equal(filterInvoices(sample, 'All', 'apex').length, 1);
  assert.deepEqual(summarizeInvoices(sample), {
    pendingCount: 1,
    onHoldCount: 1,
    approvedCount: 1,
    totalAtRisk: 2290.5,
  });
});

test('validateNewRule enforces minimum lengths', () => {
  assert.equal(validateNewRule('', 'Send email').valid, false);
  assert.equal(validateNewRule('Invoice overdue', 'No').valid, false);
  assert.equal(validateNewRule('Invoice overdue > 7 days', 'Send polite reminder').valid, true);
});

test('toggleRuleStatus flips only targeted rule', () => {
  const rules: AutomationRule[] = [
    { id: 'r1', trigger: 'Lead created', action: 'Assign owner', status: 'Active', executions: 4 },
    { id: 'r2', trigger: 'Tax mismatch', action: 'Hold invoice', status: 'Paused', executions: 2 },
  ];
  const updated = toggleRuleStatus(rules, 'r1');
  assert.equal(updated[0].status, 'Paused');
  assert.equal(updated[1].status, 'Paused');
});

test('inferActivityCategory maps keywords accurately', () => {
  assert.equal(inferActivityCategory('Prepare quote for Acme'), 'quote');
  assert.equal(inferActivityCategory('Audit pending vendor invoice'), 'invoice');
  assert.equal(inferActivityCategory('Sync HubSpot contacts'), 'sync');
  assert.equal(inferActivityCategory('Run cash flow forecast'), 'forecast');
  assert.equal(inferActivityCategory('Check Monday checklist'), 'general');
});

test('filterDocuments, summarizeDocuments, and validateDocumentInput work accurately', () => {
  const docs: ProcessedDocument[] = [
    {
      id: 'd1',
      fileName: 'acme-invoice.pdf',
      documentType: 'Invoice',
      party: 'Acme Hosting',
      referenceNumber: 'INV-101',
      issueDate: 'Jan 02',
      totalAmount: '$900',
      summary: 'Hosting bill',
      extractedFields: [],
      validationNotes: [],
      destination: 'QuickBooks Online',
      status: 'Needs review',
      processedAt: 'Just now',
    },
    {
      id: 'd2',
      fileName: 'beta-msa.pdf',
      documentType: 'Contract',
      party: 'Beta Corp',
      referenceNumber: 'MSA-202',
      issueDate: 'Jan 01',
      totalAmount: '$12,000',
      summary: 'Signed MSA',
      extractedFields: [],
      validationNotes: [],
      destination: 'HubSpot CRM · Files',
      status: 'Synced',
      processedAt: '1d ago',
    },
  ];

  assert.equal(filterDocuments(docs, 'Invoice', '').length, 1);
  assert.equal(filterDocuments(docs, 'All', 'beta').length, 1);
  assert.deepEqual(summarizeDocuments(docs), {
    totalCount: 2,
    reviewCount: 1,
    syncedCount: 1,
    flaggedCount: 0,
  });

  assert.equal(validateDocumentInput('', 'Valid invoice text content').valid, false);
  assert.equal(validateDocumentInput('inv.txt', 'short').valid, false);
  assert.equal(validateDocumentInput('inv.txt', 'Invoice INV-100 Total $450.00').valid, true);
});
