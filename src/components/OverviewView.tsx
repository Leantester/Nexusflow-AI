import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ActivityEntry, ForecastHorizon, NavTab } from '../types';
import { getForecastSeries } from '../utils/operations';

interface OverviewViewProps {
  activity: ActivityEntry[];
  onRunCommand: (prompt: string) => Promise<void>;
  isProcessing: boolean;
  openInvoiceCount: number;
  activeAgentCount: number;
  totalQuotesSent: number;
  onNavigate: (tab: NavTab) => void;
}

const SUGGESTIONS = [
  'Audit pending invoices for tax mismatches',
  'Sync HubSpot deals to QuickBooks',
  'Draft quote for $12k automation project',
  'Summarize 90-day cash runway',
];

export function OverviewView({
  activity,
  onRunCommand,
  isProcessing,
  openInvoiceCount,
  activeAgentCount,
  totalQuotesSent,
  onNavigate,
}: OverviewViewProps) {
  const [command, setCommand] = useState('');
  const [horizon, setHorizon] = useState<ForecastHorizon>('90d');

  const forecast = getForecastSeries(horizon);
  const maxVal = Math.max(...forecast.points.map((p) => Math.max(p.actual ?? 0, p.forecast)));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!command.trim() || isProcessing) return;
    const text = command.trim();
    setCommand('');
    await onRunCommand(text);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome & Natural Language Quick Bar */}
      <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-2xl space-y-4 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Autonomous Operations Active</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            What would you like your AI agents to execute today?
          </h2>
          <p className="text-slate-300 text-sm">
            Run CRM updates, draft quotes, or review invoice discrepancies with plain English natural language commands.
          </p>

          <form onSubmit={handleSubmit} className="flex items-center bg-slate-950/80 border border-indigo-500/40 rounded-2xl p-2 shadow-xl focus-within:border-indigo-400 transition-all">
            <label htmlFor="command-input" className="sr-only">
              Command input
            </label>
            <input
              id="command-input"
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="e.g. Draft a quote for Acme Corp or audit pending vendor invoices..."
              className="w-full bg-transparent border-none px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isProcessing || !command.trim()}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 shrink-0"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Running</span>
                </>
              ) : (
                <>
                  <span>Run Agent</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="text-slate-400">Try:</span>
            {SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCommand(item)}
                className="bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 px-3 py-1.5 rounded-lg transition-colors text-left"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <p className="text-xs font-medium text-slate-400">Monthly Recurring Revenue</p>
          <div className="flex items-baseline space-x-2">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">$64,820</span>
            <span className="text-xs font-semibold text-emerald-400 tabular-nums">+18.4%</span>
          </div>
          <p className="text-xs text-slate-500">Synced with Stripe & QuickBooks</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <p className="text-xs font-medium text-slate-400">Open Invoice Reviews</p>
          <button
            type="button"
            onClick={() => onNavigate('invoices')}
            className="text-left group block"
          >
            <div className="flex items-baseline space-x-2">
              <span className="font-mono text-2xl font-bold text-white tabular-nums group-hover:text-indigo-400 transition-colors">
                {openInvoiceCount}
              </span>
              <span className="text-xs text-amber-400 font-medium">Needs attention</span>
            </div>
          </button>
          <p className="text-xs text-slate-500">Tax & PO mismatches queued</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <p className="text-xs font-medium text-slate-400">Quotes Sent</p>
          <button
            type="button"
            onClick={() => onNavigate('quotes')}
            className="text-left group block"
          >
            <div className="flex items-baseline space-x-2">
              <span className="font-mono text-2xl font-bold text-white tabular-nums group-hover:text-indigo-400 transition-colors">
                {totalQuotesSent}
              </span>
              <span className="text-xs text-indigo-400 font-medium">Tracked in HubSpot</span>
            </div>
          </button>
          <p className="text-xs text-slate-500">AI margin optimization active</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <p className="text-xs font-medium text-slate-400">Active Workflows</p>
          <button
            type="button"
            onClick={() => onNavigate('agents')}
            className="text-left group block"
          >
            <div className="flex items-baseline space-x-2">
              <span className="font-mono text-2xl font-bold text-white tabular-nums group-hover:text-indigo-400 transition-colors">
                {activeAgentCount}
              </span>
              <span className="text-xs text-emerald-400 font-medium">100% SLA</span>
            </div>
          </button>
          <p className="text-xs text-slate-500">Synced across 4 apps</p>
        </div>
      </div>

      {/* Forecast Chart + Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-white">Predictive Cash Flow & Runway</h3>
              <p className="text-xs text-slate-400">{forecast.summary}</p>
            </div>
            <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs font-medium">
              {(['30d', '90d', '1yr'] as ForecastHorizon[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHorizon(m)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    horizon === m ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 flex items-end justify-between space-x-3 pt-6 px-2 border-b border-slate-800/80 pb-2 relative">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-slate-800 w-full"></div>
              <div className="border-b border-slate-800 w-full"></div>
              <div className="border-b border-slate-800 w-full"></div>
            </div>

            {forecast.points.map((item, idx) => {
              const actualPct = item.actual !== null ? Math.max(10, (item.actual / maxVal) * 100) : 0;
              const forecastPct = Math.max(10, (item.forecast / maxVal) * 100);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                  <div className="w-full flex items-end justify-center space-x-1 h-full">
                    {item.actual !== null && (
                      <div
                        style={{ height: `${actualPct}%` }}
                        className="w-1/2 bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg transition-all group-hover:brightness-125"
                      ></div>
                    )}
                    <div
                      style={{ height: `${forecastPct}%` }}
                      className={`w-1/2 rounded-t-lg transition-all ${item.actual !== null ? 'bg-violet-500/40 border border-violet-400/40 border-dashed' : 'bg-gradient-to-t from-violet-600 to-indigo-500 shadow-lg shadow-indigo-500/20'}`}
                    ></div>
                  </div>
                  <span className="text-xs text-slate-400 mt-2 font-mono tabular-nums">{item.label}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-indigo-500"></span><span>Actual Revenue</span></span>
              <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-violet-500/60 border border-dashed border-violet-400"></span><span>AI Forecast</span></span>
            </div>
            <span className="text-emerald-400 font-semibold tabular-nums">Runway: {forecast.runwayMonths} Months Secured</span>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white">Agent Execution Stream</h3>
            <button
              type="button"
              onClick={() => onNavigate('agents')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View all
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[320px] pr-1">
            {activity.slice(0, 4).map((log) => (
              <div key={log.id} className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-indigo-400 font-medium capitalize flex items-center"><Sparkles className="w-3 h-3 mr-1" /> {log.category}</span>
                  <span className="text-slate-500 font-mono tabular-nums">{log.timestamp}</span>
                </div>
                <p className="text-xs text-white font-medium">{log.prompt}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{log.summary}</p>
                <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500 border-t border-slate-900">
                  <span className="tabular-nums">⏱️ {log.timeSavedMins}m saved</span>
                  <span className="text-emerald-400 font-mono">Automated</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
