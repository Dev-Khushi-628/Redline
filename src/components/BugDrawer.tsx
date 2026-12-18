import { useEffect, useState } from 'react';
import { Crosshair, Send, Trash2, X } from 'lucide-react';
import type {
  BugCategory,
  BugItem,
  BugSeverity,
  BugStatus,
  Reviewer,
  ScreenAsset,
  ViewportMode,
} from '../types/qa';
import { evaluateContrast, formatRelativeDate } from '../utils/contrast';
import { Avatar } from './ui/Avatar';
import { CATEGORY_LABEL, SEVERITY_LABEL, STATUS_LABEL } from './ui/StatusMeta';

export interface BugDraftDefaults {
  screenId?: string;
  pin?: { x: number; y: number };
  viewport?: ViewportMode;
  category?: BugCategory;
  title?: string;
  description?: string;
  wcagRule?: string;
}

interface BugDrawerProps {
  open: boolean;
  editingBug: BugItem | null;
  defaults?: BugDraftDefaults;
  screens: ScreenAsset[];
  reviewers: Reviewer[];
  onClose: () => void;
  onCreate: (payload: Omit<BugItem, 'id' | 'code' | 'createdAt' | 'updatedAt' | 'comments'>) => void;
  onUpdate: (bugId: string, patch: Partial<BugItem>) => void;
  onDelete: (bugId: string) => void;
  onAddComment: (bugId: string, body: string, authorId: string) => void;
  onJumpToInspector: (screenId: string) => void;
}

export function BugDrawer({
  open,
  editingBug,
  defaults,
  screens,
  reviewers,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
  onAddComment,
  onJumpToInspector,
}: BugDrawerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [screenId, setScreenId] = useState(screens[0]?.id ?? 'scr-checkout');
  const [category, setCategory] = useState<BugCategory>('visual');
  const [severity, setSeverity] = useState<BugSeverity>('medium');
  const [status, setStatus] = useState<BugStatus>('open');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [assigneeId, setAssigneeId] = useState(reviewers[0]?.id ?? '');
  const [wcagRule, setWcagRule] = useState('');
  const [pin, setPin] = useState<{ x: number; y: number } | undefined>(undefined);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmDelete(false);
    setCommentText('');

    if (editingBug) {
      setTitle(editingBug.title);
      setDescription(editingBug.description);
      setStepsToReproduce(editingBug.stepsToReproduce);
      setScreenId(editingBug.screenId);
      setCategory(editingBug.category);
      setSeverity(editingBug.severity);
      setStatus(editingBug.status);
      setViewport(editingBug.viewport);
      setAssigneeId(editingBug.assigneeId);
      setWcagRule(editingBug.wcagRule || '');
      setPin(editingBug.pin);
    } else {
      setTitle(defaults?.title || '');
      setDescription(defaults?.description || '');
      setStepsToReproduce('');
      setScreenId(defaults?.screenId || screens[0]?.id || 'scr-checkout');
      setCategory(defaults?.category || 'visual');
      setSeverity('medium');
      setStatus('open');
      setViewport(defaults?.viewport || 'desktop');
      setAssigneeId(reviewers[0]?.id || '');
      setWcagRule(defaults?.wcagRule || '');
      setPin(defaults?.pin);
    }
  }, [open, editingBug, defaults, screens, reviewers]);

  if (!open) return null;

  const reviewerById = Object.fromEntries(reviewers.map((r) => [r.id, r]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a clear issue title (at least 3 characters).');
      return;
    }
    setError('');
    const payload = {
      title: title.trim(),
      description: description.trim() || 'No additional description provided.',
      stepsToReproduce: stepsToReproduce.trim(),
      screenId,
      pin,
      viewport,
      category,
      severity,
      status,
      assigneeId: assigneeId || reviewers[0]?.id || '',
      reporterId: editingBug?.reporterId || reviewers[0]?.id || '',
      wcagRule: wcagRule.trim() || undefined,
      contrastPair: editingBug?.contrastPair,
    };

    if (editingBug) {
      onUpdate(editingBug.id, payload);
    } else {
      onCreate(payload);
    }
    onClose();
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBug || !commentText.trim()) return;
    onAddComment(editingBug.id, commentText.trim(), reviewers[0]?.id || '');
    setCommentText('');
  };

  const contrastEval = editingBug?.contrastPair
    ? evaluateContrast(editingBug.contrastPair.foreground, editingBug.contrastPair.background)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close drawer"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]"
      />

      {/* Panel */}
      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
              {editingBug ? editingBug.code : 'New Issue'}
              {pin ? ` · Pin (${pin.x.toFixed(0)}%, ${pin.y.toFixed(0)}%)` : ''}
            </p>
            <h2
              id="bug-drawer-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
              {editingBug ? 'Inspect & Edit Bug' : 'Report Visual Bug'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <form id="bug-drawer-form" onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Title <span className="text-[#DC2626]">*</span>
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Discount input placeholder fails contrast"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            {error && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{error}</p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Screen
                </span>
                <select
                  value={screenId}
                  onChange={(e) => setScreenId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {screens.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Viewport
                </span>
                <select
                  value={viewport}
                  onChange={(e) => setViewport(e.target.value as ViewportMode)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="desktop">Desktop (1440px)</option>
                  <option value="tablet">Tablet (768px)</option>
                  <option value="mobile">Mobile (390px)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Status
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BugStatus)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {(['open', 'in_review', 'resolved'] as BugStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Severity
                </span>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as BugSeverity)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {(['critical', 'high', 'medium', 'low'] as BugSeverity[]).map((s) => (
                    <option key={s} value={s}>
                      {SEVERITY_LABEL[s]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BugCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {(['visual', 'accessibility', 'layout', 'interaction', 'copy'] as BugCategory[]).map(
                    (c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABEL[c]}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Assignee
                </span>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {reviewers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.role})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  WCAG Reference (optional)
                </span>
                <input
                  type="text"
                  value={wcagRule}
                  onChange={(e) => setWcagRule(e.target.value)}
                  placeholder="e.g. 1.4.3 Contrast (Minimum)"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Description
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what looks broken and why it affects users..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Steps to Reproduce
              </span>
              <textarea
                rows={3}
                value={stepsToReproduce}
                onChange={(e) => setStepsToReproduce(e.target.value)}
                placeholder="1. Open screen...&#10;2. Observe..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            {editingBug && contrastEval && editingBug.contrastPair && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded border border-slate-300"
                    style={{ backgroundColor: editingBug.contrastPair.foreground }}
                  />
                  <span
                    className="h-4 w-4 rounded border border-slate-300"
                    style={{ backgroundColor: editingBug.contrastPair.background }}
                  />
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {editingBug.contrastPair.foreground} on {editingBug.contrastPair.background}
                  </span>
                </div>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    contrastEval.aaNormal
                      ? 'text-[#15803D] dark:text-[#4ADE80]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {contrastEval.ratio.toFixed(2)}:1 ({contrastEval.aaNormal ? 'AA Pass' : 'AA Fail'})
                </span>
              </div>
            )}

            {editingBug && (
              <button
                type="button"
                onClick={() => {
                  onJumpToInspector(editingBug.screenId);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA]"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                View screen pin in Visual Inspector
              </button>
            )}
          </form>

          {/* Comments section (when editing existing bug) */}
          {editingBug && (
            <section className="border-t border-slate-200 pt-5 dark:border-slate-800 space-y-4">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Review Notes ({editingBug.comments.length})
              </h3>

              {editingBug.comments.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No comments yet. Share a fix note or verification check below.
                </p>
              ) : (
                <div className="space-y-3">
                  {editingBug.comments.map((cmt) => {
                    const author = reviewerById[cmt.authorId];
                    return (
                      <div key={cmt.id} className="flex items-start gap-2.5">
                        <Avatar
                          src={author?.avatarUrl}
                          name={author?.name || 'Reviewer'}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="font-medium text-slate-900 dark:text-white">
                              {author?.name || 'Reviewer'}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500">
                              {formatRelativeDate(cmt.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {cmt.body}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <form onSubmit={handlePostComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a review comment..."
                  aria-label="Add review comment"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Post
                </button>
              </form>
            </section>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
          {editingBug ? (
            !confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] hover:text-[#B91C1C] dark:text-[#F87171]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete issue
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(editingBug.id);
                    onClose();
                  }}
                  className="rounded-md bg-[#DC2626] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C]"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
              </div>
            )
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Saved locally to your workspace
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="bug-drawer-form"
              className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors"
            >
              {editingBug ? 'Save Changes' : 'Create Issue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
