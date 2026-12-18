export type RouteView =
  | 'overview'
  | 'inspector'
  | 'bugs'
  | 'accessibility'
  | 'settings';

export type BugStatus = 'open' | 'in_review' | 'resolved';

export type BugSeverity = 'critical' | 'high' | 'medium' | 'low';

export type BugCategory =
  | 'visual'
  | 'accessibility'
  | 'layout'
  | 'interaction'
  | 'copy';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface Reviewer {
  id: string;
  name: string;
  role: string;
  email: string;
  avatarUrl: string;
}

export interface ScreenAsset {
  id: string;
  name: string;
  route: string;
  buildLabel: string;
  updatedAt: string;
  imageUrl: string;
  description: string;
  diffTitle: string;
  diffSummary: string;
}

export interface BugComment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface BugItem {
  id: string;
  code: string; // e.g. RL-104
  title: string;
  description: string;
  stepsToReproduce: string;
  screenId: string;
  pin?: {
    x: number; // percentage 0..100
    y: number; // percentage 0..100
  };
  viewport: ViewportMode;
  category: BugCategory;
  severity: BugSeverity;
  status: BugStatus;
  assigneeId: string;
  reporterId: string;
  wcagRule?: string;
  contrastPair?: {
    foreground: string;
    background: string;
  };
  createdAt: string;
  updatedAt: string;
  comments: BugComment[];
}

export interface AuditChecklistItem {
  id: string;
  criterion: string;
  title: string;
  description: string;
  group: 'Perceivable' | 'Operable' | 'Understandable' | 'Robust';
  checked: boolean;
  linkedBugCode?: string;
}

export interface WorkspaceSettings {
  projectName: string;
  releaseVersion: string;
  releaseTargetDate: string;
  environmentLabel: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
