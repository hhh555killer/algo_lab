import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function insertionSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('insertion-sort', values);
  const n = trace.length;

  if (n <= 1) {
    return trace.finish();
  }

  trace.markBaseState(0, 'sorted');

  for (let i = 1; i < n; i++) {
    const key = trace.valueAt(i);
    let j = i - 1;

    trace.record(
      'pick',
      `取出待插入元素 ${key}`,
      `左侧区间已经有序；现在寻找 ${key} 应该插入的位置。`,
      {
        highlights: { [i]: 'pivot' },
        activeRange: { start: 0, end: i },
      },
    );

    let moved = false;
    while (j >= 0) {
      const compared = trace.valueAt(j);
      const shouldShift = compared > key;

      trace.record(
        'compare',
        `比较 ${compared} 与 ${key}`,
        shouldShift
          ? `${compared} 大于 ${key}，需要向右让出位置。`
          : `${compared} 不大于 ${key}，插入位置已经找到。`,
        {
          highlights: { [j]: 'compare', [j + 1]: moved ? 'write' : 'pivot' },
          activeRange: { start: 0, end: i },
          delta: { comparisons: 1 },
        },
      );

      if (!shouldShift) break;

      trace.setValue(j + 1, compared);
      moved = true;
      trace.record(
        'shift',
        `把 ${compared} 向右移动`,
        `位置 ${j} 腾出一个空位，继续向左寻找 ${key} 的位置。`,
        {
          highlights: { [j]: 'compare', [j + 1]: 'write' },
          activeRange: { start: 0, end: i },
          delta: { writes: 1 },
        },
      );
      j--;
    }

    trace.setValue(j + 1, key);
    trace.record(
      'place',
      `放置 ${key}`,
      `${key} 已插入正确位置，前缀重新保持有序。`,
      {
        highlights: { [j + 1]: 'inserted' },
        activeRange: { start: 0, end: i },
        delta: { writes: 1 },
      },
    );

    trace.markRange(0, i, 'sorted');
  }

  return trace.finish();
}
