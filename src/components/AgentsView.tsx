import { Bot, Pause, Play, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ActivityEntry, AgentItem } from '../types';

interface AgentsViewProps {
  agents: AgentItem[];
  activity: ActivityEntry[];
  isProcessing: boolean;
  onToggleAgent: (id: string) => void;
  onTriggerAgent: (agent: AgentItem) => Promise<void>;
}

export function AgentsView({
  agents,
  activity,
  isProcessing,
  onToggleAgent,
  onTriggerAgent,
}: AgentsViewProps) {
  const [query, setQuery] = useState('');

  const filteredLogs = activity.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.prompt.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">AI Agent Orchestrator</h2>
        <p className="text-sm text-slate-400">
          Manage autonomous workflows running across your CRM, inbox, and accounting ledger.
        </p>
      </div>

      {/* Active Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {agents.map((agent) => (
          <div key={agent.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-indigo-500/40 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Bot className="w-5 h-5" />
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center border ${
                  agent.status === 'Active'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {agent.status === 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>}
                  {agent.status}
                </span>
              </div>
              <h3 className="font-semibold text-white text-base">{agent.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{agent.description}</p>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Runs today: <strong className="text-white font-mono tabular-nums">{agent.runsToday}</strong></span>
                <span className="font-mono">{agent.channel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleAgent(agent.id)}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  {agent.status === 'Active' ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onTriggerAgent(agent)}
                  className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-medium text-white shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50"
                >
                  Run now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Execution Logs List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-bold text-lg text-white">Full Agent Audit Logs</h3>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <label htmlFor="agent-search" className="sr-only">
              Filter execution history
            </label>
            <input
              id="agent-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter audit logs..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-8 text-center text-sm text-slate-400">
            No matching execution logs found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div key={log.id} className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-indigo-400 font-medium flex items-center"><Sparkles className="w-3 h-3 mr-1" /> Autonomous Agent</span>
                  <span className="text-slate-500 font-mono tabular-nums">{log.timestamp}</span>
                </div>
                <p className="font-medium text-sm text-white">{log.prompt}</p>
                <p className="text-xs text-indigo-300 bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3">
                  {log.summary}
                </p>
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Actions Performed:</span>
                  <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                    {log.actionsTaken.map((act, idx) => (
                      <li key={idx}>{act}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
