import { Activity, ArrowDownUp, PenLine } from 'lucide-react';
import type { BarsVisualState, StepSnapshot } from '../../algorithms/types';
import { BAR_GRADIENTS, STATE_TONES } from './stateStyles';

interface SortingCanvasProps {
  readonly snapshot: StepSnapshot<BarsVisualState>;
}

function numericId(id: string): number {
  const match = id.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export function SortingCanvas({ snapshot }: SortingCanvasProps) {
  const { visual, stats } = snapshot;
  const { bars } = visual;
  const values = bars.map((bar) => bar.value);
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 1;
  const spread = max - min;
  const positions = new Map(bars.map((bar, index) => [bar.id, index]));
  const stableBars = [...bars].sort((a, b) => numericId(a.id) - numericId(b.id));
  const pivotIndex = visual.pivotId ? positions.get(visual.pivotId) : undefined;

  const heightRatio = (value: number): number => {
    if (spread === 0) return 0.58;
    return 0.18 + ((value - min) / spread) * 0.7;
  };

  const pointerLabel = (label: string, index: number | undefined, color: string) => {
    if (index === undefined || bars.length === 0) return null;
    return (
      <span
        className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
        style={{
          left: `${((Math.min(index, bars.length - 1) + 0.5) / bars.length) * 100}%`,
          color,
          borderColor: `${color}55`,
          backgroundColor: `${color}18`,
        }}
      >
        {label}
      </span>
    );
  };

  return (
    <section className="surface-card min-h-[580px] overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_0_4px_rgba(99,102,241,0.12)]" />
            State timeline · Step {snapshot.index + 1}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-3xl">
            {snapshot.title}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Metric icon={Activity} label="比较" value={stats.comparisons} tone="#f59e0b" />
          <Metric icon={ArrowDownUp} label="交换" value={stats.swaps} tone="#f43f5e" />
          <Metric icon={PenLine} label="写入" value={stats.writes} tone="#6366f1" />
        </div>
      </div>

      <div className="relative mt-7 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/70 dark:bg-slate-900/45 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid-light bg-dot-grid opacity-55 dark:bg-dot-grid-dark" />

        {bars.length === 0 ? (
          <div className="relative flex min-h-[360px] items-center justify-center text-sm text-ink-soft dark:text-ink-muted">
            输入数组后将在这里生成柱状图。
          </div>
        ) : (
          <>
            <div className="relative mb-5 h-5">
              {pointerLabel('Left', visual.leftPointer, '#f59e0b')}
              {pointerLabel('Pivot', pivotIndex, '#06b6d4')}
              {pointerLabel('Right', visual.rightPointer, '#f59e0b')}
            </div>

            <div className="relative h-[360px] sm:h-[420px]" aria-label="排序柱状图">
              {stableBars.map((bar) => {
                const position = positions.get(bar.id) ?? 0;
                const ratio = heightRatio(bar.value);
                const isPivot = visual.pivotId === bar.id;
                const gap = bars.length > 18 ? '2px' : bars.length > 12 ? '3px' : '6px';
                return (
                  <div
                    key={bar.id}
                    className="absolute bottom-0 flex items-end justify-center transition-[left,height] duration-300 ease-out motion-reduce:transition-none"
                    style={{
                      left: `${(position / bars.length) * 100}%`,
                      width: `${100 / bars.length}%`,
                      height: `${ratio * 100}%`,
                      paddingInline: gap,
                    }}
                  >
                    <div
                      className="relative flex h-full w-full items-start justify-center rounded-t-xl rounded-b-md border border-white/30 pt-2 shadow-[0_10px_24px_-16px_rgba(15,23,42,0.75)] transition-all duration-300 ease-out motion-reduce:transition-none dark:border-white/10"
                      style={{
                        background: BAR_GRADIENTS[bar.state],
                        boxShadow:
                          bar.state === 'default' || bar.state === 'sorted'
                            ? undefined
                            : `0 0 24px -9px ${STATE_TONES[bar.state].glow}`,
                      }}
                    >
                      <span className="select-none font-mono text-[11px] font-semibold tabular-nums text-white drop-shadow-sm sm:text-xs">
                        {bar.value}
                      </span>
                      {isPivot && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-cyan-500 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white shadow-sm">
                          P
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative mt-5 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
              {visual.activeRange && (
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-[11px] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200">
                  active range [{visual.activeRange.start}, {visual.activeRange.end}]
                </span>
              )}
              {visual.heapSize !== undefined && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
                  heap size = {visual.heapSize}
                </span>
              )}
              {visual.pivotId && pivotIndex !== undefined && bars[pivotIndex] && (
                <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 font-mono text-[11px] text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200">
                  pivot = {bars[pivotIndex].value}
                </span>
              )}
            </div>

            {visual.bufferValues && visual.bufferValues.length > 0 && (
              <div className="relative mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/80 bg-white/75 p-3 backdrop-blur-sm dark:border-slate-700/70 dark:bg-slate-900/65">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft dark:text-ink-muted">
                  Merge buffer
                </span>
                {visual.bufferValues.map((value, index) => (
                  <span
                    key={`${index}-${value}`}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs font-semibold tabular-nums text-indigo-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-200"
                  >
                    {value}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div
        className="mt-5 rounded-2xl border p-4 transition-colors duration-300 dark:border-slate-700/70 dark:bg-slate-900/45"
        style={{
          backgroundColor: 'rgba(245, 158, 11, 0.075)',
          borderColor: 'rgba(245, 158, 11, 0.22)',
        }}
      >
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
          <span className="mr-2 font-semibold text-amber-700 dark:text-amber-300">当前解说</span>
          {snapshot.narration}
        </p>
      </div>
    </section>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  readonly icon: typeof Activity;
  readonly label: string;
  readonly value: number;
  readonly tone: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2 shadow-sm backdrop-blur-sm dark:border-slate-700/70 dark:bg-slate-900/55">
      <span
        className="flex h-7 w-7 items-center justify-center rounded-lg"
        style={{ color: tone, backgroundColor: `${tone}18` }}
      >
        <Icon size={14} strokeWidth={2.2} />
      </span>
      <div>
        <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft dark:text-ink-muted">
          {label}
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-ink dark:text-ink-dark">
          {value}
        </div>
      </div>
    </div>
  );
}
