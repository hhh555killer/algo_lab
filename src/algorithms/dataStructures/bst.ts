import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type AlgorithmId,
  type HighlightState,
  type SnapshotPhase,
  type StepSnapshot,
  type StepStatistics,
  type TreeVisualEdge,
  type TreeVisualNode,
  type TreeVisualState,
} from '../types';

export type BstOperation =
  | 'inspect'
  | 'insert'
  | 'search'
  | 'preorder'
  | 'inorder'
  | 'postorder';

interface BstNode {
  readonly id: string;
  readonly value: number;
  left: BstNode | null;
  right: BstNode | null;
}

interface VisualResult {
  readonly nodes: readonly TreeVisualNode[];
  readonly edges: readonly TreeVisualEdge[];
}

interface SnapshotOptions {
  readonly states?: ReadonlyMap<string, HighlightState>;
  readonly activeNodeId?: string | null;
  readonly traversalOrder?: readonly string[];
  readonly stats?: StepStatistics;
  readonly phase?: SnapshotPhase;
}

const OPERATION_TO_ID: Readonly<Record<BstOperation, AlgorithmId>> = {
  inspect: 'bst-search',
  insert: 'bst-insert',
  search: 'bst-search',
  preorder: 'bst-preorder',
  inorder: 'bst-inorder',
  postorder: 'bst-postorder',
};

const OPERATION_TO_MARKER: Readonly<Record<BstOperation, string>> = {
  inspect: 'search-descend',
  insert: 'insert-descend',
  search: 'search-descend',
  preorder: 'preorder-visit',
  inorder: 'inorder-visit',
  postorder: 'postorder-visit',
};

function createNode(id: string, value: number): BstNode {
  return { id, value, left: null, right: null };
}

function insertSilently(root: BstNode | null, node: BstNode): BstNode {
  if (!root) return node;
  if (node.value < root.value) {
    root.left = insertSilently(root.left, node);
  } else {
    root.right = insertSilently(root.right, node);
  }
  return root;
}

function computeVisual(
  root: BstNode | null,
  states: ReadonlyMap<string, HighlightState> = new Map(),
  activeNodeId?: string | null,
): VisualResult {
  const nodes: TreeVisualNode[] = [];
  const edges: TreeVisualEdge[] = [];

  const visit = (
    node: BstNode | null,
    parentId: string | null,
    side: 'left' | 'right' | null,
    depth: number,
  ): number => {
    if (!node) return -1;
    const leftHeight = visit(node.left, node.id, 'left', depth + 1);
    const rightHeight = visit(node.right, node.id, 'right', depth + 1);
    const height = Math.max(leftHeight, rightHeight) + 1;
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
        height,
      }),
    );

    if (parentId) {
      edges.push(
        Object.freeze({
          id: `${parentId}->${node.id}`,
          from: parentId,
          to: node.id,
          state: state === 'active' || state === 'compare' ? 'active' : 'default',
        }),
      );
    }
    return height;
  };

  visit(root, null, null, 0);
  return { nodes: Object.freeze(nodes), edges: Object.freeze(edges) };
}

function pushSnapshot(
  snapshots: StepSnapshot<TreeVisualState>[],
  algorithmId: AlgorithmId,
  marker: string,
  title: string,
  narration: string,
  root: BstNode | null,
  options: SnapshotOptions = {},
): void {
  const visualData = computeVisual(root, options.states, options.activeNodeId);
  const visual: TreeVisualState = Object.freeze({
    kind: 'tree',
    variant: 'bst',
    rootId: root?.id ?? null,
    nodes: visualData.nodes,
    edges: visualData.edges,
    activeNodeId: options.activeNodeId,
    traversalOrder: options.traversalOrder
      ? Object.freeze([...options.traversalOrder])
      : undefined,
  });

  snapshots.push(
    Object.freeze({
      index: snapshots.length,
      phase: options.phase ?? 'running',
      title,
      narration,
      codeLine: Object.freeze(getCodeLine(algorithmId, marker)),
      stats: Object.freeze(options.stats ?? EMPTY_STATISTICS),
      visual: Object.freeze(visual),
    }),
  );
}

export function runBstOperation(
  initialValues: readonly number[],
  operation: BstOperation,
  operand?: number,
  inspectAlgorithmId?: AlgorithmId,
): AlgorithmRun<TreeVisualState> {
  const algorithmId =
    operation === 'inspect' && inspectAlgorithmId
      ? inspectAlgorithmId
      : OPERATION_TO_ID[operation];
  const snapshots: StepSnapshot<TreeVisualState>[] = [];
  let nextId = 0;
  let root: BstNode | null = null;
  const finalValues = [...initialValues];

  for (const value of initialValues) {
    root = insertSilently(root, createNode(`bst-${nextId++}`, value));
  }

  let stats: StepStatistics = EMPTY_STATISTICS;

  pushSnapshot(
    snapshots,
    algorithmId,
    OPERATION_TO_MARKER[operation],
    '二叉搜索树',
    root
      ? '满足 BST 不变量：左子树所有键更小，右子树所有键更大。'
      : '当前是空树；插入第一个键会直接成为根节点。',
    root,
    { phase: 'initial', stats },
  );

  if (operation === 'insert') {
    const value = operand ?? 0;
    const node = createNode(`bst-${nextId++}`, value);

    if (!root) {
      root = node;
      finalValues.push(value);
      stats = { ...stats, visits: 1, writes: 1 };
      pushSnapshot(
        snapshots,
        algorithmId,
        'insert-attach',
        `插入 ${value}`,
        '空树没有可比较节点，新键直接成为根节点。',
        root,
        {
          phase: 'complete',
          states: new Map([[node.id, 'inserted']]),
          activeNodeId: node.id,
          stats,
        },
      );
    } else {
      let current: BstNode = root;
      let inserted = false;
      const visited = new Map<string, HighlightState>();

      while (true) {
        visited.set(current.id, 'visited');
        stats = { ...stats, comparisons: stats.comparisons + 1, visits: (stats.visits ?? 0) + 1 };
        const goLeft = value < current.value;
        pushSnapshot(
          snapshots,
          algorithmId,
          'insert-descend',
          `比较 ${value} 与节点 ${current.value}`,
          goLeft
            ? `${value} 更小，向左子树寻找空位置。`
            : `${value} 不小于 ${current.value}，向右子树寻找空位置。`,
          root,
          { states: visited, activeNodeId: current.id, stats },
        );

        if (goLeft) {
          if (!current.left) {
            current.left = node;
            inserted = true;
            break;
          }
          current = current.left;
        } else {
          if (!current.right) {
            current.right = node;
            inserted = true;
            break;
          }
          current = current.right;
        }
      }

      if (inserted) finalValues.push(value);
      stats = { ...stats, writes: stats.writes + 1 };
      const completedStates = new Map(visited);
      completedStates.set(node.id, 'inserted');
      pushSnapshot(
        snapshots,
        algorithmId,
        'insert-attach',
        `插入 ${value} 完成`,
        `新键作为叶节点接入；BST 的搜索与插入时间都取决于树高。`,
        root,
        {
          phase: 'complete',
          states: completedStates,
          activeNodeId: node.id,
          stats,
        },
      );
    }
  }

  if (operation === 'search') {
    const target = operand ?? 0;
    let current: BstNode | null = root;
    const visited = new Map<string, HighlightState>();
    let found = false;

    while (current) {
      visited.set(current.id, 'visited');
      stats = { ...stats, comparisons: stats.comparisons + 1, visits: (stats.visits ?? 0) + 1 };
      const equal = current.value === target;
      const goLeft = target < current.value;
      pushSnapshot(
        snapshots,
        algorithmId,
        equal ? 'search-found' : 'search-descend',
        `比较目标 ${target} 与节点 ${current.value}`,
        equal
          ? `命中：${target} 就在当前节点。`
          : goLeft
            ? `${target} 更小，排除右子树，只向左走。`
            : `${target} 更大，排除左子树，只向右走。`,
        root,
        { states: visited, activeNodeId: current.id, stats },
      );
      if (equal) {
        found = true;
        break;
      }
      current = goLeft ? current.left : current.right;
    }

    if (!found) {
      pushSnapshot(
        snapshots,
        algorithmId,
        'search-miss',
        `未找到 ${target}`,
        '指针走到 null，搜索失败；所有被排除的子树都不可能包含目标。',
        root,
        { phase: 'complete', states: visited, activeNodeId: null, stats },
      );
    } else {
      const finalStates = new Map(visited);
      finalStates.set(current!.id, 'found');
      pushSnapshot(
        snapshots,
        algorithmId,
        'search-found',
        `找到 ${target}`,
        '一旦相等即停止；平均 O(log n)，退化树最坏 O(n)。',
        root,
        { phase: 'complete', states: finalStates, activeNodeId: current!.id, stats },
      );
    }
  }

  if (operation === 'preorder' || operation === 'inorder' || operation === 'postorder') {
    const order: string[] = [];
    const visited = new Map<string, HighlightState>();
    const marker = `${operation}-visit` as const;

    const walk = (node: BstNode | null): void => {
      if (!node) return;
      if (operation === 'preorder') {
        visited.set(node.id, 'found');
        order.push(String(node.value));
        stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
        pushSnapshot(
          snapshots,
          algorithmId,
          marker,
          `访问 ${node.value}`,
          '前序：先访问根节点，再递归左子树和右子树。',
          root,
          {
            states: new Map(visited),
            activeNodeId: node.id,
            traversalOrder: order,
            stats,
          },
        );
        visited.set(node.id, 'visited');
      }

      walk(node.left);

      if (operation === 'inorder') {
        visited.set(node.id, 'found');
        order.push(String(node.value));
        stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
        pushSnapshot(
          snapshots,
          algorithmId,
          marker,
          `访问 ${node.value}`,
          '中序：左子树完成后访问根节点；对 BST 会按升序输出。',
          root,
          {
            states: new Map(visited),
            activeNodeId: node.id,
            traversalOrder: order,
            stats,
          },
        );
        visited.set(node.id, 'visited');
      }

      walk(node.right);

      if (operation === 'postorder') {
        visited.set(node.id, 'found');
        order.push(String(node.value));
        stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
        pushSnapshot(
          snapshots,
          algorithmId,
          marker,
          `访问 ${node.value}`,
          '后序：左右子树都完成后，最后访问根节点。',
          root,
          {
            states: new Map(visited),
            activeNodeId: node.id,
            traversalOrder: order,
            stats,
          },
        );
        visited.set(node.id, 'visited');
      }
    };

    walk(root);
    const completeStates = new Map(visited);
    for (const id of completeStates.keys()) completeStates.set(id, 'sorted');
    pushSnapshot(
      snapshots,
      algorithmId,
      marker,
      '遍历完成',
      `访问序列：${order.join(' → ')}。`,
      root,
      {
        phase: 'complete',
        states: completeStates,
        traversalOrder: order,
        stats,
      },
    );
  }

  return Object.freeze({
    algorithm: getAlgorithmMeta(algorithmId),
    input: { initialValues, operation, operand, finalValues },
    snapshots: Object.freeze(snapshots),
  });
}
