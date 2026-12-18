import { useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Trash2, Upload, UserPlus } from 'lucide-react';
import type { Reviewer, WorkspaceSettings } from '../types/qa';
import { Avatar } from '../components/ui/Avatar';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  reviewers: Reviewer[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onUpdateSettings: (next: WorkspaceSettings) => void;
  onAddReviewer: (name: string, role: string, email: string) => void;
  onRemoveReviewer: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetDemo: () => void;
}

export function SettingsView({
  settings,
  reviewers,
  theme,
  onToggleTheme,
  onUpdateSettings,
  onAddReviewer,
  onRemoveReviewer,
  onExportJson,
  onImportJson,
  onResetDemo,
}: SettingsViewProps) {
  const [form, setForm] = useState(settings);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectName.trim()) return;
    onUpdateSettings({
      ...form,
      projectName: form.projectName.trim(),
      releaseVersion: form.releaseVersion.trim() || 'v1.0.0',
      environmentLabel: form.environmentLabel.trim() || 'Staging QA',
    });
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) {
      setMemberError('Enter both a full name and a valid email address.');
      return;
    }
    if (!memberEmail.includes('@')) {
      setMemberError('Enter a valid email address.');
      return;
    }
    setMemberError('');
    onAddReviewer(memberName.trim(), memberRole.trim() || 'QA Reviewer', memberEmail.trim());
    setMemberName('');
    setMemberRole('');
    setMemberEmail('');
  };

  return (
    <div className="animate-panel-enter space-y-8 max-w-4xl">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Team & Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Configure release metadata, reviewers, appearance, and local workspace backups.
        </p>
      </div>

      {/* Release Metadata */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] space-y-4"
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Release Details
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes sync immediately to your overview header and saved browser session.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Project Name
            </span>
            <input
              type="text"
              required
              value={form.projectName}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Release Version
            </span>
            <input
              type="text"
              value={form.releaseVersion}
              onChange={(e) => setForm({ ...form, releaseVersion: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Environment
            </span>
            <input
              type="text"
              value={form.environmentLabel}
              onChange={(e) => setForm({ ...form, environmentLabel: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Target Launch Date
            </span>
            <input
              type="date"
              value={form.releaseTargetDate}
              onChange={(e) => setForm({ ...form, releaseTargetDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>

      {/* Reviewers */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Team Reviewers
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Assignees available inside bug reports and inspector pins.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {reviewers.map((rev) => (
            <div key={rev.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={rev.avatarUrl} name={rev.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {rev.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {rev.role} · {rev.email}
                  </p>
                </div>
              </div>
              {reviewers.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveReviewer(rev.id)}
                  aria-label={`Remove ${rev.name}`}
                  className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/40 dark:hover:text-[#F87171] transition-colors"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddMember} className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Full name"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              aria-label="New reviewer name"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Role (e.g. QA Lead)"
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
              aria-label="New reviewer role"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="email"
              placeholder="Email address"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              aria-label="New reviewer email"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          {memberError && (
            <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{memberError}</p>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Reviewer
          </button>
        </form>
      </section>

      {/* Appearance & Keyboard Shortcuts */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Appearance
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Switch between crisp daylight mode and low-glare dark mode.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                Switch to Light Mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                Switch to Dark Mode
              </>
            )}
          </button>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Keyboard Shortcuts
          </h2>
          <dl className="mt-3 space-y-2 text-xs">
            {[
              { key: '1–5', desc: 'Switch primary views' },
              { key: 'N', desc: 'Report a new bug' },
              { key: '/', desc: 'Focus search in Bug Queue' },
              { key: 'Esc', desc: 'Close open drawer or modal' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <dt className="text-slate-600 dark:text-slate-400">{item.desc}</dt>
                <dd className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {item.key}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* Data Backup & Reset */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Local Workspace Data
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            This demo stores all issues, comments, pins, and checklist progress directly in your browser&apos;s local storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON Backup
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import Backup
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:border-red-900/60 dark:text-[#F87171] dark:hover:bg-red-950/30"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#DC2626] px-3 py-2 text-xs font-medium text-white hover:bg-[#B91C1C]"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
