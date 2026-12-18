import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import type { PlaybackSpeed } from '../algorithms/types';

interface PlayerControlsProps {
  readonly currentIndex: number;
  readonly totalSnapshots: number;
  readonly isPlaying: boolean;
  readonly speed: PlaybackSpeed;
  readonly onTogglePlay: () => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onReset: () => void;
  readonly onSeek: (index: number) => void;
  readonly onSpeedChange: (speed: PlaybackSpeed) => void;
}

const SPEEDS: readonly PlaybackSpeed[] = [0.5, 1, 2, 4];

export function PlayerControls({
  currentIndex,
  totalSnapshots,
  isPlaying,
  speed,
  onTogglePlay,
  onPrevious,
  onNext,
  onReset,
  onSeek,
  onSpeedChange,
}: PlayerControlsProps) {
  const lastIndex = Math.max(0, totalSnapshots - 1);
  const safeIndex = Math.min(Math.max(currentIndex, 0), lastIndex);
  const progress = lastIndex === 0 ? 100 : (safeIndex / lastIndex) * 100;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6 sm:px-5">
      <div className="player-glass pointer-events-auto w-full max-w-5xl rounded-2xl border border-white/65 bg-white/78 p-3 shadow-lab backdrop-blur-xl dark:border-slate-700/65 dark:bg-slate-900/78 dark:shadow-lab-dark sm:px-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ControlButton label="重置" onClick={onReset}>
              <RotateCcw size={16} />
            </ControlButton>
            <ControlButton label="回到起点" onClick={() => onSeek(0)} disabled={safeIndex === 0}>
              <SkipBack size={16} />
            </ControlButton>
            <ControlButton label="上一步" onClick={onPrevious} disabled={safeIndex === 0}>
              <ChevronLeft size={18} />
            </ControlButton>
            <button
              type="button"
              onClick={onTogglePlay}
              className="focus-ring mx-0.5 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-[0_12px_28px_-14px_rgba(79,70,229,0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-14px_rgba(79,70,229,0.95)] active:translate-y-0 sm:h-12 sm:w-12"
              aria-label={isPlaying ? '暂停播放' : '开始播放'}
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="translate-x-0.5" />}
            </button>
            <ControlButton label="下一步" onClick={onNext} disabled={safeIndex === lastIndex}>
              <ChevronRight size={18} />
            </ControlButton>
            <ControlButton label="跳到结尾" onClick={() => onSeek(lastIndex)} disabled={safeIndex === lastIndex}>
              <SkipForward size={16} />
            </ControlButton>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
                Snapshot timeline
              </span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-soft dark:text-ink-muted">
                {String(safeIndex + 1).padStart(2, '0')} / {String(totalSnapshots).padStart(2, '0')}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={lastIndex}
              step={1}
              value={safeIndex}
              onChange={(event) => onSeek(Number(event.target.value))}
              aria-label="快照进度"
              className="timeline-slider w-full"
              style={{ '--timeline-progress': `${progress}%` } as React.CSSProperties}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-ink-soft dark:text-ink-muted sm:flex">
              <Gauge size={13} />
              Speed
            </span>
            <div className="flex flex-1 rounded-xl bg-slate-100/90 p-1 dark:bg-slate-800/90 lg:flex-none">
              {SPEEDS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onSpeedChange(value)}
                  className={`focus-ring min-w-11 rounded-lg px-2 py-1.5 font-mono text-[10px] font-bold tabular-nums transition ${
                    speed === value
                      ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200'
                      : 'text-ink-soft hover:text-ink dark:text-ink-muted dark:hover:text-ink-dark'
                  }`}
                >
                  {value}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  disabled,
  children,
}: {
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled?: boolean;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-ink-soft transition hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700/75 dark:bg-slate-800/65 dark:text-ink-muted dark:hover:border-indigo-400/35 dark:hover:text-indigo-200 sm:h-10 sm:w-10"
    >
      {children}
    </button>
  );
}
