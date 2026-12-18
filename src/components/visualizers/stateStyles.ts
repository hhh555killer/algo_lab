import type { HighlightState } from '../../algorithms/types';

export interface StateTone {
  readonly color: string;
  readonly soft: string;
  readonly border: string;
  readonly glow: string;
}

export const STATE_TONES: Readonly<Record<HighlightState, StateTone>> = {
  default: {
    color: '#6366f1',
    soft: 'rgba(99, 102, 241, 0.10)',
    border: 'rgba(99, 102, 241, 0.30)',
    glow: 'rgba(99, 102, 241, 0.24)',
  },
  active: {
    color: '#f59e0b',
    soft: 'rgba(245, 158, 11, 0.13)',
    border: 'rgba(245, 158, 11, 0.38)',
    glow: 'rgba(245, 158, 11, 0.30)',
  },
  compare: {
    color: '#f59e0b',
    soft: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.34)',
    glow: 'rgba(245, 158, 11, 0.26)',
  },
  pivot: {
    color: '#06b6d4',
    soft: 'rgba(6, 182, 212, 0.12)',
    border: 'rgba(6, 182, 212, 0.38)',
    glow: 'rgba(6, 182, 212, 0.28)',
  },
  swap: {
    color: '#f43f5e',
    soft: 'rgba(244, 63, 94, 0.11)',
    border: 'rgba(244, 63, 94, 0.38)',
    glow: 'rgba(244, 63, 94, 0.28)',
  },
  write: {
    color: '#fb7185',
    soft: 'rgba(251, 113, 133, 0.12)',
    border: 'rgba(251, 113, 133, 0.36)',
    glow: 'rgba(251, 113, 133, 0.24)',
  },
  sorted: {
    color: '#10b981',
    soft: 'rgba(16, 185, 129, 0.11)',
    border: 'rgba(16, 185, 129, 0.34)',
    glow: 'rgba(16, 185, 129, 0.24)',
  },
  candidate: {
    color: '#8b5cf6',
    soft: 'rgba(139, 92, 246, 0.11)',
    border: 'rgba(139, 92, 246, 0.34)',
    glow: 'rgba(139, 92, 246, 0.24)',
  },
  visited: {
    color: '#818cf8',
    soft: 'rgba(129, 140, 248, 0.10)',
    border: 'rgba(129, 140, 248, 0.32)',
    glow: 'rgba(129, 140, 248, 0.22)',
  },
  frontier: {
    color: '#06b6d4',
    soft: 'rgba(6, 182, 212, 0.11)',
    border: 'rgba(6, 182, 212, 0.34)',
    glow: 'rgba(6, 182, 212, 0.24)',
  },
  path: {
    color: '#10b981',
    soft: 'rgba(16, 185, 129, 0.11)',
    border: 'rgba(16, 185, 129, 0.32)',
    glow: 'rgba(16, 185, 129, 0.22)',
  },
  found: {
    color: '#10b981',
    soft: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.38)',
    glow: 'rgba(16, 185, 129, 0.26)',
  },
  inserted: {
    color: '#10b981',
    soft: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.38)',
    glow: 'rgba(16, 185, 129, 0.26)',
  },
  removing: {
    color: '#f43f5e',
    soft: 'rgba(244, 63, 94, 0.12)',
    border: 'rgba(244, 63, 94, 0.38)',
    glow: 'rgba(244, 63, 94, 0.26)',
  },
  rotating: {
    color: '#f43f5e',
    soft: 'rgba(244, 63, 94, 0.12)',
    border: 'rgba(244, 63, 94, 0.40)',
    glow: 'rgba(244, 63, 94, 0.30)',
  },
  discarded: {
    color: '#94a3b8',
    soft: 'rgba(148, 163, 184, 0.10)',
    border: 'rgba(148, 163, 184, 0.28)',
    glow: 'rgba(148, 163, 184, 0.16)',
  },
  muted: {
    color: '#94a3b8',
    soft: 'rgba(148, 163, 184, 0.08)',
    border: 'rgba(148, 163, 184, 0.22)',
    glow: 'rgba(148, 163, 184, 0.12)',
  },
};

export const BAR_GRADIENTS: Readonly<Record<HighlightState, string>> = {
  default: 'linear-gradient(180deg, #818cf8 0%, #4f46e5 100%)',
  active: 'linear-gradient(180deg, #fbbf24 0%, #d97706 100%)',
  compare: 'linear-gradient(180deg, #fcd34d 0%, #f59e0b 100%)',
  pivot: 'linear-gradient(180deg, #67e8f9 0%, #0891b2 100%)',
  swap: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
  write: 'linear-gradient(180deg, #fda4af 0%, #fb7185 100%)',
  sorted: 'linear-gradient(180deg, #6ee7b7 0%, #059669 100%)',
  candidate: 'linear-gradient(180deg, #c4b5fd 0%, #7c3aed 100%)',
  visited: 'linear-gradient(180deg, #a5b4fc 0%, #6366f1 100%)',
  frontier: 'linear-gradient(180deg, #67e8f9 0%, #0891b2 100%)',
  path: 'linear-gradient(180deg, #6ee7b7 0%, #059669 100%)',
  found: 'linear-gradient(180deg, #6ee7b7 0%, #059669 100%)',
  inserted: 'linear-gradient(180deg, #6ee7b7 0%, #059669 100%)',
  removing: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
  rotating: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
  discarded: 'linear-gradient(180deg, #cbd5e1 0%, #94a3b8 100%)',
  muted: 'linear-gradient(180deg, #cbd5e1 0%, #94a3b8 100%)',
};
