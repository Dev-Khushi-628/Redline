import { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  Plus,
  Eye,
  Copy,
} from 'lucide-react';
import type { AuditChecklistItem, ScreenAsset } from '../types/qa';
import {
  evaluateContrast,
  normalizeHex,
  suggestAccessibleForeground,
} from '../utils/contrast';

interface AccessibilityViewProps {
  checklist: AuditChecklistItem[];
  screens: ScreenAsset[];
  onToggleChecklistItem: (id: string) => void;
  onLogChecklistBug: (item: AuditChecklistItem) => void;
  onNotify: (title: string, description?: string) => void;
}

type VisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'grayscale';

const VISION_OPTIONS: { id: VisionMode; label: string; note: string }[] = [
  { id: 'normal', label: 'Normal Vision', note: 'Standard full-spectrum rendering' },
  { id: 'protanopia', label: 'Protanopia', note: 'Reduced sensitivity to red light (~1% of men)' },
  { id: 'deuteranopia', label: 'Deuteranopia', note: 'Reduced sensitivity to green light (~5% of men)' },
  { id: 'tritanopia', label: 'Tritanopia', note: 'Reduced sensitivity to blue light (rare)' },
  { id: 'grayscale', label: 'Achromatopsia', note: 'Monochrome luminance-only vision test' },
];

const PRESET_PAIRS = [
  { label: 'Body Ink', fg: '#111827', bg: '#FFFFFF' },
  { label: 'Buggy Placeholder', fg: '#9CA3AF', bg: '#FFFFFF' },
  { label: 'Cobalt Button', fg: '#FFFFFF', bg: '#1D4ED8' },
  { label: 'Muted Caption', fg: '#525B6B', bg: '#F7F8FA' },
];

const VISION_FILTER_STYLE: Record<VisionMode, string> = {
  normal: 'none',
  protanopia: 'url(#redline-protanopia)',
  deuteranopia: 'url(#redline-deuteranopia)',
  tritanopia: 'url(#redline-tritanopia)',
  grayscale: 'grayscale(100%)',
};

export function AccessibilityView({
  checklist,
  screens,
  onToggleChecklistItem,
  onLogChecklistBug,
  onNotify,
}: AccessibilityViewProps) {
  const [fg, setFg] = useState('#9CA3AF');
  const [bg, setBg] = useState('#FFFFFF');
  const [vision, setVision] = useState<VisionMode>('normal');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [simImgFailed, setSimImgFailed] = useState(false);

  const safeFg = normalizeHex(fg) || '#111827';
  const safeBg = normalizeHex(bg) || '#FFFFFF';
  const result = evaluateContrast(safeFg, safeBg);

  const completed = checklist.filter((c) => c.checked).length;
  const pct = checklist.length > 0 ? Math.round((completed / checklist.length) * 100) : 0;

  const groups = ['All', 'Perceivable', 'Operable', 'Understandable', 'Robust'];
  const visibleChecklist =
    groupFilter === 'All'
      ? checklist
      : checklist.filter((item) => item.group === groupFilter);

  const applySuggestion = (target: number, label: string) => {
    const fixed = suggestAccessibleForeground(safeFg, safeBg, target);
    if (fixed) {
      setFg(fixed);
      onNotify(`Adjusted for WCAG ${label}`, `New foreground: ${fixed}`);
    }
  };

  const copyTokens = async () => {
    const text = `color: ${safeFg}; background-color: ${safeBg}; /* ${result.ratio.toFixed(2)}:1 */`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('CSS copied', text);
    } catch {
      onNotify('Copy unavailable', 'Select the hex codes manually.');
    }
  };

  return (
    <div className="animate-panel-enter space-y-8">
      {/* Hidden SVG color vision deficiency matrices */}
      <svg className="sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="redline-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="redline-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="redline-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Header */}
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Accessibility Lab
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Validate color contrast, simulate color vision deficiencies, and track WCAG 2.2 AA release sign-off.
        </p>
      </div>

      {/* Contrast Studio + Vision Simulator */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Contrast Studio */}
        <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Contrast & Legibility Tester
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time WCAG 2.1 relative luminance calculation
              </p>
            </div>
            <div className="text-right">
              <span
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  result.aaNormal
                    ? 'text-[#15803D] dark:text-[#4ADE80]'
                    : result.aaLarge
                      ? 'text-[#B45309] dark:text-[#FBBF24]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                {result.ratio.toFixed(2)}:1
              </span>
            </div>
          </div>

          {/* Color pickers */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Foreground (Text)
              </span>
              <div className="mt-1 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <input
                  type="color"
                  value={safeFg}
                  onChange={(e) => setFg(e.target.value.toUpperCase())}
                  aria-label="Foreground color picker"
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  className="w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none dark:text-white"
                />
              </div>
            </label>

            <button
              type="button"
              onClick={() => {
                setFg(safeBg);
                setBg(safeFg);
              }}
              aria-label="Swap foreground and background colors"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <label className="flex-1 block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Background (Surface)
              </span>
              <div className="mt-1 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <input
                  type="color"
                  value={safeBg}
                  onChange={(e) => setBg(e.target.value.toUpperCase())}
                  aria-label="Background color picker"
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                  className="w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none dark:text-white"
                />
              </div>
            </label>
          </div>

          {/* Preset buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Presets:</span>
            {PRESET_PAIRS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFg(p.fg);
                  setBg(p.bg);
                }}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Live specimen */}
          <div
            className="rounded-lg border border-slate-200 p-5 dark:border-slate-700"
            style={{ backgroundColor: safeBg, color: safeFg }}
          >
            <p className="font-display text-2xl font-semibold leading-tight">
              Clear typography saves every user time.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              This 14px body specimen shows real legibility against the chosen surface. Low-contrast
              placeholders and subtle muted captions are the most frequent release blocker in QA.
            </p>
            <p className="mt-3 font-mono text-xs tabular-nums">
              $449.74 · WCAG 1.4.3 Specimen
            </p>
          </div>

          {/* Pass / Fail matrix */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'AA Normal (4.5:1)', pass: result.aaNormal },
              { label: 'AA Large (3.0:1)', pass: result.aaLarge },
              { label: 'AAA Normal (7.0:1)', pass: result.aaaNormal },
              { label: 'UI Controls (3.0:1)', pass: result.uiComponent },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-md border border-slate-200 px-3 py-2.5 dark:border-slate-800"
              >
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.label}</p>
                <p
                  className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                    row.pass
                      ? 'text-[#15803D] dark:text-[#4ADE80]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {row.pass ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {row.pass ? 'Pass' : 'Fail'}
                </p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            {!result.aaNormal && (
              <button
                type="button"
                onClick={() => applySuggestion(4.5, 'AA')}
                className="rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors"
              >
                Auto-fix to AA (4.5:1)
              </button>
            )}
            {!result.aaaNormal && (
              <button
                type="button"
                onClick={() => applySuggestion(7.0, 'AAA')}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                Auto-fix to AAA (7.0:1)
              </button>
            )}
            <button
              type="button"
              onClick={copyTokens}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy CSS
            </button>
          </div>
        </section>

        {/* Color Vision Simulator */}
        <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-5 flex flex-col gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Color Vision Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Preview whether semantic UI states stay distinguishable without hue
            </p>
          </div>

          <div className="space-y-1.5">
            {VISION_OPTIONS.map((opt) => {
              const active = vision === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVision(opt.id)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-slate-900 dark:border-[#3B82F6] dark:bg-[#3B82F6]/10 dark:text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span className="font-medium">{opt.label}</span>
                  <span className="text-[11px] opacity-75 truncate ml-2">{opt.note}</span>
                </button>
              );
            })}
          </div>

          <div
            className="mt-1 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
            style={{ filter: VISION_FILTER_STYLE[vision] }}
          >
            {screens[1] && !simImgFailed ? (
              <img
                src={screens[1].imageUrl}
                alt="Analytics dashboard color vision simulation"
                referrerPolicy="no-referrer"
                onError={() => setSimImgFailed(true)}
                className="w-full rounded border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center rounded border border-slate-200 bg-white text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Color Contrast Swatch Preview
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-white">
              <div className="rounded bg-[#DC2626] py-1.5">Critical</div>
              <div className="rounded bg-[#D97706] py-1.5">Warning</div>
              <div className="rounded bg-[#16A34A] py-1.5">Resolved</div>
            </div>
          </div>
        </section>
      </div>

      {/* WCAG 2.2 AA Checklist */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              WCAG 2.2 AA Release Checklist
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {completed} of {checklist.length} criteria verified ({pct}%)
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Checklist principle filter"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          >
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={groupFilter === g}
                onClick={() => setGroupFilter(g)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  groupFilter === g
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-[#1D4ED8] transition-all duration-300 dark:bg-[#3B82F6]"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {visibleChecklist.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <label className="flex flex-1 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => onToggleChecklistItem(item.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.criterion}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        item.checked
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      · {item.group}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </label>

              {!item.checked && (
                <button
                  type="button"
                  onClick={() => onLogChecklistBug(item)}
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:self-center whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log as bug
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
