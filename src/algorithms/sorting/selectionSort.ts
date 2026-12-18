import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function selectionSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('selection-sort', values);
  const n = trace.length;

  if (n <= 1) {
    return trace.finish();
  }

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;

    trace.record(
      'candidate',
      `开始寻找第 ${i + 1} 小的元素`,
      `暂时把 ${trace.valueAt(i)} 当作未排序部分的最小值。`,
      {
        highlights: { [i]: 'candidate' },
        activeRange: { start: i, end: n - 1 },
      },
    );

    for (let j = i + 1; j < n; j++) {
      const current = trace.valueAt(j);
      const minimum = trace.valueAt(minIndex);
      const smaller = current < minimum;

      trace.record(
        'compare',
        `比较 ${current} 与当前最小 ${minimum}`,
        smaller
          ? `${current} 更小，新的最小值候选是 ${current}。`
          : `${current} 不小于 ${minimum}，最小值候选不变。`,
        {
          highlights: {
            [minIndex]: 'compare',
            [j]: smaller ? 'candidate' : 'compare',
          },
          activeRange: { start: i, end: n - 1 },
          delta: { comparisons: 1 },
        },
      );

      if (smaller) {
        minIndex = j;
      }
    }

    if (minIndex !== i) {
      const a = trace.valueAt(i);
      const b = trace.valueAt(minIndex);
      trace.swapBars(i, minIndex);
      trace.record(
        'swap',
        `把最小值 ${b} 放到位置 ${i}`,
        `交换 ${a} 与 ${b}，至此第 ${i + 1} 个位置确定。`,
        {
          highlights: { [i]: 'swap', [minIndex]: 'swap' },
          activeRange: { start: i, end: n - 1 },
          delta: { swaps: 1, writes: 2 },
        },
      );
    }

    trace.markBaseState(i, 'sorted');
  }

  trace.markBaseState(n - 1, 'sorted');
  return trace.finish();
}
