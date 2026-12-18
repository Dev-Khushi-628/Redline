import { useState } from 'react';
import {
  Crosshair,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  Tablet,
  SlidersHorizontal,
  ArrowRight,
  Wand2,
  Plus,
} from 'lucide-react';
import type { BugItem, ScreenAsset, ViewportMode } from '../types/qa';
import {
  evaluateContrast,
  normalizeHex,
  suggestAccessibleForeground,
} from '../utils/contrast';
import { BeforeAfterDiff } from '../components/BeforeAfterDiff';
import {
  CATEGORY_LABEL,
  getSeverityPinBg,
  SeverityText,
  StatusText,
} from '../components/ui/StatusMeta';

interface InspectorViewProps {
  screens: ScreenAsset[];
  bugs: BugItem[];
  activeScreenId: string;
  onChangeScreen: (screenId: string) => void;
  onDropPin: (screenId: string, x: number, y: number, viewport: ViewportMode) => void;
  onSelectBug: (bugId: string) => void;
  onOpenNewBug: (screenId: string) => void;
  onNotify: (title: string, description?: string) => void;
}

export function InspectorView({
  screens,
  bugs,
  activeScreenId,
  onChangeScreen,
  onDropPin,
  onSelectBug,
  onOpenNewBug,
  onNotify,
}: InspectorViewProps) {
  const [mode, setMode] = useState<'pin' | 'diff'>('pin');
  const [pinModeActive, setPinModeActive] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Embedded quick contrast meter state
  const [fgColor, setFgColor] = useState('#9CA3AF');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  const activeScreen = screens.find((s) => s.id === activeScreenId) ?? screens[0];
  const screenBugs = bugs.filter((b) => b.screenId === activeScreen?.id);
  const pinnedBugs = screenBugs.filter((b) => b.pin);
  const activeBug =
    pinnedBugs.find((b) => b.id === selectedPinId) ??
    screenBugs.find((b) => b.id === selectedPinId) ??
    pinnedBugs[0] ??
    null;

  const evalResult = evaluateContrast(fgColor, bgColor);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinModeActive || !activeScreen) return;
    // Ignore clicks originating from existing pin buttons
    if ((e.target as HTMLElement).closest('button[data-pin-button="true"]')) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(2, Math.min(98, ((e.clientY - rect.top) / rect.height) * 100));
    onDropPin(activeScreen.id, Number(x.toFixed(1)), Number(y.toFixed(1)), viewport);
  };

  const handlePinSelect = (bug: BugItem) => {
    setSelectedPinId(bug.id);
    if (bug.contrastPair) {
      setFgColor(bug.contrastPair.foreground);
      setBgColor(bug.contrastPair.background);
    }
  };

  const handleAutoFixContrast = () => {
    const suggested = suggestAccessibleForeground(fgColor, bgColor, 4.5);
    if (suggested) {
      setFgColor(suggested);
      onNotify('Accessible color applied', `Updated foreground to ${suggested} (passes AA 4.5:1)`);
    }
  };

  const viewportWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div className="animate-panel-enter space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Visual Inspector
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Click anywhere on a product screen to drop a pin, or compare the before-and-after fix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Screen Switcher */}
          <label className="sr-only" htmlFor="inspector-screen-select">
            Select screen
          </label>
          <select
            id="inspector-screen-select"
            value={activeScreen?.id}
            onChange={(e) => {
              onChangeScreen(e.target.value);
              setSelectedPinId(null);
              setImgFailed(false);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {screens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.route})
              </option>
            ))}
          </select>

          {/* Mode Toggle */}
          <div
            role="tablist"
            aria-label="Inspector mode"
            className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'pin'}
              onClick={() => setMode('pin')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'pin'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              Pin & Inspect
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'diff'}
              onClick={() => setMode('diff')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'diff'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Before / After Diff
            </button>
          </div>
        </div>
      </div>

      {/* Two-column Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Stage Column */}
        <div className="xl:col-span-8 space-y-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono text-slate-900 dark:text-slate-100">
                {activeScreen?.route}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeScreen?.buildLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{pinnedBugs.length} pins</span>
            </div>

            {mode === 'pin' && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-0.5 rounded-md border border-slate-200 p-0.5 dark:border-slate-700">
                  {[
                    { id: 'desktop' as ViewportMode, icon: Monitor, label: 'Desktop frame' },
                    { id: 'tablet' as ViewportMode, icon: Tablet, label: 'Tablet frame' },
                    { id: 'mobile' as ViewportMode, icon: Smartphone, label: 'Mobile frame' },
                  ].map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setViewport(id)}
                      aria-label={label}
                      aria-pressed={viewport === id}
                      className={`rounded p-1.5 transition-colors ${
                        viewport === id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPins((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {showPins ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Hide pins
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Show pins
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPinModeActive((v) => !v)}
                  aria-pressed={pinModeActive}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    pinModeActive
                      ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  {pinModeActive ? 'Pin mode on' : 'Drop pin'}
                </button>
              </div>
            )}
          </div>

          {/* Canvas */}
          {mode === 'diff' ? (
            <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="mb-3">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {activeScreen?.diffTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {activeScreen?.diffSummary}
                </p>
              </div>
              {activeScreen && <BeforeAfterDiff screenId={activeScreen.id} initialPosition={50} />}
            </div>
          ) : (
            <div className="flex justify-center rounded-lg border border-slate-200 bg-slate-100/80 p-3 sm:p-5 dark:border-slate-800 dark:bg-[#0E131E]">
              <div
                onClick={handleStageClick}
                className={`relative w-full ${viewportWidthClass} overflow-hidden rounded-lg border border-slate-300/80 bg-white shadow-sm transition-all duration-200 dark:border-slate-700 ${
                  pinModeActive ? 'cursor-crosshair' : 'cursor-default'
                }`}
              >
                {!imgFailed && activeScreen ? (
                  <img
                    src={activeScreen.imageUrl}
                    alt={`${activeScreen.name} UI screenshot`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    draggable={false}
                    className="block w-full h-auto select-none"
                  />
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Monitor className="h-8 w-8 mb-2 opacity-60" />
                    <p className="text-sm font-medium">{activeScreen?.name}</p>
                    <p className="text-xs opacity-75">Preview unavailable — click to place pins</p>
                  </div>
                )}

                {/* Coordinate pins */}
                {showPins &&
                  pinnedBugs.map((bug, idx) => {
                    if (!bug.pin) return null;
                    const isSelected = activeBug?.id === bug.id;
                    return (
                      <button
                        key={bug.id}
                        type="button"
                        data-pin-button="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePinSelect(bug);
                        }}
                        aria-label={`Pin ${idx + 1}: ${bug.title}`}
                        style={{
                          left: `${bug.pin.x}%`,
                          top: `${bug.pin.y}%`,
                        }}
                        className={`absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-xs font-semibold shadow-md ring-2 ring-white transition-transform hover:scale-110 ${getSeverityPinBg(
                          bug.severity,
                          bug.status
                        )} ${isSelected ? 'scale-125 ring-[#1D4ED8] dark:ring-white z-20' : ''}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {mode === 'pin' && pinModeActive && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tip: Click anywhere on the screenshot above to place a new numbered pin and open the bug report form with exact coordinates.
            </p>
          )}
        </div>

        {/* Right Inspection Rail */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Selected Pin / Bug Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Screen Issues
              </h2>
              <button
                type="button"
                onClick={() => activeScreen && onOpenNewBug(activeScreen.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </button>
            </div>

            {activeBug ? (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-slate-500 dark:text-slate-400">
                    {activeBug.code}
                    {activeBug.pin &&
                      ` · (${activeBug.pin.x.toFixed(0)}%, ${activeBug.pin.y.toFixed(0)}%)`}
                  </span>
                  <StatusText status={activeBug.status} />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {activeBug.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeBug.description}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <SeverityText severity={activeBug.severity} />
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {CATEGORY_LABEL[activeBug.category]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectBug(activeBug.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA] whitespace-nowrap"
                  >
                    Edit details
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                No issues logged for this screen yet. Click anywhere on the canvas to drop your first pin.
              </p>
            )}

            {/* Compact list of pins on this screen */}
            {screenBugs.length > 0 && (
              <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                {screenBugs.map((bug, idx) => {
                  const isActive = activeBug?.id === bug.id;
                  return (
                    <button
                      key={bug.id}
                      type="button"
                      onClick={() => handlePinSelect(bug)}
                      className={`flex w-full items-start gap-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${getSeverityPinBg(
                          bug.severity,
                          bug.status
                        )}`}
                      >
                        {bug.pin ? idx + 1 : '·'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium">{bug.title}</span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {bug.code} · {CATEGORY_LABEL[bug.category]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Embedded Quick Contrast Meter */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Quick Contrast Check
              </h2>
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  evalResult.aaNormal
                    ? 'text-[#15803D] dark:text-[#4ADE80]'
                    : 'text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                {evalResult.ratio.toFixed(2)}:1
              </span>
            </div>

            <div
              className="mt-3 rounded-md border border-slate-200 px-3 py-3 text-center text-sm font-medium dark:border-slate-700"
              style={{ color: normalizeHex(fgColor) || fgColor, backgroundColor: normalizeHex(bgColor) || bgColor }}
            >
              Discount Code · Sample Text
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Foreground
                </span>
                <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5 dark:border-slate-700">
                  <input
                    type="color"
                    value={normalizeHex(fgColor) || '#111827'}
                    onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                    aria-label="Foreground color picker"
                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    aria-label="Foreground hex code"
                    className="w-full bg-transparent font-mono text-xs text-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Background
                </span>
                <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5 dark:border-slate-700">
                  <input
                    type="color"
                    value={normalizeHex(bgColor) || '#FFFFFF'}
                    onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                    aria-label="Background color picker"
                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    aria-label="Background hex code"
                    className="w-full bg-transparent font-mono text-xs text-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
              </label>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>AA Normal: {evalResult.aaNormal ? 'Pass' : 'Fail'}</span>
              <span>AAA: {evalResult.aaaNormal ? 'Pass' : 'Fail'}</span>
            </div>

            {!evalResult.aaNormal && (
              <button
                type="button"
                onClick={handleAutoFixContrast}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                Suggest Accessible Shade
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
