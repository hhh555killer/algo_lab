import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type HighlightState,
  type LinearNode,
  type LinearPointerSet,
  type LinearVisualState,
  type SnapshotPhase,
  type StepSnapshot,
  type StepStatistics,
} from '../types';

export type LinkedListOperation =
  | 'inspect'
  | 'insert-head'
  | 'insert-tail'
  | 'delete-value'
  | 'reverse';

interface InternalNode {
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

function makeVisual(
  nodes: readonly InternalNode[],
  states: Readonly<Record<string, HighlightState>> = {},
): readonly LinearNode[] {
  return Object.freeze(
    nodes.map((node) =>
      Object.freeze({
        ...node,
        state: states[node.id] ?? 'default',
      }),
    ),
  );
}

function pointerSet(
  nodes: readonly InternalNode[],
  overrides: Partial<LinearPointerSet> = {},
): LinearPointerSet {
  return Object.freeze({
    headId: nodes[0]?.id ?? null,
    tailId: nodes[nodes.length - 1]?.id ?? null,
    ...overrides,
  });
}

function pushSnapshot(
  snapshots: StepSnapshot<LinearVisualState>[],
  marker: string,
  title: string,
  narration: string,
  nodes: readonly InternalNode[],
  options: SnapshotOptions = {},
): void {
  const visual: LinearVisualState = Object.freeze({
    kind: 'linear',
    structureKind: 'linked-list',
    nodes: makeVisual(nodes, options.states),
    orientation: 'left-to-right',
    pointers: options.pointers ?? pointerSet(nodes),
    operationLabel: options.operationLabel,
    auxiliary: options.auxiliary,
  });

  snapshots.push(
    Object.freeze({
      index: snapshots.length,
      phase: options.phase ?? 'running',
      title,
      narration,
      codeLine: Object.freeze(getCodeLine('linked-list', marker)),
      stats: Object.freeze(options.stats ?? EMPTY_STATISTICS),
      visual,
    }),
  );
}

export function runLinkedListOperation(
  initialValues: readonly number[],
  operation: LinkedListOperation,
  operand?: number,
): AlgorithmRun<LinearVisualState> {
  const snapshots: StepSnapshot<LinearVisualState>[] = [];
  const initialNodes: InternalNode[] = initialValues.map((value, index) => ({
    id: `ll-${index}-${value}`,
    value,
  }));
  let nextId = initialValues.length;
  let stats: StepStatistics = EMPTY_STATISTICS;

  pushSnapshot(
    snapshots,
    'complete',
    '单向链表',
    initialNodes.length === 0
      ? '链表为空，head 与 tail 都指向 null。'
      : '节点通过 next 引用串联；head 指向第一个节点，tail 指向最后一个节点。',
    initialNodes,
    {
      phase: 'initial',
      operationLabel: '初始状态',
    },
  );

  let finalNodes = [...initialNodes];

  if (operation === 'insert-head') {
    const value = operand ?? 10;
    const node = { id: `ll-${nextId++}-${value}`, value };
    finalNodes = [node, ...initialNodes];
    stats = { ...stats, writes: stats.writes + 1 };
    pushSnapshot(
      snapshots,
      'head',
      `头插 ${value}`,
      `创建新节点并令 new.next = 原 head，再把 head 指向新节点；整个过程只需 O(1)。`,
      finalNodes,
      {
        phase: 'complete',
        states: { [node.id]: 'inserted' },
        operationLabel: 'insertHead',
        stats,
      },
    );
  }

  if (operation === 'insert-tail') {
    const value = operand ?? 10;
    const node = { id: `ll-${nextId++}-${value}`, value };
    finalNodes = [...initialNodes, node];

    if (initialNodes.length === 0) {
      pushSnapshot(
        snapshots,
        'tail',
        `尾插 ${value}`,
        '链表原本为空，新节点同时成为 head 与 tail。',
        finalNodes,
        {
          phase: 'complete',
          states: { [node.id]: 'inserted' },
          operationLabel: 'insertTail',
          stats: { ...stats, writes: stats.writes + 1 },
        },
      );
    } else {
      for (let i = 0; i < initialNodes.length; i++) {
        const nodeId = initialNodes[i].id;
        stats = {
          ...stats,
          comparisons: stats.comparisons + 1,
          visits: (stats.visits ?? 0) + 1,
        };
        pushSnapshot(
          snapshots,
          'tail-walk',
          `寻找尾节点：当前 ${initialNodes[i].value}`,
          i === initialNodes.length - 1
            ? `${initialNodes[i].value} 的 next 为 null，它就是尾节点。`
            : `${initialNodes[i].value} 的 next 不为 null，继续向后走。`,
          initialNodes,
          {
            states: { [nodeId]: 'compare' },
            pointers: pointerSet(initialNodes, { currentId: nodeId }),
            operationLabel: 'insertTail',
            stats,
          },
        );
      }
      pushSnapshot(
        snapshots,
        'tail',
        `把 ${value} 接到尾部`,
        '令原 tail.next 指向新节点，再把 tail 更新为新节点。',
        finalNodes,
        {
          phase: 'complete',
          states: { [node.id]: 'inserted' },
          operationLabel: 'insertTail',
          stats: { ...stats, writes: stats.writes + 1 },
        },
      );
    }
  }

  if (operation === 'delete-value') {
    const value = operand ?? 0;
    let foundIndex = -1;
    for (let i = 0; i < initialNodes.length; i++) {
      const node = initialNodes[i];
      stats = {
        ...stats,
        comparisons: stats.comparisons + 1,
        visits: (stats.visits ?? 0) + 1,
      };
      pushSnapshot(
        snapshots,
        i === 0 ? 'delete-head' : 'delete-walk',
        `检查节点 ${node.value}`,
        node.value === value
          ? `找到目标 ${value}，准备删除。`
          : `${node.value} 不是目标，继续沿 next 查找。`,
        initialNodes,
        {
          states: { [node.id]: node.value === value ? 'removing' : 'compare' },
          pointers: pointerSet(initialNodes, { currentId: node.id }),
          operationLabel: 'deleteValue',
          stats,
        },
      );
      if (node.value === value) {
        foundIndex = i;
        break;
      }
    }

    if (foundIndex === -1) {
      finalNodes = [...initialNodes];
      pushSnapshot(
        snapshots,
        'delete-walk',
        '没有找到目标',
        `链表中不存在 ${value}，结构保持不变。`,
        initialNodes,
        {
          phase: 'complete',
          operationLabel: 'deleteValue',
          stats,
        },
      );
    } else {
      finalNodes = initialNodes.filter((_, index) => index !== foundIndex);
      pushSnapshot(
        snapshots,
        foundIndex === 0 ? 'delete-head' : 'delete',
        foundIndex === 0 ? '更新 head' : '绕过被删除节点',
        foundIndex === 0
          ? `删除首节点：head = head.next。`
          : `令前一节点的 next 直接指向被删除节点的 next；定位前驱花了 O(n)。`,
        finalNodes,
        {
          phase: 'complete',
          operationLabel: 'deleteValue',
          stats: { ...stats, writes: stats.writes + 1 },
        },
      );
    }
  }

  if (operation === 'reverse') {
    let previous: InternalNode[] = [];
    let current = [...initialNodes];
    const allIds = initialNodes.map((node) => node.id);
    const untouched = new Set(allIds);

    pushSnapshot(
      snapshots,
      'reverse-rewire',
      '初始化三个指针',
      'prev = null，cur = head；准备逐个把 cur.next 改为指向前一个节点。',
      initialNodes,
      {
        pointers: pointerSet(initialNodes, { currentId: current[0]?.id ?? null }),
        operationLabel: 'reverseList',
        auxiliary: { label: '已反转前缀 prev', itemIds: [] },
        stats,
      },
    );

    while (current.length > 0) {
      const node = current[0];
      current = current.slice(1);
      previous = [node, ...previous];
      untouched.delete(node.id);
      stats = {
        ...stats,
        writes: stats.writes + 1,
        visits: (stats.visits ?? 0) + 1,
      };

      const visualOrder = [...previous, ...current];
      pushSnapshot(
        snapshots,
        'reverse-rewire',
        `反转 ${node.value} 的 next`,
        `保存 next 后，令 ${node.value}.next = prev；然后 prev 与 cur 各前进一位。`,
        visualOrder,
        {
          states: {
            [node.id]: 'swap',
            ...(current[0] ? { [current[0].id]: 'compare' } : {}),
          },
          pointers: pointerSet(visualOrder, {
            headId: previous[0]?.id ?? null,
            currentId: current[0]?.id ?? null,
            tailId: previous[previous.length - 1]?.id ?? null,
          }),
          operationLabel: 'reverseList',
          auxiliary: {
            label: '已反转前缀 prev',
            itemIds: previous.map((item) => item.id),
            note: untouched.size > 0 ? `还有 ${untouched.size} 个节点等待处理` : '全部节点已处理',
          },
          stats,
        },
      );
    }

    finalNodes = previous;
    pushSnapshot(
      snapshots,
      'complete',
      '反转完成',
      'prev 指向原尾节点，它已经成为新 head；所有 next 指针方向均已反转。',
      finalNodes,
      {
        phase: 'complete',
        states: { [finalNodes[0].id]: 'inserted' },
        operationLabel: 'reverseList',
        stats,
      },
    );
  }

  return Object.freeze({
    algorithm: getAlgorithmMeta('linked-list'),
    input: {
      initialValues,
      operation,
      operand,
      finalValues: finalNodes.map((node) => node.value),
    },
    snapshots: Object.freeze(snapshots),
  });
}
