import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bug,
  Contrast,
  Crosshair,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import {
  SEED_BUGS,
  SEED_CHECKLIST,
  SEED_REVIEWERS,
  SEED_SCREENS,
  SEED_SETTINGS,
} from './data/seed';
import type {
  AuditChecklistItem,
  BugItem,
  BugStatus,
  Reviewer,
  RouteView,
  ToastMessage,
  ViewportMode,
  WorkspaceSettings,
} from './types/qa';
import { OverviewView } from './views/OverviewView';
import { InspectorView } from './views/InspectorView';
import { BugsView } from './views/BugsView';
import { AccessibilityView } from './views/AccessibilityView';
import { SettingsView } from './views/SettingsView';
import { BugDrawer, type BugDraftDefaults } from './components/BugDrawer';
import { ToastContainer } from './components/ui/ToastContainer';
import { Avatar } from './components/ui/Avatar';

const STORAGE_KEY = 'redline_qa_workspace_v1';

const NAV_ITEMS: { id: RouteView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inspector', label: 'Inspector', icon: Crosshair },
  { id: 'bugs', label: 'Bug Queue', icon: Bug },
  { id: 'accessibility', label: 'Accessibility', icon: Contrast },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VIEW_LABELS: Record<RouteView, string> = {
  overview: 'Overview',
  inspector: 'Visual Inspector',
  bugs: 'Bug Queue',
  accessibility: 'Accessibility Lab',
  settings: 'Team & Settings',
};

interface PersistedState {
  bugs: BugItem[];
  reviewers: Reviewer[];
  checklist: AuditChecklistItem[];
  settings: WorkspaceSettings;
  nextCodeNum: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.bugs) && Array.isArray(parsed.reviewers) && Array.isArray(parsed.checklist)) {
        return {
          bugs: parsed.bugs,
          reviewers: parsed.reviewers.length > 0 ? parsed.reviewers : SEED_REVIEWERS,
          checklist: parsed.checklist,
          settings: parsed.settings ?? SEED_SETTINGS,
          nextCodeNum: typeof parsed.nextCodeNum === 'number' ? parsed.nextCodeNum : 109,
        };
      }
    }
  } catch {
    // Fall back safely to seed data if storage is unavailable or corrupted
  }
  return {
    bugs: SEED_BUGS,
    reviewers: SEED_REVIEWERS,
    checklist: SEED_CHECKLIST,
    settings: SEED_SETTINGS,
    nextCodeNum: 109,
  };
}

function readViewFromHash(): RouteView {
  const hash = window.location.hash.replace(/^#/, '') as RouteView;
  if (NAV_ITEMS.some((item) => item.id === hash)) return hash;
  return 'overview';
}

export default function App() {
  const [workspace, setWorkspace] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<RouteView>(readViewFromHash);
  const [activeScreenId, setActiveScreenId] = useState<string>(SEED_SCREENS[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBugId, setEditingBugId] = useState<string | null>(null);
  const [draftDefaults, setDraftDefaults] = useState<BugDraftDefaults | undefined>(undefined);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const bugSearchRef = useRef<HTMLInputElement | null>(null);

  // Persist workspace to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [workspace]);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('redline_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Hash navigation sync
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(readViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const notify = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((view: RouteView, screenId?: string) => {
    setActiveView(view);
    if (screenId) setActiveScreenId(screenId);
    setMobileNavOpen(false);
    window.location.hash = view;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openNewBugDrawer = useCallback((defaults?: BugDraftDefaults) => {
    setEditingBugId(null);
    setDraftDefaults(defaults);
    setDrawerOpen(true);
  }, []);

  const openEditBugDrawer = useCallback((bugId: string) => {
    setEditingBugId(bugId);
    setDraftDefaults(undefined);
    setDrawerOpen(true);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false);
        if (mobileNavOpen) setMobileNavOpen(false);
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1') navigate('overview');
      else if (e.key === '2') navigate('inspector');
      else if (e.key === '3') navigate('bugs');
      else if (e.key === '4') navigate('accessibility');
      else if (e.key === '5') navigate('settings');
      else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openNewBugDrawer({ screenId: activeScreenId });
      } else if (e.key === '/') {
        e.preventDefault();
        if (activeView !== 'bugs') {
          navigate('bugs');
          window.setTimeout(() => bugSearchRef.current?.focus(), 60);
        } else {
          bugSearchRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, activeScreenId, drawerOpen, mobileNavOpen, navigate, openNewBugDrawer]);

  // CRUD handlers
  const handleCreateBug = (
    payload: Omit<BugItem, 'id' | 'code' | 'createdAt' | 'updatedAt' | 'comments'>
  ) => {
    const now = new Date().toISOString();
    const code = `RL-${workspace.nextCodeNum}`;
    const newBug: BugItem = {
      ...payload,
      id: `bug-${Date.now()}`,
      code,
      createdAt: now,
      updatedAt: now,
      comments: [],
    };
    setWorkspace((prev) => ({
      ...prev,
      bugs: [newBug, ...prev.bugs],
      nextCodeNum: prev.nextCodeNum + 1,
    }));
    notify('Issue created', `${code}: ${newBug.title}`);
  };

  const handleUpdateBug = (bugId: string, patch: Partial<BugItem>) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) =>
        b.id === bugId ? { ...b, ...patch, updatedAt: now } : b
      ),
    }));
    notify('Changes saved');
  };

  const handleUpdateStatus = (bugId: string, status: BugStatus) => {
    const now = new Date().toISOString();
    const target = workspace.bugs.find((b) => b.id === bugId);
    setWorkspace((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) =>
        b.id === bugId ? { ...b, status, updatedAt: now } : b
      ),
    }));
    if (target) {
      const label =
        status === 'open' ? 'Open' : status === 'in_review' ? 'In Review' : 'Resolved';
      notify(`${target.code} moved to ${label}`);
    }
  };

  const handleDeleteBug = (bugId: string) => {
    const target = workspace.bugs.find((b) => b.id === bugId);
    setWorkspace((prev) => ({
      ...prev,
      bugs: prev.bugs.filter((b) => b.id !== bugId),
    }));
    notify('Issue deleted', target ? `${target.code} removed from queue.` : undefined, 'info');
  };

  const handleAddComment = (bugId: string, body: string, authorId: string) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) =>
        b.id === bugId
          ? {
              ...b,
              updatedAt: now,
              comments: [
                ...b.comments,
                { id: `cmt-${Date.now()}`, authorId, body, createdAt: now },
              ],
            }
          : b
      ),
    }));
    notify('Comment posted');
  };

  const handleToggleChecklistItem = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleLogChecklistBug = (item: AuditChecklistItem) => {
    openNewBugDrawer({
      screenId: activeScreenId,
      category: 'accessibility',
      wcagRule: `${item.criterion} ${item.title}`,
      title: `WCAG ${item.criterion}: ${item.title}`,
      description: item.description,
    });
  };

  const handleUpdateSettings = (settings: WorkspaceSettings) => {
    setWorkspace((prev) => ({ ...prev, settings }));
    notify('Settings updated');
  };

  const handleAddReviewer = (name: string, role: string, email: string) => {
    const newMember: Reviewer = {
      id: `rev-${Date.now()}`,
      name,
      role,
      email,
      avatarUrl: '',
    };
    setWorkspace((prev) => ({
      ...prev,
      reviewers: [...prev.reviewers, newMember],
    }));
    notify('Reviewer added', `${name} is now available for assignment.`);
  };

  const handleRemoveReviewer = (id: string) => {
    const target = workspace.reviewers.find((r) => r.id === id);
    setWorkspace((prev) => {
      const remaining = prev.reviewers.filter((r) => r.id !== id);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        reviewers: remaining,
        bugs: prev.bugs.map((b) =>
          b.assigneeId === id ? { ...b, assigneeId: remaining[0].id } : b
        ),
      };
    });
    if (target) notify('Reviewer removed', `${target.name} removed from team.`, 'info');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `redline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Backup exported', 'Saved workspace JSON file.');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PersistedState>;
        if (!Array.isArray(parsed.bugs) || !Array.isArray(parsed.checklist)) {
          throw new Error('Invalid format');
        }
        setWorkspace({
          bugs: parsed.bugs,
          reviewers:
            Array.isArray(parsed.reviewers) && parsed.reviewers.length > 0
              ? parsed.reviewers
              : SEED_REVIEWERS,
          checklist: parsed.checklist,
          settings: parsed.settings ?? SEED_SETTINGS,
          nextCodeNum: typeof parsed.nextCodeNum === 'number' ? parsed.nextCodeNum : 120,
        });
        notify('Backup restored', `Imported ${parsed.bugs.length} issues.`);
      } catch {
        notify('Import failed', 'Please select a valid Redline JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setWorkspace({
      bugs: SEED_BUGS,
      reviewers: SEED_REVIEWERS,
      checklist: SEED_CHECKLIST,
      settings: SEED_SETTINGS,
      nextCodeNum: 109,
    });
    notify('Demo data restored', 'Workspace reset to initial sample bugs.', 'info');
  };

  const editingBug = editingBugId
    ? workspace.bugs.find((b) => b.id === editingBugId) ?? null
    : null;

  const openBugCount = workspace.bugs.filter((b) => b.status !== 'resolved').length;
  const activeReviewer = workspace.reviewers[0];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            navigate('overview');
          }}
          className="flex items-center gap-2.5 px-2.5 py-1 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#1D4ED8] text-xs font-bold text-white"
          >
            R
          </span>
          <span>Redline</span>
        </a>

        {/* Primary nav */}
        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900/5 text-slate-900 dark:bg-white/10 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-900/[0.03] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'opacity-75'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </span>
                {id === 'bugs' && openBugCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {openBugCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom workspace info */}
      <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-3">
        <div className="px-2">
          <p className="truncate text-xs font-medium text-slate-900 dark:text-white">
            {workspace.settings.projectName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {workspace.settings.releaseVersion} · Demo Mode
          </p>
        </div>

        {activeReviewer && (
          <div className="flex items-center gap-2.5 px-2">
            <Avatar src={activeReviewer.avatarUrl} name={activeReviewer.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-900 dark:text-white">
                {activeReviewer.name}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {activeReviewer.role}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] dark:bg-[#0B0F17] dark:text-[#F3F4F6]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />
          <aside className="relative z-10 h-full w-64 border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Top Bar (Clean 1-row contract: Breadcrumbs — Controls) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-8 dark:border-slate-800 dark:bg-[#111827]/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="hidden text-slate-500 dark:text-slate-400 sm:inline">
                {workspace.settings.projectName}
              </span>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">/</span>
              <span className="truncate font-medium text-slate-900 dark:text-white">
                {VIEW_LABELS[activeView]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openNewBugDrawer({ screenId: activeScreenId })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report Bug</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main id="main-content" className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeView === 'overview' && (
            <OverviewView
              bugs={workspace.bugs}
              screens={SEED_SCREENS}
              reviewers={workspace.reviewers}
              checklist={workspace.checklist}
              settings={workspace.settings}
              onNavigate={navigate}
              onOpenNewBug={() => openNewBugDrawer({ screenId: activeScreenId })}
              onSelectBug={openEditBugDrawer}
            />
          )}

          {activeView === 'inspector' && (
            <InspectorView
              screens={SEED_SCREENS}
              bugs={workspace.bugs}
              activeScreenId={activeScreenId}
              onChangeScreen={setActiveScreenId}
              onDropPin={(screenId, x, y, viewport: ViewportMode) =>
                openNewBugDrawer({ screenId, pin: { x, y }, viewport })
              }
              onSelectBug={openEditBugDrawer}
              onOpenNewBug={(screenId) => openNewBugDrawer({ screenId })}
              onNotify={(title, description) => notify(title, description)}
            />
          )}

          {activeView === 'bugs' && (
            <BugsView
              bugs={workspace.bugs}
              screens={SEED_SCREENS}
              reviewers={workspace.reviewers}
              searchInputRef={bugSearchRef}
              onSelectBug={openEditBugDrawer}
              onUpdateStatus={handleUpdateStatus}
              onOpenNewBug={() => openNewBugDrawer({ screenId: activeScreenId })}
              onJumpToPin={(screenId) => navigate('inspector', screenId)}
              onNotify={(title, description) => notify(title, description)}
            />
          )}

          {activeView === 'accessibility' && (
            <AccessibilityView
              checklist={workspace.checklist}
              screens={SEED_SCREENS}
              onToggleChecklistItem={handleToggleChecklistItem}
              onLogChecklistBug={handleLogChecklistBug}
              onNotify={(title, description) => notify(title, description)}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={workspace.settings}
              reviewers={workspace.reviewers}
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              onUpdateSettings={handleUpdateSettings}
              onAddReviewer={handleAddReviewer}
              onRemoveReviewer={handleRemoveReviewer}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 px-4 py-4 text-xs text-slate-500 sm:px-8 dark:border-slate-800 dark:text-slate-400">
          <div className="mx-auto flex max-w-[1260px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>Redline Visual QA Workbench · Demo workspace with local persistence</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('inspector')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Visual Inspector
              </button>
              <button
                type="button"
                onClick={() => navigate('accessibility')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                WCAG Lab
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Shortcuts & Backup
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Create / Edit Bug Drawer */}
      <BugDrawer
        open={drawerOpen}
        editingBug={editingBug}
        defaults={draftDefaults}
        screens={SEED_SCREENS}
        reviewers={workspace.reviewers}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreateBug}
        onUpdate={handleUpdateBug}
        onDelete={handleDeleteBug}
        onAddComment={handleAddComment}
        onJumpToInspector={(screenId) => navigate('inspector', screenId)}
      />

      {/* Toast stack */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
