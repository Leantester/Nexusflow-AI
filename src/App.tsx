import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AgentsView } from './components/AgentsView';
import { DocumentsView } from './components/DocumentsView';
import { IntegrationsView } from './components/IntegrationsView';
import { InvoicesView } from './components/InvoicesView';
import { OverviewView } from './components/OverviewView';
import { QuotesView } from './components/QuotesView';
import { RulesView } from './components/RulesView';
import { SecurityView } from './components/SecurityView';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_ACTIVITY,
  INITIAL_AGENTS,
  INITIAL_BACKUPS,
  INITIAL_DOCUMENTS,
  INITIAL_INTEGRATIONS,
  INITIAL_INVOICES,
  INITIAL_QUOTES,
  INITIAL_RULES,
  INITIAL_TEAM,
} from './data/seed';
import type {
  ActivityEntry,
  AgentItem,
  AutomationRule,
  BackupSnapshot,
  DocumentStatus,
  DocumentType,
  IntegrationItem,
  InvoiceRecord,
  InvoiceStatus,
  NavTab,
  ProcessedDocument,
  QuoteRecord,
  TeamMember,
} from './types';
import {
  inferActivityCategory,
  toggleRuleStatus,
} from './utils/operations';

const TAB_LABELS: Record<NavTab, string> = {
  overview: 'Command Dashboard',
  agents: 'AI Agent Orchestrator',
  documents: 'AI Document Processing',
  quotes: 'AI Quote Preparation',
  invoices: 'AI Invoice Exceptions',
  integrations: 'CRM & Accounting Hub',
  rules: 'Alert Triggers & Rules',
  security: 'Cloud Security & Team',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [activity, setActivity] = useState<ActivityEntry[]>(INITIAL_ACTIVITY);
  const [agents, setAgents] = useState<AgentItem[]>(INITIAL_AGENTS);
  const [documents, setDocuments] = useState<ProcessedDocument[]>(INITIAL_DOCUMENTS);
  const [quotes, setQuotes] = useState<QuoteRecord[]>(INITIAL_QUOTES);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [rules, setRules] = useState<AutomationRule[]>(INITIAL_RULES);
  const [backups, setBackups] = useState<BackupSnapshot[]>(INITIAL_BACKUPS);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);

  const [isProcessingCommand, setIsProcessingCommand] = useState(false);
  const [isProcessingDocument, setIsProcessingDocument] = useState(false);
  const [isGeneratingQuote, setIsGeneratingQuote] = useState(false);
  const [isAuditingInvoice, setIsAuditingInvoice] = useState(false);

  function showNotice(message: string) {
    setNotice(message);
  }

  async function handleRunCommand(prompt: string) {
    setIsProcessingCommand(true);
    try {
      const res = await fetch('/api/ai/agent-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();

      const entry: ActivityEntry = {
        id: `act-${Date.now()}`,
        prompt,
        summary: data.result || 'Workflow completed successfully.',
        actionsTaken: Array.isArray(data.actionsTaken)
          ? data.actionsTaken
          : ['Synchronized workspace records'],
        timeSavedMins: data.metrics?.timeSavedMins ?? 30,
        timestamp: 'Just now',
        category: inferActivityCategory(prompt),
      };

      setActivity((prev) => [entry, ...prev]);
      showNotice('Autonomous workflow completed and logged.');
    } catch {
      showNotice('Unable to run command right now. Please try again.');
    } finally {
      setIsProcessingCommand(false);
    }
  }

  async function handleTriggerAgent(agent: AgentItem) {
    setAgents((prev) =>
      prev.map((item) =>
        item.id === agent.id
          ? { ...item, runsToday: item.runsToday + 1, lastRun: 'Just now' }
          : item
      )
    );
    await handleRunCommand(`Run ${agent.name} across ${agent.channel}`);
  }

  function handleToggleAgent(id: string) {
    setAgents((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Active' ? 'Paused' : 'Active' }
          : item
      )
    );
  }

  async function handleProcessDocument(payload: {
    fileName: string;
    documentType: 'Auto-detect' | DocumentType;
    content: string;
  }): Promise<ProcessedDocument | null> {
    setIsProcessingDocument(true);
    try {
      const res = await fetch('/api/ai/process-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Document extraction failed');
      const data = await res.json();

      const created: ProcessedDocument = {
        id: `doc-${Date.now()}`,
        fileName: payload.fileName,
        documentType: data.documentType || 'Invoice',
        party: data.party || payload.fileName,
        referenceNumber: data.referenceNumber || `DOC-${Math.floor(1000 + Math.random() * 9000)}`,
        issueDate: data.issueDate || 'Today',
        totalAmount: data.totalAmount || '—',
        summary: data.summary || `Extracted fields from ${payload.fileName}.`,
        extractedFields: Array.isArray(data.extractedFields) ? data.extractedFields : [],
        validationNotes: Array.isArray(data.validationNotes) ? data.validationNotes : [],
        destination: data.destination || 'QuickBooks Online',
        status: 'Needs review',
        processedAt: 'Just now',
      };

      setDocuments((prev) => [created, ...prev]);
      setActivity((prev) => [
        {
          id: `act-${Date.now()}`,
          prompt: `Process document ${payload.fileName}`,
          summary: created.summary,
          actionsTaken: [
            `Classified as ${created.documentType}`,
            `Prepared routing to ${created.destination}`,
          ],
          timeSavedMins: 18,
          timestamp: 'Just now',
          category: 'invoice',
        },
        ...prev,
      ]);
      showNotice(`Extracted ${created.fileName} via Gemini AI and queued for review.`);
      return created;
    } catch {
      showNotice('Could not process that document. Please check the text and retry.');
      return null;
    } finally {
      setIsProcessingDocument(false);
    }
  }

  function handleUpdateDocumentStatus(id: string, status: DocumentStatus) {
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, status } : doc))
    );
    showNotice(
      status === 'Synced'
        ? 'Document approved and synced to destination ledger.'
        : 'Document flagged for review.'
    );
  }

  async function handleCreateQuote(payload: {
    clientName: string;
    projectScope: string;
    budget: string;
  }): Promise<QuoteRecord | null> {
    setIsGeneratingQuote(true);
    try {
      const res = await fetch('/api/ai/generate-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Quote generation failed');
      const data = await res.json();

      const lineItems = Array.isArray(data.lineItems)
        ? data.lineItems
        : [
            { description: 'Workflow Automation Setup', qty: 1, rate: 3500, total: 3500 },
            { description: 'CRM & Accounting Sync', qty: 1, rate: 1800, total: 1800 },
          ];

      const subtotal =
        typeof data.subtotal === 'number'
          ? data.subtotal
          : lineItems.reduce((sum: number, item: any) => sum + (item.total || 0), 0);
      const discount = typeof data.aiDiscount === 'number' ? data.aiDiscount : 500;

      const created: QuoteRecord = {
        id: `q-${Date.now()}`,
        quoteNumber: data.quoteNumber || `Q-2027-${Math.floor(1000 + Math.random() * 9000)}`,
        clientName: payload.clientName,
        projectScope: payload.projectScope,
        summary: data.summary || `Proposal for ${payload.clientName}`,
        lineItems,
        subtotal,
        discount,
        total: typeof data.total === 'number' ? data.total : Math.max(0, subtotal - discount),
        marginAnalysis:
          data.marginAnalysis || 'Estimated gross margin: 78%. Suggested terms: Net 30 with 50% deposit.',
        upsellSuggestion: data.upsellSuggestion,
        status: 'Draft',
        createdAt: 'Just now',
      };

      setQuotes((prev) => [created, ...prev]);
      showNotice(`Draft quote ${created.quoteNumber} prepared successfully.`);
      return created;
    } catch {
      showNotice('Unable to generate quote right now.');
      return null;
    } finally {
      setIsGeneratingQuote(false);
    }
  }

  function handleSendQuote(id: string) {
    setQuotes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status: 'Sent' } : q))
    );
    showNotice('Proposal marked as sent and logged in HubSpot CRM.');
  }

  async function handleAuditInvoice(invoice: InvoiceRecord) {
    setIsAuditingInvoice(true);
    try {
      const res = await fetch('/api/ai/audit-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceText: invoice.text,
          vendorName: invoice.vendor,
          amount: invoice.amountLabel,
        }),
      });
      if (!res.ok) throw new Error('Audit failed');
      const data = await res.json();

      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoice.id
            ? {
                ...inv,
                audit: {
                  status: data.status || 'exception_flagged',
                  riskLevel: data.riskLevel || 'medium',
                  discrepancySummary:
                    data.discrepancySummary || 'Tax rate discrepancy flagged against state nexus.',
                  recommendedAction:
                    data.recommendedAction || 'Request revised invoice and withhold payment.',
                  auditLogs: Array.isArray(data.auditLogs) ? data.auditLogs : [
                    'OCR scanned invoice PDF against Purchase Order',
                    'Cross-referenced tax jurisdiction database'
                  ],
                },
              }
            : inv
        )
      );
      showNotice(`AI exception audit finished for ${invoice.id}.`);
    } catch {
      showNotice('Audit check could not complete.');
    } finally {
      setIsAuditingInvoice(false);
    }
  }

  function handleUpdateInvoiceStatus(id: string, status: InvoiceStatus) {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status } : inv))
    );
    showNotice(
      status === 'Approved'
        ? `Invoice ${id} approved for disbursement.`
        : `Invoice ${id} placed on payment hold.`
    );
  }

  function handleSyncAll() {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.status === 'Connected' ? { ...item, lastSync: 'Just now' } : item
      )
    );
    showNotice('All connected CRM & accounting webhooks verified.');
  }

  function handleToggleIntegration(id: string) {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Connected' ? 'Disconnected' : 'Connected',
              lastSync: item.status === 'Connected' ? item.lastSync : 'Just now',
            }
          : item
      )
    );
  }

  function handleToggleRule(id: string) {
    setRules((prev) => toggleRuleStatus(prev, id));
  }

  function handleAddRule(trigger: string, action: string) {
    setRules((prev) => [
      {
        id: `rule-${Date.now()}`,
        trigger,
        action,
        status: 'Active',
        executions: 0,
      },
      ...prev,
    ]);
    showNotice('New alert trigger rule saved.');
  }

  function handleDeleteRule(id: string) {
    setRules((prev) => prev.filter((r) => r.id !== id));
    showNotice('Automation rule removed.');
  }

  function handleRunBackup() {
    const now = new Date();
    const formatted = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setBackups((prev) => [
      {
        id: `bk-${Date.now()}`,
        timestamp: `Today, ${formatted}`,
        size: '48.4 MB',
        scope: 'CRM links, quotes, invoices, documents, rules',
        status: 'Verified',
      },
      ...prev,
    ]);
    showNotice('AES-256 cloud backup snapshot completed.');
  }

  function handleInviteMember(name: string, email: string, role: TeamMember['role']) {
    setTeam((prev) => [
      ...prev,
      { id: `tm-${Date.now()}`, name, email, role, lastActive: 'Invited' },
    ]);
    showNotice(`Invited ${name} to workspace.`);
  }

  function handleChangeRole(id: string, role: TeamMember['role']) {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  }

  const openExceptionCount = invoices.filter((i) => i.status !== 'Approved').length;
  const openDocumentCount = documents.filter((d) => d.status !== 'Synced').length;
  const activeAgentCount = agents.filter((a) => a.status === 'Active').length;
  const totalQuotesSent = quotes.filter((q) => q.status !== 'Draft').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setNotice(null);
        }}
        openExceptionCount={openExceptionCount}
        openDocumentCount={openDocumentCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-800 bg-slate-900/80 px-6 md:px-10 backdrop-blur-md">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm md:text-base font-bold text-white">
                {TAB_LABELS[activeTab]}
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">NexusFlow AI · 2027 B2B Autonomous Operations</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab(activeTab === 'documents' ? 'quotes' : 'documents');
              setNotice(null);
            }}
            className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl text-xs font-medium shadow-lg shadow-indigo-600/20 whitespace-nowrap shrink-0 transition-all"
          >
            {activeTab === 'documents' ? 'New Proposal' : 'Process Document'}
          </button>
        </header>

        <main className="flex-1 px-6 py-8 md:px-10 md:py-10 overflow-y-auto">
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="mx-auto mb-6 flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-slate-900/90 px-5 py-3 text-xs text-indigo-200 shadow-xl"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                <span>{notice}</span>
              </div>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setNotice(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewView
              activity={activity}
              onRunCommand={handleRunCommand}
              isProcessing={isProcessingCommand}
              openInvoiceCount={openExceptionCount}
              activeAgentCount={activeAgentCount}
              totalQuotesSent={totalQuotesSent}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'agents' && (
            <AgentsView
              agents={agents}
              activity={activity}
              isProcessing={isProcessingCommand}
              onToggleAgent={handleToggleAgent}
              onTriggerAgent={handleTriggerAgent}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              documents={documents}
              isProcessing={isProcessingDocument}
              onProcessDocument={handleProcessDocument}
              onUpdateStatus={handleUpdateDocumentStatus}
            />
          )}

          {activeTab === 'quotes' && (
            <QuotesView
              quotes={quotes}
              onCreateQuote={handleCreateQuote}
              onSendQuote={handleSendQuote}
              isGenerating={isGeneratingQuote}
            />
          )}

          {activeTab === 'invoices' && (
            <InvoicesView
              invoices={invoices}
              isAuditing={isAuditingInvoice}
              onAuditInvoice={handleAuditInvoice}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
            />
          )}

          {activeTab === 'integrations' && (
            <IntegrationsView
              integrations={integrations}
              onSyncAll={handleSyncAll}
              onToggleIntegration={handleToggleIntegration}
            />
          )}

          {activeTab === 'rules' && (
            <RulesView
              rules={rules}
              onToggleRule={handleToggleRule}
              onAddRule={handleAddRule}
              onDeleteRule={handleDeleteRule}
            />
          )}

          {activeTab === 'security' && (
            <SecurityView
              backups={backups}
              team={team}
              onRunBackup={handleRunBackup}
              onInviteMember={handleInviteMember}
              onChangeRole={handleChangeRole}
            />
          )}
        </main>
      </div>
    </div>
  );
}
