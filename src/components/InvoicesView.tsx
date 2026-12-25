import { Check, Loader2, Search } from 'lucide-react';
import { useState } from 'react';
import type { InvoiceRecord, InvoiceStatus } from '../types';
import { filterInvoices, formatCurrency, summarizeInvoices } from '../utils/operations';

interface InvoicesViewProps {
  invoices: InvoiceRecord[];
  isAuditing: boolean;
  onAuditInvoice: (invoice: InvoiceRecord) => Promise<void>;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
}

const STATUS_FILTERS: Array<'All' | InvoiceStatus> = ['All', 'Pending', 'On Hold', 'Approved'];

export function InvoicesView({
  invoices,
  isAuditing,
  onAuditInvoice,
  onUpdateInvoiceStatus,
}: InvoicesViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(invoices[0]?.id ?? '');

  const stats = summarizeInvoices(invoices);
  const filtered = filterInvoices(invoices, statusFilter, searchQuery);
  const selected =
    filtered.find((inv) => inv.id === selectedId) ??
    invoices.find((inv) => inv.id === selectedId) ??
    filtered[0] ??
    null;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">AI Invoice Exception Handling</h2>
        <p className="text-sm text-slate-400">
          Automated OCR and PO matching to catch tax rate discrepancies, duplicate billing, and line variances.
        </p>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Pending Review</p>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">{stats.pendingCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">On Hold</p>
          <p className="font-mono text-2xl font-bold text-amber-400 tabular-nums">{stats.onHoldCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Approved</p>
          <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">{stats.approvedCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Amount at Risk</p>
          <p className="font-mono text-2xl font-bold text-indigo-400 tabular-nums">{formatCurrency(stats.totalAtRisk)}</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter invoices by status"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1"
        >
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <label htmlFor="invoice-search" className="sr-only">
            Search invoices
          </label>
          <input
            id="invoice-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor or ID..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table + Review Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 items-start">
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No invoices match this filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/60">
                  <tr>
                    <th className="px-5 py-3">Vendor</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Due</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filtered.map((inv) => {
                    const isActive = selected?.id === inv.id;
                    return (
                      <tr
                        key={inv.id}
                        className={`cursor-pointer transition-colors ${
                          isActive ? 'bg-indigo-600/10' : 'hover:bg-slate-800/40'
                        }`}
                        onClick={() => setSelectedId(inv.id)}
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-white">{inv.vendor}</p>
                          <p className="font-mono text-xs text-slate-400">
                            {inv.id} · {inv.category}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                            inv.status === 'Approved'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : inv.status === 'On Hold'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                          {inv.dueDate}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs font-semibold text-white tabular-nums whitespace-nowrap">
                          {inv.amountLabel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
          {selected ? (
            <>
              <div className="space-y-1.5 border-b border-slate-800 pb-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-indigo-400">{selected.id}</span>
                  <span className="text-slate-500">Due {selected.dueDate}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{selected.vendor}</h3>
                <p className="font-mono text-xl font-semibold text-white tabular-nums">{selected.amountLabel}</p>
              </div>

              <p className="text-xs leading-relaxed text-slate-300 bg-slate-950 border border-slate-800 rounded-2xl p-4">
                {selected.text}
              </p>

              {isAuditing && selected.id === selectedId ? (
                <div className="flex items-center gap-3 py-4 text-xs text-indigo-400 font-medium">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Gemini AI auditing purchase order and tax nexus...</span>
                </div>
              ) : selected.audit ? (
                <div className="space-y-4 border-t border-slate-800 pt-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 space-y-1">
                    <p className="font-semibold text-amber-400">Exception / Finding</p>
                    <p className="leading-relaxed text-slate-300">
                      {selected.audit.discrepancySummary}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Audit Trace Logs:</span>
                    <ul className="space-y-1 font-mono text-slate-400 bg-slate-950 border border-slate-800 rounded-xl p-3">
                      {selected.audit.auditLogs.map((entry, idx) => (
                        <li key={idx}>› {entry}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/20 space-y-1">
                    <p className="font-semibold text-indigo-300">Recommended Action</p>
                    <p className="leading-relaxed text-slate-300">
                      {selected.audit.recommendedAction}
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isAuditing}
                  onClick={() => onAuditInvoice(selected)}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
                >
                  Run AI Exception Audit
                </button>
              )}

              <div className="flex items-center gap-3 border-t border-slate-800 pt-4">
                {selected.status !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => onUpdateInvoiceStatus(selected.id, 'Approved')}
                    className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-medium text-white shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all whitespace-nowrap shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve Payout</span>
                  </button>
                )}
                {selected.status !== 'On Hold' && (
                  <button
                    type="button"
                    onClick={() => onUpdateInvoiceStatus(selected.id, 'On Hold')}
                    className="flex-1 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 transition-all whitespace-nowrap shrink-0"
                  >
                    Hold Payment
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 text-slate-500">
              <p className="text-sm">Select an invoice to inspect audit findings.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
