import type { BugItem } from '../types/qa';

export function normalizeHex(hex: string): string | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((ch) => ch + ch)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const intVal = parseInt(norm.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function srgbChannelToLinear(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fg: string, bg: string): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastEvaluation {
  ratio: number;
  aaNormal: boolean; // >= 4.5
  aaLarge: boolean;  // >= 3.0
  aaaNormal: boolean; // >= 7.0
  aaaLarge: boolean;  // >= 4.5
  uiComponent: boolean; // >= 3.0
}

export function evaluateContrast(fg: string, bg: string): ContrastEvaluation {
  const ratio = getContrastRatio(fg, bg);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
    uiComponent: ratio >= 3.0,
  };
}

/**
 * Automatically adjusts foreground lightness (darker on light backgrounds,
 * lighter on dark backgrounds) until the target WCAG ratio is satisfied.
 */
export function suggestAccessibleForeground(
  fg: string,
  bg: string,
  targetRatio = 4.5
): string | null {
  const fgRgb = hexToRgb(fg);
  const bgLum = getRelativeLuminance(bg);
  if (!fgRgb) return null;

  if (getContrastRatio(fg, bg) >= targetRatio) {
    return normalizeHex(fg);
  }

  // Decide direction: darken if background is bright, brighten if background is dark
  const shouldDarken = bgLum > 0.179;

  for (let step = 1; step <= 100; step++) {
    const t = step / 100;
    const candidate = shouldDarken
      ? rgbToHex(fgRgb.r * (1 - t), fgRgb.g * (1 - t), fgRgb.b * (1 - t))
      : rgbToHex(
          fgRgb.r + (255 - fgRgb.r) * t,
          fgRgb.g + (255 - fgRgb.g) * t,
          fgRgb.b + (255 - fgRgb.b) * t
        );
    if (getContrastRatio(candidate, bg) >= targetRatio) {
      return candidate;
    }
  }

  return shouldDarken ? '#000000' : '#FFFFFF';
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const now = new Date('2026-12-18T10:00:00Z');
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function exportBugsToCsv(bugs: BugItem[], screenNames: Record<string, string>, reviewerNames: Record<string, string>): void {
  const headers = [
    'Code',
    'Title',
    'Screen',
    'Category',
    'Severity',
    'Status',
    'Viewport',
    'Assignee',
    'WCAG Rule',
    'Pin X (%)',
    'Pin Y (%)',
    'Updated',
  ];

  const escapeCsv = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = bugs.map((b) =>
    [
      b.code,
      b.title,
      screenNames[b.screenId] || b.screenId,
      b.category,
      b.severity,
      b.status,
      b.viewport,
      reviewerNames[b.assigneeId] || 'Unassigned',
      b.wcagRule || '',
      b.pin ? b.pin.x.toFixed(1) : '',
      b.pin ? b.pin.y.toFixed(1) : '',
      formatShortDate(b.updatedAt),
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `redline-bugs-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
