import { useCallback, useEffect, useRef, useState } from 'react';
import { GripVertical, CheckCircle2, AlertCircle } from 'lucide-react';

interface BeforeAfterDiffProps {
  screenId: string;
  compact?: boolean;
  initialPosition?: number;
}

function CheckoutMock({ variant }: { variant: 'before' | 'after' }) {
  const isBefore = variant === 'before';
  return (
    <div
      className="h-full w-full select-none bg-[#F3F4F6] p-5 sm:p-7 text-[#111827]"
      aria-hidden="true"
    >
      <div className="mx-auto flex h-full max-w-3xl flex-col justify-between gap-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 font-display text-base font-bold tracking-tight text-slate-900">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-900 text-[10px] font-bold text-white">
              F
            </span>
            FlowPay
          </div>
          <div className="text-xs text-slate-500">
            1. Plan · 2. Account · <span className="font-semibold text-[#1D4ED8]">3. Payment</span>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-12">
          {/* Summary */}
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 sm:col-span-5">
            <div>
              <p className="text-xs font-semibold text-slate-900">Order Summary</p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Pro Plan Annual</span>
                  <span className={`font-medium text-slate-900 ${isBefore ? '' : 'tabular-nums font-mono'}`}>
                    $299.00
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">API Access</span>
                  <span className={`font-medium text-slate-900 ${isBefore ? '' : 'tabular-nums font-mono'}`}>
                    $99.00
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-2 flex justify-between gap-2">
                  <span className="text-slate-600">Tax (13%)</span>
                  <span className={`text-slate-700 ${isBefore ? '' : 'tabular-nums font-mono'}`}>
                    $51.74
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-200 pt-3 flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-900">Total USD</span>
              <span className={`text-base font-bold text-slate-900 ${isBefore ? '' : 'tabular-nums font-mono'}`}>
                $449.74
              </span>
            </div>
          </div>

          {/* Payment */}
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 sm:col-span-7">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-900">Payment Details</p>
                <div className="flex items-center gap-1.5 text-[10px] font-medium">
                  <span className="rounded border border-slate-200 px-1.5 py-0.5 text-slate-700">VISA</span>
                  <span className="rounded border border-slate-200 px-1.5 py-0.5 text-slate-700">MC</span>
                  {isBefore ? (
                    <span className="rounded bg-blue-600 px-1 py-0.5 italic tracking-tighter text-blue-200">
                      AXM#
                    </span>
                  ) : (
                    <span className="rounded border border-slate-200 px-1.5 py-0.5 text-slate-700">
                      AMEX
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className={`text-[11px] font-medium ${isBefore ? 'text-slate-300' : 'text-slate-700'}`}>
                  Billing Address <span className={isBefore ? 'text-slate-300' : 'text-slate-500'}>(Optional)</span>
                </p>
                <div className="mt-1 flex gap-2">
                  <div
                    className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs ${
                      isBefore
                        ? 'border-slate-200 text-slate-300'
                        : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    Discount Code
                  </div>
                  <div
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      isBefore
                        ? 'bg-slate-100 text-slate-300'
                        : 'border border-slate-300 bg-white text-slate-800'
                    }`}
                  >
                    Apply
                  </div>
                </div>
                {isBefore ? (
                  <p className="mt-1 font-mono text-[10px] text-[#DC2626]">
                    Contrast 2.54:1 · Fails WCAG 1.4.3 AA
                  </p>
                ) : (
                  <p className="mt-1 font-mono text-[10px] text-[#15803D]">
                    Contrast 5.92:1 · Passes WCAG 1.4.3 AA
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3">
              <div
                className={`w-full rounded-md py-2 text-center text-xs font-semibold text-white ${
                  isBefore ? 'bg-blue-400' : 'bg-[#1D4ED8]'
                }`}
              >
                {isBefore ? 'Complete Secure Payment $449.74 — Confirm Now' : 'Pay $449.74'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalyticsMock({ variant }: { variant: 'before' | 'after' }) {
  const isBefore = variant === 'before';
  const rows = [
    { name: 'Acme Corp', sector: 'SaaS', spend: '$450K', state: 'Active' },
    { name: 'Globex', sector: 'Fintech', spend: '$315K', state: 'Active' },
    { name: 'Stark Ind.', sector: 'Tech', spend: '$280K', state: 'Churning' },
    { name: 'Wayne Ent.', sector: 'Logistics', spend: '$210K', state: 'Active' },
  ];

  return (
    <div className="h-full w-full select-none bg-[#F3F4F6] p-5 sm:p-7 text-[#111827]" aria-hidden="true">
      <div className="mx-auto flex h-full max-w-3xl flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-display text-base font-bold text-slate-900">
              {isBefore ? 'Performance Overview (Q3 2023)' : 'Performance Overview'}
            </p>
            <p className="text-[11px] text-slate-500">
              {isBefore ? 'Hard-coded period label' : 'Q4 2026 · Updated 12m ago'}
            </p>
          </div>
          <div className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700">
            {isBefore ? 'Q3 2023' : 'Q4 2026'}
          </div>
        </div>

        <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600">
              <tr>
                <th className="px-3 py-2">Account</th>
                <th className="px-3 py-2 hidden sm:table-cell">Industry</th>
                <th className="px-3 py-2 text-right">Annual Spend</th>
                <th className="px-3 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.name}>
                  <td className="px-3 py-2.5 font-medium text-slate-900">{r.name}</td>
                  <td className="px-3 py-2.5 text-slate-500 hidden sm:table-cell">{r.sector}</td>
                  <td className={`px-3 py-2.5 text-right text-slate-900 ${isBefore ? '' : 'font-mono tabular-nums'}`}>
                    {r.spend}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {isBefore ? (
                      <span className="inline-flex items-center gap-1">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            r.state === 'Churning'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {r.state}
                        </span>
                        <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {r.state}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          r.state === 'Churning' ? 'text-[#DC2626]' : 'text-[#15803D]'
                        }`}
                      >
                        {r.state === 'Churning' ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {r.state}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SettingsMock({ variant }: { variant: 'before' | 'after' }) {
  const isBefore = variant === 'before';
  return (
    <div className="h-full w-full select-none bg-[#F3F4F6] p-5 sm:p-7 text-[#111827]" aria-hidden="true">
      <div className="mx-auto grid h-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 sm:col-span-7">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">Organization Profile</p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <p className="font-medium text-slate-600">{isBefore ? 'Input Name' : 'Company Name'}</p>
                <div className={`mt-1 rounded border px-2 py-1.5 ${isBefore ? 'border-slate-200 text-slate-300' : 'border-slate-300 text-slate-800'}`}>
                  {isBefore ? 'Input Name' : 'FlowPay Inc.'}
                </div>
              </div>
              <div>
                <p className="font-medium text-slate-600">{isBefore ? 'Text' : 'Billing Email'}</p>
                <div className={`mt-1 rounded border px-2 py-1.5 truncate ${isBefore ? 'border-slate-200 text-slate-400' : 'border-slate-300 text-slate-800'}`}>
                  {isBefore ? 'nanurr.name@gmail.com' : 'billing@flowpay.io'}
                </div>
              </div>
              <div className="col-span-2">
                <p className="font-medium text-slate-600">{isBefore ? 'Address' : 'Street Address'}</p>
                <div className={`mt-1 rounded border px-2 py-1.5 ${isBefore ? 'border-red-200 text-slate-300' : 'border-slate-300 text-slate-800'}`}>
                  {isBefore ? 'Envet of Address · Address Address' : '548 Market Street, Suite 41200'}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <span className="rounded-md bg-[#1D4ED8] px-3 py-1.5 text-[11px] font-semibold text-white">
              Save Changes
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 sm:col-span-5">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">Notifications</p>
            <div className="mt-3 divide-y divide-slate-100 text-[11px]">
              {[
                isBefore ? 'Notifications' : 'Critical bug alerts',
                isBefore ? 'Eventtap messages' : 'Review digest emails',
                isBefore ? 'Notifications' : 'Release sign-off updates',
              ].map((label, idx) => (
                <div key={idx} className="flex items-center justify-between py-2.5">
                  <span className={isBefore && idx === 2 ? 'text-red-600' : 'text-slate-700'}>
                    {label}
                  </span>
                  <span
                    className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 ${
                      idx === 0 ? 'justify-end bg-[#1D4ED8]' : 'justify-start bg-slate-300'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full bg-white" />
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className={`text-[10px] font-mono ${isBefore ? 'text-[#DC2626]' : 'text-[#15803D]'}`}>
            {isBefore ? 'Duplicate labels · WCAG 2.4.6 fail' : 'Unique labels · WCAG 2.4.6 pass'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function BeforeAfterDiff({
  screenId,
  compact = false,
  initialPosition = 50,
}: BeforeAfterDiffProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e: PointerEvent) => {
      updateFromClientX(e.clientX);
    };
    const handleUp = () => setDragging(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, updateFromClientX]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 4));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(96);
    }
  };

  const renderMock = (variant: 'before' | 'after') => {
    if (screenId === 'scr-analytics') return <AnalyticsMock variant={variant} />;
    if (screenId === 'scr-settings') return <SettingsMock variant={variant} />;
    return <CheckoutMock variant={variant} />;
  };

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          updateFromClientX(e.clientX);
          setDragging(true);
        }}
        className={`relative w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 cursor-ew-resize select-none ${
          compact ? 'h-[430px] sm:h-[320px]' : 'h-[450px] sm:h-[400px]'
        }`}
      >
        {/* Base layer: After (Fixed) */}
        <div className="absolute inset-0">{renderMock('after')}</div>

        {/* Clipped overlay: Before (Buggy) */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        >
          {renderMock('before')}
        </div>

        {/* Corner labels (clean quiet typography, no pill sandwiches) */}
        <span className="pointer-events-none absolute top-2.5 left-3 z-10 rounded bg-slate-900/85 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
          Before · v2.3
        </span>
        <span className="pointer-events-none absolute top-2.5 right-3 z-10 rounded bg-[#1D4ED8]/90 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
          After · v2.4 Fix
        </span>

        {/* Divider handle */}
        <div
          className="absolute inset-y-0 z-20 w-0.5 bg-[#1D4ED8] shadow-[0_0_0_1px_rgba(255,255,255,0.65)]"
          style={{ left: `${position}%` }}
        >
          <button
            type="button"
            role="slider"
            aria-label="Compare before and after UI fix"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(position)}
            onKeyDown={handleKeyDown}
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragging(true);
            }}
            className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#1D4ED8] text-white shadow-md hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] transition-colors"
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Drag handle or use arrow keys to compare defect vs fix</span>
        <span className="font-mono tabular-nums">{Math.round(position)}% / {Math.round(100 - position)}%</span>
      </div>
    </div>
  );
}
