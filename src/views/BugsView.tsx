import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  LayoutGrid,
  List,
  Plus,
  Search,
  Crosshair,
  MessageSquare,
} from 'lucide-react';
import type {
  BugCategory,
  BugItem,
  BugSeverity,
  BugStatus,
  Reviewer,
  ScreenAsset,
} from '../types/qa';
import { exportBugsToCsv, formatRelativeDate } from '../utils/contrast';
import { Avatar } from '../components/ui/Avatar';
import {
  CATEGORY_LABEL,
  SEVERITY_LABEL,
  SeverityText,
  STATUS_LABEL,
  StatusText,
} from '../components/ui/StatusMeta';

interface BugsViewProps {
  bugs: BugItem[];
  screens: ScreenAsset[];
  reviewers: Reviewer[];
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onSelectBug: (bugId: string) => void;
  onUpdateStatus: (bugId: string, status: BugStatus) => void;
  onOpenNewBug: () => void;
  onJumpToPin: (screenId: string) => void;
  onNotify: (title: string, description?: string) => void;
}

type SortField = 'updated' | 'severity' | 'code' | 'title';

const SEVERITY_ORDER: Record<BugSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function BugsView({
  bugs,
  screens,
  reviewers,
  searchInputRef,
  onSelectBug,
  onUpdateStatus,
  onOpenNewBug,
  onJumpToPin,
  onNotify,
}: BugsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BugStatus | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<BugSeverity | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<BugCategory | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('updated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [layout, setLayout] = useState<'table' | 'board'>('table');

  const screenById = useMemo(
    () => Object.fromEntries(screens.map((s) => [s.id, s])),
    [screens]
  );
  const reviewerById = useMemo(
    () => Object.fromEntries(reviewers.map((r) => [r.id, r])),
    [reviewers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bugs
      .filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (severityFilter !== 'all' && b.severity !== severityFilter) return false;
        if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
        if (q) {
          const hay = [
            b.code,
            b.title,
            b.description,
            screenById[b.screenId]?.name || '',
            reviewerById[b.assigneeId]?.name || '',
            b.wcagRule || '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'updated') {
          cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        } else if (sortField === 'severity') {
          cmp = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
        } else if (sortField === 'code') {
          cmp = a.code.localeCompare(b.code);
        } else {
          cmp = a.title.localeCompare(b.title);
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [bugs, query, statusFilter, severityFilter, categoryFilter, sortField, sortDir, screenById, reviewerById]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const hasFilters =
    query.trim() !== '' ||
    statusFilter !== 'all' ||
    severityFilter !== 'all' ||
    categoryFilter !== 'all';

  const handleExport = () => {
    exportBugsToCsv(
      filtered,
      Object.fromEntries(screens.map((s) => [s.id, s.name])),
      Object.fromEntries(reviewers.map((r) => [r.id, r.name]))
    );
    onNotify('CSV exported', `Downloaded ${filtered.length} issues.`);
  };

  const statusCounts = {
    all: bugs.length,
    open: bugs.filter((b) => b.status === 'open').length,
    in_review: bugs.filter((b) => b.status === 'in_review').length,
    resolved: bugs.filter((b) => b.status === 'resolved').length,
  };

  return (
    <div className="animate-panel-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Bug Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track, prioritize, filter, and verify every visual defect before release.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenNewBug}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Report Bug
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter by status"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800"
        >
          {(['all', 'open', 'in_review', 'resolved'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {st === 'all' ? 'All' : STATUS_LABEL[st]}{' '}
                <span className="ml-1 font-mono tabular-nums opacity-70">{statusCounts[st]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] sm:flex-none sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, code, WCAG..."
              aria-label="Search bugs"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <label className="sr-only" htmlFor="filter-severity">
            Filter by severity
          </label>
          <select
            id="filter-severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as BugSeverity | 'all')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Severities</option>
            {(['critical', 'high', 'medium', 'low'] as BugSeverity[]).map((s) => (
              <option key={s} value={s}>
                {SEVERITY_LABEL[s]}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="filter-category">
            Filter by category
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as BugCategory | 'all')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {(['visual', 'accessibility', 'layout', 'interaction', 'copy'] as BugCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              )
            )}
          </select>

          <div
            role="group"
            aria-label="View layout"
            className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setLayout('table')}
              aria-label="Table view"
              aria-pressed={layout === 'table'}
              className={`rounded-md p-1.5 transition-colors ${
                layout === 'table'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('board')}
              aria-label="Board view"
              aria-pressed={layout === 'board'}
              className={`rounded-md p-1.5 transition-colors ${
                layout === 'board'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#111827]">
          <Search className="h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching issues found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {hasFilters
              ? 'Try clearing your search query or adjusting the severity and category filters.'
              : 'Your bug queue is clean. Log your first visual defect to get started.'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setSeverityFilter('all');
                  setCategoryFilter('all');
                }}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewBug}
              className="rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
            >
              Log First Issue
            </button>
          </div>
        </div>
      ) : layout === 'table' ? (
        /* Table View */
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 w-24">
                    <button
                      type="button"
                      onClick={() => toggleSort('code')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      ID
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('title')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Issue
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3 w-36">Screen</th>
                  <th className="px-4 py-3 w-28">
                    <button
                      type="button"
                      onClick={() => toggleSort('severity')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Severity
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3 w-32">Status</th>
                  <th className="px-4 py-3 w-28">Assignee</th>
                  <th className="px-4 py-3 w-28 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('updated')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Updated
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((bug) => {
                  const screen = screenById[bug.screenId];
                  const assignee = reviewerById[bug.assigneeId];
                  return (
                    <tr
                      key={bug.id}
                      onClick={() => onSelectBug(bug.id)}
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {bug.code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {bug.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {CATEGORY_LABEL[bug.category]}
                          {bug.wcagRule ? ` · WCAG ${bug.wcagRule.split(' ')[0]}` : ''}
                          {bug.comments.length > 0 ? ` · ${bug.comments.length} comment${bug.comments.length > 1 ? 's' : ''}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onJumpToPin(bug.screenId);
                          }}
                          className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]"
                          title="Open in Visual Inspector"
                        >
                          <Crosshair className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                          <span>{screen?.name || 'Screen'}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <SeverityText severity={bug.severity} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusText status={bug.status} />
                      </td>
                      <td className="px-4 py-3">
                        {assignee ? (
                          <div className="flex items-center gap-2">
                            <Avatar src={assignee.avatarUrl} name={assignee.name} size="sm" />
                            <span className="truncate text-xs text-slate-700 dark:text-slate-300 max-w-[80px]">
                              {assignee.name.split(' ')[0]}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatRelativeDate(bug.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Board View */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {(['open', 'in_review', 'resolved'] as BugStatus[]).map((col) => {
            const colBugs = filtered.filter((b) => b.status === col);
            return (
              <div
                key={col}
                className="flex flex-col rounded-lg border border-slate-200 bg-slate-100/60 p-3 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <StatusText status={col} />
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {colBugs.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {colBugs.length === 0 ? (
                    <p className="rounded-md border border-dashed border-slate-300 py-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      No {STATUS_LABEL[col].toLowerCase()} items
                    </p>
                  ) : (
                    colBugs.map((bug) => {
                      const assignee = reviewerById[bug.assigneeId];
                      const screen = screenById[bug.screenId];
                      return (
                        <article
                          key={bug.id}
                          className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#111827]"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectBug(bug.id)}
                            className="w-full text-left"
                          >
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono tabular-nums">{bug.code}</span>
                              <span>{CATEGORY_LABEL[bug.category]}</span>
                            </div>
                            <h3 className="mt-1.5 text-sm font-medium text-slate-900 dark:text-white leading-snug hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]">
                              {bug.title}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {screen?.name}
                            </p>
                          </button>

                          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                              <SeverityText severity={bug.severity} />
                              {bug.comments.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                  <MessageSquare className="h-3 w-3" aria-hidden="true" />
                                  {bug.comments.length}
                                </span>
                              )}
                            </div>
                            {assignee && (
                              <Avatar src={assignee.avatarUrl} name={assignee.name} size="sm" />
                            )}
                          </div>

                          {/* Accessible quick move controls */}
                          <div className="mt-2.5 flex items-center gap-1.5">
                            {(['open', 'in_review', 'resolved'] as BugStatus[])
                              .filter((target) => target !== col)
                              .map((target) => (
                                <button
                                  key={target}
                                  type="button"
                                  onClick={() => onUpdateStatus(bug.id, target)}
                                  className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                                >
                                  Move to {STATUS_LABEL[target]}
                                </button>
                              ))}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
