import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function mergeSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('merge-sort', values);

  if (trace.length <= 1) {
    return trace.finish();
  }

  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;

    const mid = Math.floor((lo + hi) / 2);
    trace.record(
      'divide',
      `拆分区间 [${lo}, ${hi}]`,
      `分成 [${lo}, ${mid}] 与 [${mid + 1}, ${hi}] 两个子问题。`,
      {
        activeRange: { start: lo, end: hi },
        mergeRanges: [
          { start: lo, end: mid, state: 'active' },
          { start: mid + 1, end: hi, state: 'candidate' },
        ],
      },
    );

    sort(lo, mid);
    sort(mid + 1, hi);

    const left = Array.from({ length: mid - lo + 1 }, (_, offset) =>
      trace.valueAt(lo + offset),
    );
    const right = Array.from({ length: hi - mid }, (_, offset) =>
      trace.valueAt(mid + 1 + offset),
    );
    const buffer = [...left, ...right];

    trace.record(
      'copy',
      `准备合并 [${lo}, ${mid}] 与 [${mid + 1}, ${hi}]`,
      `先读取左右两段：左侧 ${left.join(', ')}；右侧 ${right.join(', ')}。`,
      {
        activeRange: { start: lo, end: hi },
        bufferValues: buffer,
        mergeRanges: [
          { start: lo, end: mid, state: 'compare' },
          { start: mid + 1, end: hi, state: 'candidate' },
        ],
      },
    );

    let i = 0;
    let j = 0;
    let k = lo;

    while (i < left.length && j < right.length) {
      const takeLeft = left[i] <= right[j];
      const comparedLeft = left[i];
      const comparedRight = right[j];

      trace.record(
        'compare',
        `比较 ${comparedLeft} 与 ${comparedRight}`,
        takeLeft
          ? `${comparedLeft} 不大于 ${comparedRight}，优先取左侧元素，保持稳定性。`
          : `${comparedRight} 更小，取右侧元素。`,
        {
          highlights: {
            [lo + i]: takeLeft ? 'compare' : 'muted',
            [mid + 1 + j]: takeLeft ? 'muted' : 'compare',
          },
          activeRange: { start: lo, end: hi },
          bufferValues: buffer,
          delta: { comparisons: 1 },
        },
      );

      if (takeLeft) {
        trace.setValue(k, left[i]);
        trace.record(
          'take-left',
          `写入 ${left[i]}`,
          `左侧元素 ${left[i]} 被放回主数组位置 ${k}。`,
          {
            highlights: { [k]: 'write' },
            activeRange: { start: lo, end: hi },
            bufferValues: buffer,
            delta: { writes: 1 },
          },
        );
        i++;
      } else {
        trace.setValue(k, right[j]);
        trace.record(
          'take-right',
          `写入 ${right[j]}`,
          `右侧元素 ${right[j]} 被放回主数组位置 ${k}。`,
          {
            highlights: { [k]: 'write' },
            activeRange: { start: lo, end: hi },
            bufferValues: buffer,
            delta: { writes: 1 },
          },
        );
        j++;
      }
      k++;
    }

    while (i < left.length) {
      trace.setValue(k, left[i]);
      trace.record(
        'write',
        `复制左侧剩余元素 ${left[i]}`,
        `右侧已耗尽，把左侧剩余部分依次写回位置 ${k}。`,
        {
          highlights: { [k]: 'write' },
          activeRange: { start: lo, end: hi },
          bufferValues: buffer,
          delta: { writes: 1 },
        },
      );
      i++;
      k++;
    }

    while (j < right.length) {
      trace.setValue(k, right[j]);
      trace.record(
        'write',
        `复制右侧剩余元素 ${right[j]}`,
        `左侧已耗尽，把右侧剩余部分依次写回位置 ${k}。`,
        {
          highlights: { [k]: 'write' },
          activeRange: { start: lo, end: hi },
          bufferValues: buffer,
          delta: { writes: 1 },
        },
      );
      j++;
      k++;
    }

    trace.record(
      'write',
      `区间 [${lo}, ${hi}] 已有序`,
      `合并完成，该区间现在按非递减顺序排列。`,
      {
        highlights: Object.fromEntries(
          Array.from({ length: hi - lo + 1 }, (_, offset) => [lo + offset, 'sorted' as const]),
        ),
        activeRange: { start: lo, end: hi },
      },
    );
  };

  sort(0, trace.length - 1);
  return trace.finish();
}
