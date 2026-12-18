import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type HighlightState,
  type LinearNode,
  type LinearOrientation,
  type LinearPointerSet,
  type LinearStructureKind,
  type LinearVisualState,
  type SnapshotPhase,
  type StepSnapshot,
  type StepStatistics,
} from '../types';

export type StackQueueOperation =
  | 'inspect'
  | 'push'
  | 'pop'
  | 'enqueue'
  | 'dequeue';

interface InternalItem {
  readonly id: string;
  readonly value: number;
}

interface SnapshotOptions {
  readonly states?: Readonly<Record<string, HighlightState>>;
  readonly pointers?: LinearPointerSet;
  readonly operationLabel?: string;
  readonly auxiliary?: LinearVisualState['auxiliary'];
  readonly stats?: StepStatistics;
  readonly phase?: SnapshotPhase;
}

function makeNodes(
  items: readonly InternalItem[],
  states: Readonly<Record<string, HighlightState>> = {},
): readonly LinearNode[] {
  return Object.freeze(
    items.map((item) =>
      Object.freeze({
        ...item,
        state: states[item.id] ?? 'default',
      }),
    ),
  );
}

function pushSnapshot(
  snapshots: StepSnapshot<LinearVisualState>[],
  structureKind: Extract<LinearStructureKind, 'stack' | 'queue'>,
  marker: string,
  title: string,
  narration: string,
  items: readonly InternalItem[],
  options: SnapshotOptions = {},
): void {
  const algorithmId = structureKind === 'stack' ? 'stack' : 'queue';
  const orientation: LinearOrientation =
    structureKind === 'stack' ? 'bottom-to-top' : 'left-to-right';
  const visual: LinearVisualState = Object.freeze({
    kind: 'linear',
    structureKind,
    nodes: makeNodes(items, options.states),
    orientation,
    pointers: Object.freeze(options.pointers ?? {}),
    operationLabel: options.operationLabel,
    auxiliary: options.auxiliary,
  });

  snapshots.push(
    Object.freeze({
      index: snapshots.length,
      phase: options.phase ?? 'running',
      title,
      narration,
      codeLine: Object.freeze(getCodeLine(algorithmId, marker)),
      stats: Object.freeze(options.stats ?? EMPTY_STATISTICS),
      visual,
    }),
  );
}

function stackPointers(items: readonly InternalItem[]): LinearPointerSet {
  return Object.freeze({
    topId: items[items.length - 1]?.id ?? null,
  });
}

function queuePointers(items: readonly InternalItem[]): LinearPointerSet {
  return Object.freeze({
    frontId: items[0]?.id ?? null,
    rearId: items[items.length - 1]?.id ?? null,
  });
}

export function runStackQueueOperation(
  structureKind: Extract<LinearStructureKind, 'stack' | 'queue'>,
  initialValues: readonly number[],
  operation: StackQueueOperation,
  operand?: number,
): AlgorithmRun<LinearVisualState> {
  const algorithmId = structureKind === 'stack' ? 'stack' : 'queue';
  const snapshots: StepSnapshot<LinearVisualState>[] = [];
  const prefix = structureKind === 'stack' ? 'stack' : 'queue';
  const initialItems: InternalItem[] = initialValues.map((value, index) => ({
    id: `${prefix}-${index}-${value}`,
    value,
  }));
  let nextId = initialValues.length;
  let currentItems = [...initialItems];
  let stats: StepStatistics = EMPTY_STATISTICS;

  pushSnapshot(
    snapshots,
    structureKind,
    'init',
    structureKind === 'stack' ? '栈：后进先出' : '队列：先进先出',
    structureKind === 'stack'
      ? initialItems.length === 0
        ? '栈为空，top 指向空位置。'
        : `栈底到栈顶依次为 ${initialItems.map((item) => item.value).join(', ')}；只有栈顶可以 Push/Pop。`
      : initialItems.length === 0
        ? '队列为空，front 与 rear 都为空。'
        : `队首到队尾依次为 ${initialItems.map((item) => item.value).join(', ')}；从 rear 入队，从 front 出队。`,
    initialItems,
    {
      phase: 'initial',
      pointers: structureKind === 'stack' ? stackPointers(initialItems) : queuePointers(initialItems),
      operationLabel: '初始状态',
    },
  );

  if (structureKind === 'stack') {
    if (operation === 'push') {
      const value = operand ?? 10;
      const item = { id: `${prefix}-${nextId++}-${value}`, value };
      currentItems = [...initialItems, item];
      stats = { ...stats, writes: stats.writes + 1 };
      pushSnapshot(
        snapshots,
        structureKind,
        'push',
        `Push(${value})`,
        `${value} 被压到栈顶；原来的 top 下方元素顺序保持不变。`,
        currentItems,
        {
          phase: 'complete',
          states: { [item.id]: 'inserted' },
          pointers: stackPointers(currentItems),
          operationLabel: 'push',
          stats,
        },
      );
    }

    if (operation === 'pop') {
      if (initialItems.length === 0) {
        pushSnapshot(
          snapshots,
          structureKind,
          'empty',
          'Pop()：栈为空',
          '没有栈顶元素可以移除，因此返回空结果；实现中应防止下溢。',
          initialItems,
          {
            phase: 'complete',
            pointers: stackPointers(initialItems),
            operationLabel: 'pop',
            stats,
          },
        );
      } else {
        const top = initialItems[initialItems.length - 1];
        pushSnapshot(
          snapshots,
          structureKind,
          'inspect-pop',
          `查看栈顶 ${top.value}`,
          'Pop 永远只操作栈顶，必须先把当前 top 高亮出来。',
          initialItems,
          {
            states: { [top.id]: 'removing' },
            pointers: stackPointers(initialItems),
            operationLabel: 'pop',
            stats,
          },
        );
        currentItems = initialItems.slice(0, -1);
        stats = { ...stats, writes: stats.writes + 1 };
        pushSnapshot(
          snapshots,
          structureKind,
          'pop',
          `Pop() 返回 ${top.value}`,
          `${top.value} 已经离开栈顶，top 指向下一个元素。`,
          currentItems,
          {
            phase: 'complete',
            pointers: stackPointers(currentItems),
            operationLabel: 'pop',
            stats,
          },
        );
      }
    }
  } else {
    if (operation === 'enqueue') {
      const value = operand ?? 10;
      const item = { id: `${prefix}-${nextId++}-${value}`, value };
      currentItems = [...initialItems, item];
      stats = { ...stats, writes: stats.writes + 1 };
      pushSnapshot(
        snapshots,
        structureKind,
        'enqueue',
        `Enqueue(${value})`,
        `${value} 从 rear 进入队列，成为新的队尾；已有元素的出队顺序不变。`,
        currentItems,
        {
          phase: 'complete',
          states: { [item.id]: 'inserted' },
          pointers: queuePointers(currentItems),
          operationLabel: 'enqueue',
          stats,
        },
      );
    }

    if (operation === 'dequeue') {
      if (initialItems.length === 0) {
        pushSnapshot(
          snapshots,
          structureKind,
          'empty',
          'Dequeue()：队列为空',
          '没有队首元素可以移除，因此返回空结果；实现中应防止下溢。',
          initialItems,
          {
            phase: 'complete',
            pointers: queuePointers(initialItems),
            operationLabel: 'dequeue',
            stats,
          },
        );
      } else {
        const front = initialItems[0];
        pushSnapshot(
          snapshots,
          structureKind,
          'inspect-dequeue',
          `查看队首 ${front.value}`,
          'Dequeue 永远移除最早进入队列的 front 元素。',
          initialItems,
          {
            states: { [front.id]: 'removing' },
            pointers: queuePointers(initialItems),
            operationLabel: 'dequeue',
            stats,
          },
        );
        currentItems = initialItems.slice(1);
        stats = { ...stats, writes: stats.writes + 1 };
        pushSnapshot(
          snapshots,
          structureKind,
          'dequeue',
          `Dequeue() 返回 ${front.value}`,
          `${front.value} 已经离开队首，下一元素成为新的 front。`,
          currentItems,
          {
            phase: 'complete',
            pointers: queuePointers(currentItems),
            operationLabel: 'dequeue',
            stats,
          },
        );
      }
    }
  }

  return Object.freeze({
    algorithm: getAlgorithmMeta(algorithmId),
    input: {
      structureKind,
      initialValues,
      operation,
      operand,
      finalValues: currentItems.map((item) => item.value),
    },
    snapshots: Object.freeze(snapshots),
  });
}
