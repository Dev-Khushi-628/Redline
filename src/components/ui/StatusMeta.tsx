import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import type { BugCategory, BugSeverity, BugStatus } from '../../types/qa';

export const STATUS_LABEL: Record<BugStatus, string> = {
  open: 'Open',
  in_review: 'In Review',
  resolved: 'Resolved',
};

export const SEVERITY_LABEL: Record<BugSeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const CATEGORY_LABEL: Record<BugCategory, string> = {
  visual: 'Visual',
  accessibility: 'Accessibility',
  layout: 'Layout',
  interaction: 'Interaction',
  copy: 'Copy',
};

/**
 * Zero-pill semantic status text paired with an explicit icon for WCAG 1.4.1.
 */
export function StatusText({ status }: { status: BugStatus }) {
  if (status === 'resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#4ADE80] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }
  if (status === 'in_review') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] dark:text-[#FBBF24] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>In Review</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] whitespace-nowrap">
      <Circle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Open</span>
    </span>
  );
}

/**
 * Zero-pill semantic severity label paired with icon (never hue-only).
 */
export function SeverityText({ severity }: { severity: BugSeverity }) {
  if (severity === 'critical') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Critical</span>
      </span>
    );
  }
  if (severity === 'high') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C2410C] dark:text-[#FB923C] whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>High</span>
      </span>
    );
  }
  if (severity === 'medium') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] dark:text-[#FBBF24] whitespace-nowrap">
        <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Medium</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B6B] dark:text-[#9CA3AF] whitespace-nowrap">
      <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Low</span>
    </span>
  );
}

export function getSeverityPinBg(severity: BugSeverity, status: BugStatus): string {
  if (status === 'resolved') return 'bg-[#16A34A] text-white';
  if (severity === 'critical') return 'bg-[#DC2626] text-white';
  if (severity === 'high') return 'bg-[#EA580C] text-white';
  if (severity === 'medium') return 'bg-[#D97706] text-white';
  return 'bg-[#1D4ED8] text-white';
}
