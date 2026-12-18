import { useState } from 'react';
import { ArrowRight, Crosshair, Plus } from 'lucide-react';
import { WEEKLY_ACTIVITY_DATA } from '../data/seed';
import type {
  AuditChecklistItem,
  BugItem,
  Reviewer,
  RouteView,
  ScreenAsset,
  WorkspaceSettings,
} from '../types/qa';
import { formatRelativeDate } from '../utils/contrast';
import { BeforeAfterDiff } from '../components/BeforeAfterDiff';
import { Avatar } from '../components/ui/Avatar';
import { CATEGORY_LABEL, SeverityText, StatusText } from '../components/ui/StatusMeta';

interface OverviewViewProps {
  bugs: BugItem[];
  screens: ScreenAsset[];
  reviewers: Reviewer[];
  checklist: AuditChecklistItem[];
  settings: WorkspaceSettings;
  onNavigate: (view: RouteView, screenId?: string) => void;
  onOpenNewBug: () => void;
  onSelectBug: (bugId: string) => void;
}

export function OverviewView({
  bugs,
  screens,
  reviewers,
  checklist,
  settings,
  onNavigate,
  onOpenNewBug,
  onSelectBug,
}: OverviewViewProps) {
  const [previewScreenId, setPreviewScreenId] = useState(screens[0]?.id ?? 'scr-checkout');
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const openBugs = bugs.filter((b) => b.status !== 'resolved');
  const criticalCount = openBugs.filter((b) => b.severity === 'critical').length;
  const resolvedCount = bugs.filter((b) => b.status === 'resolved').length;
  const passRate =
    checklist.length > 0
      ? Math.round((checklist.filter((c) => c.checked).length / checklist.length) * 100)
      : 0;
  const resolutionRate =
    bugs.length > 0 ? Math.round((resolvedCount / bugs.length) * 100) : 0;

  const recentBugs = [...bugs]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const reviewerById = Object.fromEntries(reviewers.map((r) => [r.id, r]));
  const screenById = Object.fromEntries(screens.map((s) => [s.id, s]));
  const maxBar = Math.max(...WEEKLY_ACTIVITY_DATA.flatMap((d) => [d.reported, d.resolved]), 6);

  const previewScreen = screenById[previewScreenId] ?? screens[0];

  return (
    <div className="animate-panel-enter space-y-10">
      {/* Editorial Hero Section */}
      <section className="flex flex-col gap-6 border-b border-slate-200 pb-8 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {settings.projectName} · {settings.releaseVersion} · {settings.environmentLabel}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-slate-900 dark:text-white [text-wrap:balance]">
            Catch every visual bug before your users do.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            Pin defects straight onto live UI screens, verify WCAG contrast in real time, and
            compare before-and-after fixes from one calm review workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('inspector', previewScreen?.id)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
            Inspect a Screen
          </button>
          <button
            type="button"
            onClick={onOpenNewBug}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Report Bug
          </button>
        </div>
      </section>

      {/* 4-column Tabular KPI Strip (full width, single elevation) */}
      <section aria-label="Release summary metrics">
        <div className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Open Issues</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {openBugs.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {bugs.filter((b) => b.status === 'in_review').length} currently in review
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Critical Blockers</p>
            <p
              className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
                criticalCount > 0
                  ? 'text-[#DC2626] dark:text-[#F87171]'
                  : 'text-[#15803D] dark:text-[#4ADE80]'
              }`}
            >
              {criticalCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {criticalCount > 0 ? 'Resolve before release cut' : 'Zero blocking issues'}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">WCAG AA Pass Rate</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {passRate}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {checklist.filter((c) => c.checked).length} of {checklist.length} criteria verified
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Fixes Verified</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {resolutionRate}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {resolvedCount} of {bugs.length} issues closed
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Interactive Before/After Showcase + 7-day Trend Chart */}
      <section className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-stretch">
        <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Before & After Fix Preview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {previewScreen?.diffSummary}
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Choose screen diff"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80 shrink-0"
            >
              {screens.map((s) => {
                const active = s.id === previewScreen?.id;
                const shortLabel = s.name.split(' ')[0];
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPreviewScreenId(s.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex-1">
            {previewScreen && (
              <BeforeAfterDiff screenId={previewScreen.id} compact initialPosition={48} />
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {previewScreen?.route} · {bugs.filter((b) => b.screenId === previewScreen?.id).length} linked issues
            </span>
            <button
              type="button"
              onClick={() => onNavigate('inspector', previewScreen?.id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] transition-colors whitespace-nowrap"
            >
              Open full inspector
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Weekly Triage Chart (crisp zero-dependency interactive SVG) */}
        <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Weekly Triage Flow
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Issues reported vs. verified resolved over 7 days
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#1D4ED8] dark:bg-[#3B82F6]" />
              Resolved
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
              Reported
            </span>
          </div>

          <div className="relative mt-6 flex-1 min-h-[210px] flex flex-col justify-end">
            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-48 border-b border-slate-200 dark:border-slate-800 pb-0">
              {WEEKLY_ACTIVITY_DATA.map((d, idx) => {
                const repH = (d.reported / maxBar) * 100;
                const resH = (d.resolved / maxBar) * 100;
                const isHovered = hoveredDay === idx;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onMouseEnter={() => setHoveredDay(idx)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onFocus={() => setHoveredDay(idx)}
                    onBlur={() => setHoveredDay(null)}
                    aria-label={`${d.day}: ${d.reported} reported, ${d.resolved} resolved`}
                    className="group relative flex h-full flex-col items-center justify-end focus:outline-none"
                  >
                    {isHovered && (
                      <div className="pointer-events-none absolute -top-9 z-10 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-mono tabular-nums text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                        {d.reported} in · {d.resolved} fixed
                      </div>
                    )}
                    <div className="flex w-full max-w-[38px] items-end justify-center gap-1 h-full pt-4">
                      <span
                        className="w-2.5 sm:w-3 rounded-t-xs bg-slate-300 transition-opacity dark:bg-slate-600 group-hover:opacity-90"
                        style={{ height: `${repH}%` }}
                      />
                      <span
                        className="w-2.5 sm:w-3 rounded-t-xs bg-[#1D4ED8] transition-opacity dark:bg-[#3B82F6] group-hover:opacity-90"
                        style={{ height: `${resH}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-2 sm:gap-3 text-center text-xs text-slate-500 dark:text-slate-400">
              {WEEKLY_ACTIVITY_DATA.map((d) => (
                <span key={d.day}>{d.day}</span>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-100 pt-4 dark:divide-slate-800 dark:border-slate-800">
            <div className="pr-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Reported (7d)</p>
              <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {WEEKLY_ACTIVITY_DATA.reduce((sum, d) => sum + d.reported, 0)}
              </p>
            </div>
            <div className="pl-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Resolved (7d)</p>
              <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                {WEEKLY_ACTIVITY_DATA.reduce((sum, d) => sum + d.resolved, 0)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Triage Queue */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest visual bugs, copy fixes, and contrast reviews
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('bugs')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] whitespace-nowrap shrink-0"
          >
            View all {bugs.length}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {recentBugs.map((bug) => {
            const reviewer = reviewerById[bug.assigneeId];
            const screen = screenById[bug.screenId];
            return (
              <button
                key={bug.id}
                type="button"
                onClick={() => onSelectBug(bug.id)}
                className="flex w-full flex-col gap-2 px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {bug.code}
                    </span>
                    <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {bug.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {screen?.name || 'Screen'} · {CATEGORY_LABEL[bug.category]} · Updated{' '}
                    {formatRelativeDate(bug.updatedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <SeverityText severity={bug.severity} />
                  <StatusText status={bug.status} />
                  {reviewer && <Avatar src={reviewer.avatarUrl} name={reviewer.name} size="sm" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
