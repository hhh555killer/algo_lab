import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  cloneStatistics,
  createInitializedBars,
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type BarsVisualState,
  type HighlightState,
  type SnapshotPhase,
  type SortBar,
  type SortingAlgorithmId,
  type StepSnapshot,
  type StepStatistics,
} from '../types';

interface SnapshotOptions {
  readonly highlights?: Readonly<Record<number, HighlightState>>;
  readonly pivotIndex?: number;
  readonly leftPointer?: number;
  readonly rightPointer?: number;
  readonly activeRange?: { readonly start: number; readonly end: number };
  readonly mergeRanges?: readonly {
    readonly start: number;
    readonly end: number;
    readonly state: HighlightState;
  }[];
  readonly heapSize?: number;
  readonly bufferValues?: readonly number[];
  readonly delta?: Partial<StepStatistics>;
  readonly phase?: SnapshotPhase;
}

/**
 * Mutable trace writer used only while an engine is producing immutable
 * snapshots. The returned snapshots are frozen before they reach React.
 */
export class SortTrace {
  readonly algorithmId: SortingAlgorithmId;
  private bars: SortBar[];
  private readonly baseStates: HighlightState[];
  private stats: StepStatistics = EMPTY_STATISTICS;
  readonly snapshots: StepSnapshot<BarsVisualState>[] = [];

  constructor(algorithmId: SortingAlgorithmId, values: readonly number[]) {
    this.algorithmId = algorithmId;
    this.bars = [...createInitializedBars(values)];
    this.baseStates = values.map(() => 'default');
    this.record('init', '初始状态', '数组已载入，所有元素等待处理。', {
      phase: 'initial',
    });
  }

  get length(): number {
    return this.bars.length;
  }

  valueAt(index: number): number {
    return this.bars[index].value;
  }

  values(): number[] {
    return this.bars.map((bar) => bar.value);
  }

  idAt(index: number): string {
    return this.bars[index].id;
  }

  swapBars(left: number, right: number): void {
    if (left === right) return;
    const next = [...this.bars];
    [next[left], next[right]] = [next[right], next[left]];
    this.bars = next;
  }

  setValue(index: number, value: number): void {
    const next = [...this.bars];
    next[index] = { ...next[index], value };
    this.bars = next;
  }

  markBaseState(index: number, state: HighlightState): void {
    if (index >= 0 && index < this.baseStates.length) {
      this.baseStates[index] = state;
    }
  }

  markRange(start: number, end: number, state: HighlightState): void {
    const from = Math.max(0, start);
    const to = Math.min(this.length - 1, end);
    for (let index = from; index <= to; index++) {
      this.baseStates[index] = state;
    }
  }

  resetBaseStates(state: HighlightState = 'default'): void {
    this.baseStates.fill(state);
  }

  record(
    marker: string,
    title: string,
    narration: string,
    options: SnapshotOptions = {},
  ): void {
    if (options.delta) {
      this.stats = cloneStatistics(this.stats, options.delta);
    }

    const bars = Object.freeze(
      this.bars.map((bar, index) =>
        Object.freeze({
          ...bar,
          state: options.highlights?.[index] ?? this.baseStates[index] ?? 'default',
        }),
      ),
    );

    const visual: BarsVisualState = {
      kind: 'bars',
      bars,
      ...(options.pivotIndex !== undefined && bars[options.pivotIndex]
        ? { pivotId: bars[options.pivotIndex].id }
        : {}),
      ...(options.leftPointer !== undefined ? { leftPointer: options.leftPointer } : {}),
      ...(options.rightPointer !== undefined ? { rightPointer: options.rightPointer } : {}),
      ...(options.activeRange
        ? {
            activeRange: Object.freeze({
              ...options.activeRange,
              state: 'active' as const,
            }),
          }
        : {}),
      ...(options.mergeRanges
        ? { mergeRanges: Object.freeze(options.mergeRanges.map((range) => Object.freeze(range))) }
        : {}),
      ...(options.heapSize !== undefined ? { heapSize: options.heapSize } : {}),
      ...(options.bufferValues
        ? { bufferValues: Object.freeze([...options.bufferValues]) }
        : {}),
    };

    this.snapshots.push(
      Object.freeze({
        index: this.snapshots.length,
        phase: options.phase ?? 'running',
        title,
        narration,
        codeLine: Object.freeze(getCodeLine(this.algorithmId, marker)),
        stats: Object.freeze(this.stats),
        visual: Object.freeze(visual),
      }),
    );
  }

  finish(title = '排序完成', narration = '所有元素已按非递减顺序排列。'): AlgorithmRun<BarsVisualState> {
    this.resetBaseStates('sorted');
    this.record('complete', title, narration, {
      phase: 'complete',
      activeRange: undefined,
    });

    return Object.freeze({
      algorithm: getAlgorithmMeta(this.algorithmId),
      input: this.values(),
      snapshots: Object.freeze([...this.snapshots]),
    });
  }
}

export function normalizeSortInput(values: readonly number[]): number[] {
  return [...values];
}
