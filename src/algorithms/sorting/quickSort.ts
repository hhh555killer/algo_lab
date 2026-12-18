import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function quickSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('quick-sort', values);

  if (trace.length <= 1) {
    return trace.finish();
  }

  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) {
      if (lo === hi) trace.markBaseState(lo, 'sorted');
      return;
    }

    const pivotValue = trace.valueAt(lo);
    let left = lo + 1;
    let right = hi;

    trace.record(
      'pivot',
      `选择 Pivot = ${pivotValue}`,
      `基准值 ${pivotValue} 固定在左端；左指针向右找不小于基准的元素，右指针向左找不大于基准的元素。`,
      {
        highlights: { [lo]: 'pivot' },
        pivotIndex: lo,
        leftPointer: left,
        rightPointer: right,
        activeRange: { start: lo, end: hi },
      },
    );

    while (left <= right) {
      while (left <= hi) {
        const candidate = trace.valueAt(left);
        const shouldAdvance = candidate < pivotValue;
        trace.record(
          'left-scan',
          `左指针检查 ${candidate}`,
          shouldAdvance
            ? `${candidate} 小于 Pivot ${pivotValue}，它已经在正确一侧，左指针右移。`
            : `${candidate} 不小于 Pivot ${pivotValue}，左指针停下。`,
          {
            highlights: { [lo]: 'pivot', [left]: 'compare' },
            pivotIndex: lo,
            leftPointer: left,
            rightPointer: right,
            activeRange: { start: lo, end: hi },
            delta: { comparisons: 1 },
          },
        );
        if (!shouldAdvance) break;
        left++;
      }

      while (right > lo) {
        const candidate = trace.valueAt(right);
        const shouldRetreat = candidate > pivotValue;
        trace.record(
          'right-scan',
          `右指针检查 ${candidate}`,
          shouldRetreat
            ? `${candidate} 大于 Pivot ${pivotValue}，它已经在正确一侧，右指针左移。`
            : `${candidate} 不大于 Pivot ${pivotValue}，右指针停下。`,
          {
            highlights: { [lo]: 'pivot', [right]: 'compare' },
            pivotIndex: lo,
            leftPointer: left,
            rightPointer: right,
            activeRange: { start: lo, end: hi },
            delta: { comparisons: 1 },
          },
        );
        if (!shouldRetreat) break;
        right--;
      }

      if (left < right) {
        const a = trace.valueAt(left);
        const b = trace.valueAt(right);
        trace.swapBars(left, right);
        trace.record(
          'swap',
          `交换 ${a} 与 ${b}`,
          `${a} 应该去右侧，${b} 应该去左侧，交换后继续向中间收缩。`,
          {
            highlights: { [left]: 'swap', [right]: 'swap', [lo]: 'pivot' },
            pivotIndex: lo,
            leftPointer: left,
            rightPointer: right,
            activeRange: { start: lo, end: hi },
            delta: { swaps: 1, writes: 2 },
          },
        );
        left++;
        right--;
      } else {
        break;
      }
    }

    const placedValue = trace.valueAt(right);
    trace.swapBars(lo, right);
    trace.record(
      'place-pivot',
      `把 Pivot ${pivotValue} 放到位置 ${right}`,
      `${placedValue} 被移到左端；Pivot 左侧都不大于它，右侧都不小于它。`,
      {
        highlights: { [right]: 'inserted', [lo]: 'swap' },
        pivotIndex: right,
        activeRange: { start: lo, end: hi },
        delta: { swaps: 1, writes: 2 },
      },
    );
    trace.markBaseState(right, 'sorted');

    trace.record(
      'recurse',
      '递归处理左右子区间',
      `继续排序 [${lo}, ${right - 1}] 与 [${right + 1}, ${hi}]。`,
      {
        activeRange: { start: lo, end: hi },
      },
    );

    sort(lo, right - 1);
    sort(right + 1, hi);
  };

  sort(0, trace.length - 1);
  return trace.finish();
}
