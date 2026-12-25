import { Plus, Trash2, Zap } from 'lucide-react';
import { useState } from 'react';
import type { AutomationRule } from '../types';
import { validateNewRule } from '../utils/operations';

interface RulesViewProps {
  rules: AutomationRule[];
  onToggleRule: (id: string) => void;
  onAddRule: (trigger: string, action: string) => void;
  onDeleteRule: (id: string) => void;
}

export function RulesView({ rules, onToggleRule, onAddRule, onDeleteRule }: RulesViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [trigger, setTrigger] = useState('');
  const [action, setAction] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const check = validateNewRule(trigger, action);
    if (!check.valid) {
      setError(check.error ?? 'Check rule fields.');
      return;
    }
    onAddRule(trigger.trim(), action.trim());
    setTrigger('');
    setAction('');
    setError('');
    setShowForm(false);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white tracking-tight">Alert Triggers & Automation Rules</h2>
          <p className="text-sm text-slate-400">
            Configure custom conditional rules for autonomous agent triggers and alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setError('');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-600/20 whitespace-nowrap shrink-0 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Cancel' : 'Create Custom Rule'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4"
        >
          <h3 className="font-bold text-base text-white flex items-center space-x-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span>New Conditional Rule</span>
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="rule-trigger" className="block text-xs font-medium text-slate-400">
                When this condition occurs (Trigger)
              </label>
              <input
                id="rule-trigger"
                type="text"
                value={trigger}
                onChange={(e) => {
                  setTrigger(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Invoice unpaid > 7 days"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rule-action" className="block text-xs font-medium text-slate-400">
                Execute this automated action
              </label>
              <input
                id="rule-action"
                type="text"
                value={action}
                onChange={(e) => {
                  setAction(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Trigger AI Reminder Agent & notify owner"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-rose-400" role="alert">
              {error}
            </p>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-medium text-white transition-colors"
            >
              Save Automation Rule
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="space-y-3">
          {rules.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No automation rules configured yet.
            </p>
          ) : (
            rules.map((rule) => (
              <div
                key={rule.id}
                className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400 text-[10px] font-semibold font-mono">TRIGGER</span>
                    <span className="text-sm font-medium text-white">{rule.trigger}</span>
                  </div>
                  <div className="text-xs text-slate-400 pl-2">↳ Action: <span className="text-slate-200 font-medium">{rule.action}</span></div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-4">
                  <span className="text-xs text-slate-500 font-mono tabular-nums">{rule.executions} executions</span>
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule.id)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                      rule.status === 'Active'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {rule.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    aria-label={`Delete rule ${rule.trigger}`}
                    className="rounded-xl p-2 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
