import type { AlgorithmRun, BarsVisualState } from '../types';
import { SortTrace } from './shared';

export function heapSort(values: readonly number[]): AlgorithmRun<BarsVisualState> {
  const trace = new SortTrace('heap-sort', values);
  const n = trace.length;

  if (n <= 1) {
    return trace.finish();
  }

  const siftDown = (rootStart: number, heapSize: number): void => {
    let root = rootStart;

    while (true) {
      const left = root * 2 + 1;
      if (left >= heapSize) return;

      let chosen = left;
      if (left + 1 < heapSize) {
        const leftValue = trace.valueAt(left);
        const rightValue = trace.valueAt(left + 1);
        trace.record(
          'sift-compare',
          `比较两个孩子 ${leftValue} 与 ${rightValue}`,
          rightValue > leftValue
            ? `右孩子 ${rightValue} 更大，选它作为下沉比较对象。`
            : `左孩子 ${leftValue} 更大，选它作为下沉比较对象。`,
          {
            highlights: { [left]: 'compare', [left + 1]: 'compare' },
            activeRange: { start: 0, end: heapSize - 1 },
            heapSize,
            delta: { comparisons: 1 },
          },
        );
        if (rightValue > leftValue) chosen = left + 1;
      }

      const parentValue = trace.valueAt(root);
      const childValue = trace.valueAt(chosen);
      const shouldStop = parentValue >= childValue;
      trace.record(
        'sift-compare',
        `比较父节点 ${parentValue} 与较大孩子 ${childValue}`,
        shouldStop
          ? `父节点 ${parentValue} 已经不小于 ${childValue}，堆性质恢复。`
          : `子节点 ${childValue} 更大，需要交换。`,
        {
          highlights: shouldStop
            ? { [root]: 'candidate', [chosen]: 'compare' }
            : { [root]: 'compare', [chosen]: 'compare' },
          activeRange: { start: 0, end: heapSize - 1 },
          heapSize,
          delta: { comparisons: 1 },
        },
      );

      if (shouldStop) {
        trace.record(
          'sift-stop',
          '停止下沉',
          `${parentValue} 已经维持最大堆性质，当前位置无需继续调整。`,
          {
            highlights: { [root]: 'inserted' },
            activeRange: { start: 0, end: heapSize - 1 },
            heapSize,
          },
        );
        return;
      }

      trace.swapBars(root, chosen);
      trace.record(
        'sift-swap',
        `交换 ${parentValue} 与 ${childValue}`,
        `较大的 ${childValue} 上浮，${parentValue} 继续向下寻找位置。`,
        {
          highlights: { [root]: 'swap', [chosen]: 'swap' },
          activeRange: { start: 0, end: heapSize - 1 },
          heapSize,
          delta: { swaps: 1, writes: 2 },
        },
      );
      root = chosen;
    }
  };

  trace.record(
    'build',
    '从最后一个非叶节点开始建堆',
    `依次对下标 ${Math.floor(n / 2) - 1} 到 0 的节点执行 push-down，使整个数组满足最大堆性质。`,
    {
      activeRange: { start: 0, end: n - 1 },
      heapSize: n,
    },
  );

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    trace.record(
      'build',
      `调整子树根 ${trace.valueAt(i)}`,
      `从下标 ${i} 向下调整，让父节点不小于它的孩子。`,
      {
        highlights: { [i]: 'compare' },
        activeRange: { start: 0, end: n - 1 },
        heapSize: n,
      },
    );
    siftDown(i, n);
  }

  trace.record(
    'build',
    '最大堆构建完成',
    '根节点现在是全局最大值；接下来把它交换到数组末尾。',
    {
      highlights: { 0: 'inserted' },
      activeRange: { start: 0, end: n - 1 },
      heapSize: n,
    },
  );

  for (let end = n - 1; end > 0; end--) {
    const rootValue = trace.valueAt(0);
    const endValue = trace.valueAt(end);
    trace.swapBars(0, end);
    trace.record(
      'extract',
      `把最大值 ${rootValue} 放到位置 ${end}`,
      `交换堆顶 ${rootValue} 与末尾 ${endValue}，有序后缀向外扩展一位。`,
      {
        highlights: { 0: 'swap', [end]: 'swap' },
        activeRange: { start: 0, end: end - 1 },
        heapSize: end,
        delta: { swaps: 1, writes: 2 },
      },
    );
    trace.markBaseState(end, 'sorted');
    siftDown(0, end);
  }

  return trace.finish();
}
