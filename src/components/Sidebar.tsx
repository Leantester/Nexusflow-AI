import {
  Bot,
  FileScan,
  FileText,
  LayoutDashboard,
  Link2,
  ReceiptText,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { NavTab } from '../types';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  openExceptionCount: number;
  openDocumentCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
  group: 'workspace' | 'system';
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'workspace' },
  { id: 'agents', label: 'Workflows', icon: Bot, group: 'workspace' },
  { id: 'documents', label: 'Documents', icon: FileScan, group: 'workspace' },
  { id: 'quotes', label: 'Quotes', icon: FileText, group: 'workspace' },
  { id: 'invoices', label: 'Invoices', icon: ReceiptText, group: 'workspace' },
  { id: 'integrations', label: 'Connections', icon: Link2, group: 'system' },
  { id: 'rules', label: 'Alert rules', icon: SlidersHorizontal, group: 'system' },
  { id: 'security', label: 'Security & team', icon: Shield, group: 'system' },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  openExceptionCount,
  openDocumentCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const workspaceItems = NAV_ITEMS.filter((item) => item.group === 'workspace');
  const systemItems = NAV_ITEMS.filter((item) => item.group === 'system');

  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900/90 border-r border-slate-800 px-4 py-6">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('overview');
            }}
            className="font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0 flex items-center space-x-2"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white text-xs">N</span>
            <span>NexusFlow AI</span>
          </a>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-6">
          <div className="space-y-1">
            {workspaceItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 font-medium'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'invoices' && openExceptionCount > 0 && (
                    <span className="font-mono text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/25 tabular-nums">
                      {openExceptionCount}
                    </span>
                  )}
                  {item.id === 'documents' && openDocumentCount > 0 && (
                    <span className="font-mono text-xs bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/25 tabular-nums">
                      {openDocumentCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800/80 pt-5 space-y-1">
            {systemItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 font-medium'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="border-t border-slate-800 pt-4 px-2 flex items-center space-x-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center font-semibold text-xs text-white">
          SJ
        </div>
        <div>
          <p className="text-xs font-medium text-white">Apex Ventures</p>
          <p className="text-[10px] text-slate-400">Sarah Jenkins · Owner</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-64 shrink-0 border-r border-slate-800 bg-slate-900/40">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-64 border-r border-slate-800 bg-slate-900 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
