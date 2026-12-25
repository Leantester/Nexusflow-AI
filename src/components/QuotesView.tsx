import { FileText, Loader2, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { QuoteRecord } from '../types';
import { calculateQuoteTotals, formatCurrency } from '../utils/operations';

interface QuotesViewProps {
  quotes: QuoteRecord[];
  onCreateQuote: (payload: { clientName: string; projectScope: string; budget: string }) => Promise<QuoteRecord | null>;
  onSendQuote: (id: string) => void;
  isGenerating: boolean;
}

export function QuotesView({ quotes, onCreateQuote, onSendQuote, isGenerating }: QuotesViewProps) {
  const [clientName, setClientName] = useState('Acme Corp');
  const [projectScope, setProjectScope] = useState(
    'Automated CRM lead routing, quote templates, and QuickBooks sync setup'
  );
  const [budget, setBudget] = useState('$8,000');
  const [selectedId, setSelectedId] = useState<string>(quotes[0]?.id ?? '');

  const activeQuote = quotes.find((q) => q.id === selectedId) ?? quotes[0] ?? null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !projectScope.trim()) return;
    const created = await onCreateQuote({
      clientName: clientName.trim(),
      projectScope: projectScope.trim(),
      budget: budget.trim() || '$6,000',
    });
    if (created) {
      setSelectedId(created.id);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">AI Quote Preparation Studio</h2>
        <p className="text-sm text-slate-400">
          Generate high-converting B2B proposals with AI margin optimization and automated CRM logging.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        {/* Proposal Generator Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5">
          <h3 className="font-bold text-lg text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Proposal Parameters</span>
          </h3>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="quote-client" className="block text-xs font-medium text-slate-400">
                Client Company Name
              </label>
              <input
                id="quote-client"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quote-scope" className="block text-xs font-medium text-slate-400">
                Project Scope & Deliverables
              </label>
              <textarea
                id="quote-scope"
                required
                rows={4}
                value={projectScope}
                onChange={(e) => setProjectScope(e.target.value)}
                className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quote-budget" className="block text-xs font-medium text-slate-400">
                Target Budget / Deal Value
              </label>
              <input
                id="quote-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm font-mono text-white tabular-nums focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium py-3 rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI Generating Proposal...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate AI Proposal & Pricing</span>
              </>
            )}
          </button>
        </form>

        {/* Quote Preview */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6 flex flex-col justify-between">
          {activeQuote ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs text-indigo-400 font-mono">{activeQuote.quoteNumber}</span>
                  <h3 className="font-bold text-lg text-white">{activeQuote.clientName}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  activeQuote.status === 'Accepted'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                }`}>
                  {activeQuote.status}
                </span>
              </div>

              <div className="border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Rate</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {activeQuote.lineItems.map((line, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-medium text-white">{line.description}</td>
                        <td className="p-3 text-right font-mono tabular-nums">{line.qty}</td>
                        <td className="p-3 text-right font-mono tabular-nums">{formatCurrency(line.rate)}</td>
                        <td className="p-3 text-right font-mono font-semibold text-indigo-400 tabular-nums">{formatCurrency(line.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(() => {
                const totals = calculateQuoteTotals(activeQuote.lineItems, activeQuote.discount);
                return (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal:</span>
                      <span className="font-mono tabular-nums">{formatCurrency(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 font-medium">
                      <span>AI Strategic Discount:</span>
                      <span className="font-mono tabular-nums">-{formatCurrency(totals.discount)}</span>
                    </div>
                    <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
                      <span>Total Investment:</span>
                      <span className="font-mono text-indigo-400 tabular-nums">{formatCurrency(totals.total)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="p-3.5 rounded-2xl bg-violet-950/40 border border-violet-500/20 text-xs space-y-1">
                <div className="font-semibold text-violet-300 flex items-center"><Sparkles className="w-3.5 h-3.5 mr-1" /> AI Margin Analysis</div>
                <p className="text-slate-300 leading-relaxed">{activeQuote.marginAnalysis}</p>
              </div>

              {activeQuote.status === 'Draft' ? (
                <button
                  type="button"
                  onClick={() => onSendQuote(activeQuote.id)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-xl text-sm flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Dispatch Proposal to Client & CRM</span>
                </button>
              ) : (
                <p className="text-xs text-emerald-400 font-medium text-center py-2">
                  Proposal logged in HubSpot and dispatched to client.
                </p>
              )}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 text-slate-500">
              <FileText className="w-10 h-10 stroke-1" />
              <p className="text-sm">Create a proposal on the left to preview pricing and margin details.</p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Quotes Directory */}
      <section className="space-y-4">
        <h3 className="font-bold text-lg text-white">Saved Proposals</h3>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/60">
                <tr>
                  <th className="px-5 py-3">Quote Number</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {quotes.map((quote) => (
                  <tr
                    key={quote.id}
                    onClick={() => setSelectedId(quote.id)}
                    className={`cursor-pointer transition-colors ${
                      activeQuote?.id === quote.id ? 'bg-indigo-600/10' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-5 py-4 font-mono text-xs text-indigo-400 tabular-nums">
                      {quote.quoteNumber}
                    </td>
                    <td className="px-5 py-4 font-medium text-white">{quote.clientName}</td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                        quote.status === 'Accepted'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                      }`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-400 tabular-nums">
                      {quote.createdAt}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-xs font-semibold text-white tabular-nums">
                      {formatCurrency(quote.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
