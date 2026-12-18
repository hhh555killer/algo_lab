import {
  Clock3,
  HardDrive,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { AlgorithmDefinition } from '../../algorithms/types';

interface HeaderProps {
  readonly algorithm: AlgorithmDefinition;
  readonly darkMode: boolean;
  readonly onToggleTheme: () => void;
  readonly onOpenMobileNavigation: () => void;
}

const STABILITY_LABEL = {
  stable: 'Stable',
  unstable: 'Unstable',
  'not-applicable': '—',
} as const;

export function Header({
  algorithm,
  darkMode,
  onToggleTheme,
  onOpenMobileNavigation,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-canvas-light/78 backdrop-blur-xl dark:border-slate-800/80 dark:bg-canvas-dark/78">
      <div className="mx-auto flex max-w-[1900px] items-center gap-3 px-3 py-3 sm:px-5">
        <button
          type="button"
          onClick={onOpenMobileNavigation}
          className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-ink-soft shadow-sm dark:border-slate-700/70 dark:bg-slate-900/70 dark:text-ink-muted xl:hidden"
          aria-label="打开导航"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-end justify-center gap-[3px] overflow-hidden rounded-xl bg-slate-950 p-2 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.9)] dark:bg-indigo-950">
            <span className="h-3 w-1.5 rounded-t-sm bg-indigo-400" />
            <span className="h-6 w-1.5 rounded-t-sm bg-amber-400" />
            <span className="h-4 w-1.5 rounded-t-sm bg-emerald-400" />
            <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-rose-400" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-[15px] font-bold tracking-tight text-slate-950 dark:text-white sm:text-base">
              Algorithm Lab
            </div>
            <div className="hidden text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 sm:block">
              Interactive CS Studio
            </div>
          </div>
        </div>

        <div className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-slate-700 lg:block" />

        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-sm font-semibold text-ink dark:text-ink-dark">
            {algorithm.name}
            <span className="ml-2 hidden text-xs font-medium text-ink-soft dark:text-ink-muted md:inline">
              {algorithm.englishName}
            </span>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 2xl:flex">
          <Badge icon={Clock3} label="Best" value={algorithm.complexity.bestTime} tone="indigo" />
          <Badge icon={Clock3} label="Average" value={algorithm.complexity.averageTime} tone="amber" />
          <Badge icon={Clock3} label="Worst" value={algorithm.complexity.worstTime} tone="rose" />
          <Badge icon={HardDrive} label="Space" value={algorithm.complexity.worstSpace} tone="emerald" />
          <Badge
            icon={ShieldCheck}
            label="Stability"
            value={STABILITY_LABEL[algorithm.complexity.stability]}
            tone="slate"
          />
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="focus-ring ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-ink-soft shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700/70 dark:bg-slate-900/70 dark:text-ink-muted dark:hover:border-indigo-400/35 dark:hover:text-indigo-200"
          aria-label={darkMode ? '切换到明亮主题' : '切换到暗黑主题'}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}

function Badge({
  icon: Icon,
  label,
  value,
  tone,
}: {
  readonly icon: typeof Clock3;
  readonly label: string;
  readonly value: string;
  readonly tone: 'indigo' | 'amber' | 'rose' | 'emerald' | 'slate';
}) {
  const tones = {
    indigo: 'border-indigo-200/80 bg-indigo-50/70 text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/[0.08] dark:text-indigo-200',
    amber: 'border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/[0.08] dark:text-amber-200',
    rose: 'border-rose-200/80 bg-rose-50/70 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/[0.08] dark:text-rose-200',
    emerald: 'border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/[0.08] dark:text-emerald-200',
    slate: 'border-slate-200/80 bg-slate-50/80 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300',
  };
  return (
    <div className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${tones[tone]}`}>
      <Icon size={12} />
      <div>
        <div className="text-[8px] font-bold uppercase tracking-[0.12em] opacity-65">{label}</div>
        <div className="font-mono text-[10px] font-bold leading-tight tabular-nums">{value}</div>
      </div>
    </div>
  );
}
