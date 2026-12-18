import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type HighlightState,
  type StepSnapshot,
  type StepStatistics,
  type TreeVisualEdge,
  type TreeVisualNode,
  type TreeVisualState,
} from '../types';

export type AvlOperation = 'inspect' | 'insert';

interface AvlNode {
  readonly id: string;
  readonly value: number;
  left: AvlNode | null;
  right: AvlNode | null;
  parent: AvlNode | null;
  height: number;
}

interface SnapshotOptions {
  readonly states?: ReadonlyMap<string, HighlightState>;
  readonly activeNodeId?: string | null;
  readonly rotationLabel?: string;
  readonly stats?: StepStatistics;
  readonly phase?: 'initial' | 'running' | 'complete';
}

function createNode(id: string, value: number): AvlNode {
  return {
    id,
    value,
    left: null,
    right: null,
    parent: null,
    height: 0,
  };
}

function heightOf(node: AvlNode | null): number {
  return node ? node.height : -1;
}

function balanceOf(node: AvlNode): number {
  return heightOf(node.left) - heightOf(node.right);
}

function recalculate(node: AvlNode): void {
  node.height = Math.max(heightOf(node.left), heightOf(node.right)) + 1;
}

function rotateLeft(root: AvlNode | null, x: AvlNode): AvlNode {
  const y = x.right!;
  const oldParent = x.parent;
  const wasLeft = oldParent?.left === x;

  x.right = y.left;
  if (y.left) y.left.parent = x;

  y.left = x;
  x.parent = y;
  y.parent = oldParent;

  if (!oldParent) {
    root = y;
  } else if (wasLeft) {
    oldParent.left = y;
  } else {
    oldParent.right = y;
  }

  recalculate(x);
  recalculate(y);
  return root ?? y;
}

function rotateRight(root: AvlNode | null, x: AvlNode): AvlNode {
  const y = x.left!;
  const oldParent = x.parent;
  const wasLeft = oldParent?.left === x;

  x.left = y.right;
  if (y.right) y.right.parent = x;

  y.right = x;
  x.parent = y;
  y.parent = oldParent;

  if (!oldParent) {
    root = y;
  } else if (wasLeft) {
    oldParent.left = y;
  } else {
    oldParent.right = y;
  }

  recalculate(x);
  recalculate(y);
  return root ?? y;
}

function buildVisual(
  root: AvlNode | null,
  states: ReadonlyMap<string, HighlightState> = new Map(),
  activeNodeId?: string | null,
): { nodes: readonly TreeVisualNode[]; edges: readonly TreeVisualEdge[] } {
  const nodes: TreeVisualNode[] = [];
  const edges: TreeVisualEdge[] = [];

  const walk = (
    node: AvlNode | null,
    parentId: string | null,
    side: 'left' | 'right' | null,
    depth: number,
  ): number => {
    if (!node) return -1;
    const leftHeight = walk(node.left, node.id, 'left', depth + 1);
    const rightHeight = walk(node.right, node.id, 'right', depth + 1);
    const visualHeight = Math.max(leftHeight, rightHeight) + 1;
    const state: HighlightState =
      node.id === activeNodeId ? 'active' : states.get(node.id) ?? 'default';

    nodes.push(
      Object.freeze({
        id: node.id,
        label: String(node.value),
        value: node.value,
        parentId,
        side,
        state,
        depth,
        height: Math.max(heightOf(node), 0),
        balanceFactor: balanceOf(node),
      }),
    );

    if (parentId) {
      edges.push(
        Object.freeze({
          id: `${parentId}->${node.id}`,
          from: parentId,
          to: node.id,
          state: state === 'active' || state === 'rotating' ? 'active' : 'default',
        }),
      );
    }
    return visualHeight;
  };

  walk(root, null, null, 0);
  return { nodes: Object.freeze(nodes), edges: Object.freeze(edges) };
}

function pushSnapshot(
  snapshots: StepSnapshot<TreeVisualState>[],
  marker: string,
  title: string,
  narration: string,
  root: AvlNode | null,
  options: SnapshotOptions = {},
): void {
  const data = buildVisual(root, options.states, options.activeNodeId);
  const visual: TreeVisualState = Object.freeze({
    kind: 'tree',
    variant: 'avl',
    rootId: root?.id ?? null,
    nodes: data.nodes,
    edges: data.edges,
    activeNodeId: options.activeNodeId,
    rotationLabel: options.rotationLabel,
  });

  snapshots.push(
    Object.freeze({
      index: snapshots.length,
      phase: options.phase ?? 'running',
      title,
      narration,
      codeLine: Object.freeze(getCodeLine('avl-insert', marker)),
      stats: Object.freeze(options.stats ?? EMPTY_STATISTICS),
      visual: Object.freeze(visual),
    }),
  );
}

function rotateLeftLocal(x: AvlNode): AvlNode {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  recalculate(x);
  recalculate(y);
  return y;
}

function rotateRightLocal(y: AvlNode): AvlNode {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  recalculate(y);
  recalculate(x);
  return x;
}

function insertSilently(root: AvlNode | null, node: AvlNode): AvlNode {
  if (!root) return node;

  if (node.value < root.value) {
    root.left = insertSilently(root.left, node);
  } else {
    root.right = insertSilently(root.right, node);
  }
  recalculate(root);

  const bf = balanceOf(root);
  if (bf > 1 && node.value < root.left!.value) {
    return rotateRightLocal(root);
  }
  if (bf < -1 && node.value > root.right!.value) {
    return rotateLeftLocal(root);
  }
  if (bf > 1 && node.value > root.left!.value) {
    root.left = rotateLeftLocal(root.left!);
    return rotateRightLocal(root);
  }
  if (bf < -1 && node.value < root.right!.value) {
    root.right = rotateRightLocal(root.right!);
    return rotateLeftLocal(root);
  }
  return root;
}

function assignParentLinks(node: AvlNode | null, parent: AvlNode | null = null): void {
  if (!node) return;
  node.parent = parent;
  assignParentLinks(node.left, node);
  assignParentLinks(node.right, node);
}

export function runAvlInsert(
  initialValues: readonly number[],
  value?: number,
  operation: AvlOperation = value === undefined ? 'inspect' : 'insert',
): AlgorithmRun<TreeVisualState> {
  const snapshots: StepSnapshot<TreeVisualState>[] = [];
  let nextId = 0;
  let root: AvlNode | null = null;
  const finalValues = [...initialValues];

  for (const existing of initialValues) {
    root = insertSilently(root, createNode(`avl-${nextId++}`, existing));
    assignParentLinks(root);
  }

  let stats: StepStatistics = EMPTY_STATISTICS;

  pushSnapshot(
    snapshots,
    'complete',
    'AVL 树',
    'AVL 要求每个节点的左右子树高度差不超过 1；节点下方的小数字是平衡因子。',
    root,
    { phase: 'initial' },
  );

  if (operation === 'inspect' || value === undefined) {
    return Object.freeze({
      algorithm: getAlgorithmMeta('avl-insert'),
      input: { initialValues, finalValues },
      snapshots: Object.freeze(snapshots),
    });
  }

  if (initialValues.includes(value)) {
    pushSnapshot(
      snapshots,
      'complete',
      `忽略重复键 ${value}`,
      '本演示采用不含重复键的 AVL 语义，因此已经存在的键不会再次插入。',
      root,
      { phase: 'complete' },
    );
    return Object.freeze({
      algorithm: getAlgorithmMeta('avl-insert'),
      input: { initialValues, finalValues },
      snapshots: Object.freeze(snapshots),
    });
  }

  const node = createNode(`avl-${nextId++}`, value);
  const path = new Map<string, HighlightState>();

  if (!root) {
    root = node;
    finalValues.push(value);
    stats = { ...stats, visits: 1, writes: 1 };
    pushSnapshot(
      snapshots,
      'attach',
      `插入 ${value}`,
      '空树中插入第一个键，它直接成为根节点，平衡因子为 0。',
      root,
      {
        phase: 'complete',
        states: new Map([[node.id, 'inserted']]),
        activeNodeId: node.id,
        stats,
      },
    );
  } else {
    let current = root;
    let parent = root;

    while (current) {
      parent = current;
      path.set(current.id, 'visited');
      stats = { ...stats, comparisons: stats.comparisons + 1, visits: (stats.visits ?? 0) + 1 };
      const goLeft = value < current.value;
      pushSnapshot(
        snapshots,
        'descend',
        `沿 BST 路径比较：${value} 与 ${current.value}`,
        goLeft ? '目标更小，进入左子树。' : '目标更大，进入右子树。',
        root,
        {
          states: new Map(path),
          activeNodeId: current.id,
          stats,
        },
      );
      current = goLeft ? current.left! : current.right!;
    }

    if (value < parent.value) parent.left = node;
    else parent.right = node;
    node.parent = parent;
    finalValues.push(value);
    stats = { ...stats, writes: stats.writes + 1 };

    const insertedStates = new Map(path);
    insertedStates.set(node.id, 'inserted');
    pushSnapshot(
      snapshots,
      'attach',
      `插入 ${value} 到叶位置`,
      `新节点先像普通 BST 一样挂在 ${parent.value} 下面；随后沿父链向上更新高度与平衡因子。`,
      root,
      {
        states: insertedStates,
        activeNodeId: node.id,
        stats,
      },
    );

    let cursor: AvlNode | null = parent;
    let rotationOccurred = false;

    while (cursor) {
      recalculate(cursor);
      const bf = balanceOf(cursor);
      const states = new Map(path);
      states.set(node.id, 'inserted');

      if (bf > 1) {
        const left = cursor.left!;
        if (value < left.value) {
          states.set(cursor.id, 'rotating');
          pushSnapshot(
            snapshots,
            'll',
            `检测到 LL：在 ${cursor.value} 处失衡`,
            `平衡因子为 +${bf}，新节点位于左孩子的左侧，需要一次右旋。`,
            root,
            {
              states,
              activeNodeId: cursor.id,
              rotationLabel: 'LL · right rotation',
              stats,
            },
          );
          root = rotateRight(root, cursor);
          const after = new Map(states);
          after.delete(cursor.id);
          after.set(left.id, 'rotating');
          pushSnapshot(
            snapshots,
            'll',
            'LL 旋转完成',
            `${left.value} 上升为子树根，${cursor.value} 成为它的右孩子；当前子树恢复平衡。`,
            root,
            {
              states: after,
              activeNodeId: left.id,
              rotationLabel: 'LL',
              stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
            },
          );
          rotationOccurred = true;
          break;
        }

        states.set(cursor.id, 'rotating');
        states.set(left.id, 'rotating');
        pushSnapshot(
          snapshots,
          'lr-first',
          `检测到 LR：在 ${cursor.value} 处失衡`,
          `平衡因子为 +${bf}，但新节点位于左孩子的右侧，因此先左旋 ${left.value}，再右旋 ${cursor.value}。`,
          root,
          {
            states,
            activeNodeId: left.id,
            rotationLabel: 'LR · left rotation inside',
            stats,
          },
        );
        root = rotateLeft(root, left);
        states.set(left.id, 'visited');
        states.set(cursor.left!.id, 'rotating');
        pushSnapshot(
          snapshots,
          'lr-first',
          'LR 第一步完成',
          `${cursor.left!.value} 被抬到左孩子位置，折线方向已经变成 LL。`,
          root,
          {
            states: new Map(states),
            activeNodeId: cursor.left!.id,
            rotationLabel: 'LR · first rotation',
            stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
          },
        );
        root = rotateRight(root, cursor);
        states.delete(cursor.left?.id ?? '');
        states.set(cursor.parent?.id ?? cursor.id, 'rotating');
        pushSnapshot(
          snapshots,
          'lr-second',
          'LR 第二步完成',
          `新根已上升，左右子树高度恢复平衡。`,
          root,
          {
            states: new Map(states),
            activeNodeId: cursor.parent?.id ?? cursor.id,
            rotationLabel: 'LR',
            stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
          },
        );
        rotationOccurred = true;
        break;
      }

      if (bf < -1) {
        const right = cursor.right!;
        if (value > right.value) {
          states.set(cursor.id, 'rotating');
          pushSnapshot(
            snapshots,
            'rr',
            `检测到 RR：在 ${cursor.value} 处失衡`,
            `平衡因子为 ${bf}，新节点位于右孩子的右侧，需要一次左旋。`,
            root,
            {
              states,
              activeNodeId: cursor.id,
              rotationLabel: 'RR · left rotation',
              stats,
            },
          );
          root = rotateLeft(root, cursor);
          const after = new Map(states);
          after.delete(cursor.id);
          after.set(right.id, 'rotating');
          pushSnapshot(
            snapshots,
            'rr',
            'RR 旋转完成',
            `${right.value} 上升为子树根，${cursor.value} 成为它的左孩子；当前子树恢复平衡。`,
            root,
            {
              states: after,
              activeNodeId: right.id,
              rotationLabel: 'RR',
              stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
            },
          );
          rotationOccurred = true;
          break;
        }

        states.set(cursor.id, 'rotating');
        states.set(right.id, 'rotating');
        pushSnapshot(
          snapshots,
          'rl-first',
          `检测到 RL：在 ${cursor.value} 处失衡`,
          `平衡因子为 ${bf}，但新节点位于右孩子的左侧，因此先右旋 ${right.value}，再左旋 ${cursor.value}。`,
          root,
          {
            states,
            activeNodeId: right.id,
            rotationLabel: 'RL · right rotation inside',
            stats,
          },
        );
        root = rotateRight(root, right);
        states.set(right.id, 'visited');
        states.set(cursor.right!.id, 'rotating');
        pushSnapshot(
          snapshots,
          'rl-first',
          'RL 第一步完成',
          `${cursor.right!.value} 被抬到右孩子位置，折线方向已经变成 RR。`,
          root,
          {
            states: new Map(states),
            activeNodeId: cursor.right!.id,
            rotationLabel: 'RL · first rotation',
            stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
          },
        );
        root = rotateLeft(root, cursor);
        states.delete(cursor.right?.id ?? '');
        states.set(cursor.parent?.id ?? cursor.id, 'rotating');
        pushSnapshot(
          snapshots,
          'rl-second',
          'RL 第二步完成',
          '新根已上升，左右子树高度恢复平衡。',
          root,
          {
            states: new Map(states),
            activeNodeId: cursor.parent?.id ?? cursor.id,
            rotationLabel: 'RL',
            stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
          },
        );
        rotationOccurred = true;
        break;
      }

      cursor = cursor.parent;
    }

    const finalStates = new Map<string, HighlightState>();
    finalStates.set(node.id, 'inserted');
    pushSnapshot(
      snapshots,
      rotationOccurred ? 'complete' : 'update-height',
      rotationOccurred ? 'AVL 性质已经恢复' : `插入 ${value} 完成`,
      rotationOccurred
        ? '一次单旋或双旋已完成，整棵树重新满足 AVL 条件。'
        : '沿路径更新高度后没有节点失衡；所有节点的平衡因子仍在 -1 到 1 之间。',
      root,
      {
        phase: 'complete',
        states: finalStates,
        activeNodeId: node.id,
        stats: { ...stats, visits: (stats.visits ?? 0) + 1 },
      },
    );
  }

  return Object.freeze({
    algorithm: getAlgorithmMeta('avl-insert'),
    input: { initialValues, value, operation, finalValues },
    snapshots: Object.freeze(snapshots),
  });
}
