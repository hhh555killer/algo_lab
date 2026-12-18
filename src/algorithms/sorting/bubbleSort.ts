import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function bubbleSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('bubble-sort', values);
  const n = trace.length;

  if (n <= 1) {
    return trace.finish();
  }

  for (let end = n - 1; end > 0; end--) {
    let swapped = false;

    for (let j = 0; j < end; j++) {
      const left = trace.valueAt(j);
      const right = trace.valueAt(j + 1);

      trace.record(
        'compare',
        `比较 ${left} 与 ${right}`,
        left > right
          ? `${left} 大于 ${right}，它们需要交换。`
          : `${left} 不大于 ${right}，这一对已经有序。`,
        {
          highlights: { [j]: 'compare', [j + 1]: 'compare' },
          activeRange: { start: 0, end },
          delta: { comparisons: 1 },
        },
      );

      if (left > right) {
        trace.swapBars(j, j + 1);
        trace.record(
          'swap',
          `交换 ${left} 与 ${right}`,
          `交换后，较大的 ${left} 向右移动一位。`,
          {
            highlights: { [j]: 'swap', [j + 1]: 'swap' },
            activeRange: { start: 0, end },
            delta: { swaps: 1, writes: 2 },
          },
        );
        swapped = true;
      }
    }

    trace.markBaseState(end, 'sorted');
    trace.record(
      swapped ? 'init' : 'early-exit',
      swapped ? `第 ${n - end} 趟完成` : '提前结束',
      swapped
        ? `本轮最大值已经固定在位置 ${end}，后续只需处理前面的区间。`
        : '整趟没有发生交换，说明数组已经有序。',
      swapped ? {} : { phase: 'complete' },
    );

    if (!swapped) {
      trace.resetBaseStates('sorted');
      return trace.finish('排序完成', '早停检测成功：数组原本就有序。');
    }
  }

  return trace.finish();
}
