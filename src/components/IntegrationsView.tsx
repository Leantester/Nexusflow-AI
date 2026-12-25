import { RefreshCw, Workflow } from 'lucide-react';
import type { IntegrationItem } from '../types';

interface IntegrationsViewProps {
  integrations: IntegrationItem[];
  onSyncAll: () => void;
  onToggleIntegration: (id: string) => void;
}

export function IntegrationsView({
  integrations,
  onSyncAll,
  onToggleIntegration,
}: IntegrationsViewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white tracking-tight">CRM, Email & Accounting Hub</h2>
          <p className="text-sm text-slate-400">
            Connected integrations synchronizing your business data streams in real-time.
          </p>
        </div>
        <button
          type="button"
          onClick={onSyncAll}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Sync All Connectors</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-lg">
                  {item.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">{item.name}</h3>
                  <span className="text-xs text-slate-400">{item.category}</span>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center ${
                item.status === 'Connected'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {item.status === 'Connected' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>}
                {item.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-800">
              <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-3">
                <span className="text-slate-500 block mb-1">Last Sync</span>
                <strong className="text-white font-mono">{item.lastSync}</strong>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-3">
                <span className="text-slate-500 block mb-1">Records</span>
                <strong className="text-indigo-400 font-medium">{item.summary}</strong>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onToggleIntegration(item.id)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                {item.status === 'Connected' ? 'Disconnect Integration' : 'Reconnect'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
