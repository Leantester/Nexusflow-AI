import { Lock, Plus, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import type { BackupSnapshot, TeamMember } from '../types';

interface SecurityViewProps {
  backups: BackupSnapshot[];
  team: TeamMember[];
  onRunBackup: () => void;
  onInviteMember: (name: string, email: string, role: TeamMember['role']) => void;
  onChangeRole: (id: string, role: TeamMember['role']) => void;
}

export function SecurityView({
  backups,
  team,
  onRunBackup,
  onInviteMember,
  onChangeRole,
}: SecurityViewProps) {
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamMember['role']>('Operations');
  const [inviteError, setInviteError] = useState('');

  function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.includes('@')) {
      setInviteError('Enter a name and valid email address.');
      return;
    }
    onInviteMember(name.trim(), email.trim(), role);
    setName('');
    setEmail('');
    setInviteError('');
    setShowInvite(false);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">Cloud Security & Team Collaboration</h2>
        <p className="text-sm text-slate-400">
          Enterprise-grade encryption, immutable audit logs, and role-based access control.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Secure Backup */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Secure Cloud Backup</h3>
                <p className="text-xs text-slate-400">AES-256 bit encryption at rest and in transit</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Backup Integrity:</span>
                <strong className="text-emerald-400">100% Verified</strong>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-900">
                {backups.map((snap) => (
                  <div key={snap.id} className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                    <span>{snap.timestamp}</span>
                    <span className="text-white">{snap.size}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRunBackup}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-xs font-medium shadow-lg shadow-indigo-600/20 transition-all"
          >
            Trigger Encrypted Backup Now
          </button>
        </div>

        {/* Team Collaboration */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Team Access</h3>
                  <p className="text-xs text-slate-400">Role-based permissions for ops & finance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowInvite((prev) => !prev);
                  setInviteError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showInvite ? 'Cancel' : 'Invite'}</span>
              </button>
            </div>

            {showInvite && (
              <form onSubmit={handleInviteSubmit} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="work@email.com"
                    className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as TeamMember['role'])}
                    className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Finance Editor">Finance Editor</option>
                    <option value="Viewer">Viewer</option>
                    <option value="Owner">Owner</option>
                  </select>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-rose-400">{inviteError}</span>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium">
                    Send Invite
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {team.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
                  <div>
                    <p className="font-medium text-white">{member.name}</p>
                    <p className="text-slate-400">{member.email} · <span className="text-indigo-400">{member.lastActive}</span></p>
                  </div>
                  <select
                    aria-label={`Role for ${member.name}`}
                    value={member.role}
                    onChange={(e) => onChangeRole(member.id, e.target.value as TeamMember['role'])}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Finance Editor">Finance Editor</option>
                    <option value="Operations">Operations</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 text-xs text-slate-500 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>SOC2 Type II Certified · Immutable Audit Trails</span>
          </div>
        </div>
      </div>
    </div>
  );
}
