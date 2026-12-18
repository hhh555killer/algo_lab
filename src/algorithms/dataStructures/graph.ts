import { getAlgorithmMeta } from '../catalog';
import { getCodeLine } from '../codeCatalog';
import {
  EMPTY_STATISTICS,
  type AlgorithmRun,
  type GraphFrontierState,
  type GraphMode,
  type GraphVisualEdge,
  type GraphVisualNode,
  type GraphVisualState,
  type HighlightState,
  type SnapshotPhase,
  type StepSnapshot,
  type StepStatistics,
} from '../types';

export type GraphTraversalId = 'graph-bfs' | 'graph-dfs';

interface BaseNode {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

interface BaseEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
}

interface SnapshotOptions {
  readonly states?: ReadonlyMap<string, HighlightState>;
  readonly edgeStates?: ReadonlyMap<string, HighlightState>;
  readonly currentVertexId?: string | null;
  readonly currentEdgeId?: string | null;
  readonly visitedOrder?: readonly string[];
  readonly frontier?: GraphFrontierState;
  readonly auxiliaryNote?: string;
  readonly stats?: StepStatistics;
  readonly phase?: SnapshotPhase;
}

const BASE_NODES: readonly BaseNode[] = Object.freeze([
  { id: 'A', label: 'A', x: 0.1, y: 0.52 },
  { id: 'B', label: 'B', x: 0.29, y: 0.18 },
  { id: 'C', label: 'C', x: 0.29, y: 0.84 },
  { id: 'D', label: 'D', x: 0.5, y: 0.52 },
  { id: 'E', label: 'E', x: 0.72, y: 0.18 },
  { id: 'F', label: 'F', x: 0.72, y: 0.84 },
  { id: 'G', label: 'G', x: 0.91, y: 0.52 },
]);

const UNDIRECTED_EDGES: readonly BaseEdge[] = Object.freeze([
  { id: 'AB', from: 'A', to: 'B' },
  { id: 'AC', from: 'A', to: 'C' },
  { id: 'BD', from: 'B', to: 'D' },
  { id: 'CD', from: 'C', to: 'D' },
  { id: 'DE', from: 'D', to: 'E' },
  { id: 'DF', from: 'D', to: 'F' },
  { id: 'EG', from: 'E', to: 'G' },
  { id: 'FG', from: 'F', to: 'G' },
  { id: 'DG', from: 'D', to: 'G' },
]);

const DIRECTED_EDGES: readonly BaseEdge[] = Object.freeze([
  { id: 'A-B', from: 'A', to: 'B' },
  { id: 'A-C', from: 'A', to: 'C' },
  { id: 'B-D', from: 'B', to: 'D' },
  { id: 'C-D', from: 'C', to: 'D' },
  { id: 'D-E', from: 'D', to: 'E' },
  { id: 'D-F', from: 'D', to: 'F' },
  { id: 'E-G', from: 'E', to: 'G' },
  { id: 'F-G', from: 'F', to: 'G' },
  { id: 'G-A', from: 'G', to: 'A' },
]);

function getEdges(mode: GraphMode): readonly BaseEdge[] {
  return mode === 'undirected' ? UNDIRECTED_EDGES : DIRECTED_EDGES;
}

function getAdjacency(mode: GraphMode): Readonly<Record<string, readonly string[]>> {
  const adjacency: Record<string, string[]> = Object.fromEntries(
    BASE_NODES.map((node) => [node.id, []]),
  );
  for (const edge of getEdges(mode)) {
    adjacency[edge.from].push(edge.to);
    if (mode === 'undirected') adjacency[edge.to].push(edge.from);
  }
  for (const id of Object.keys(adjacency)) {
    adjacency[id].sort((left, right) => left.localeCompare(right));
  }
  return adjacency;
}

function edgeBetween(
  mode: GraphMode,
  from: string,
  to: string,
): BaseEdge | undefined {
  return getEdges(mode).find(
    (edge) =>
      (edge.from === from && edge.to === to) ||
      (mode === 'undirected' && edge.from === to && edge.to === from),
  );
}

function makeFrontier(
  kind: GraphFrontierState['kind'],
  label: string,
  vertexIds: readonly string[],
): GraphFrontierState {
  return Object.freeze({
    kind,
    label,
    vertexIds: Object.freeze([...vertexIds]),
  });
}

function pushSnapshot(
  snapshots: StepSnapshot<GraphVisualState>[],
  algorithmId: GraphTraversalId,
  marker: string,
  title: string,
  narration: string,
  mode: GraphMode,
  startId: string | null,
  options: SnapshotOptions = {},
): void {
  const nodes: readonly GraphVisualNode[] = Object.freeze(
    BASE_NODES.map((node) =>
      Object.freeze({
        ...node,
        state:
          node.id === options.currentVertexId
            ? ('active' as const)
            : options.states?.get(node.id) ?? 'default',
      }),
    ),
  );

  const edges: readonly GraphVisualEdge[] = Object.freeze(
    getEdges(mode).map((edge) =>
      Object.freeze({
        ...edge,
        directed: mode === 'directed',
        state:
          edge.id === options.currentEdgeId
            ? ('active' as const)
            : options.edgeStates?.get(edge.id) ?? 'default',
      }),
    ),
  );

  const visual: GraphVisualState = Object.freeze({
    kind: 'graph',
    mode,
    nodes,
    edges,
    startVertexId: startId,
    currentVertexId: options.currentVertexId ?? null,
    currentEdgeId: options.currentEdgeId ?? null,
    visitedOrder: Object.freeze([...(options.visitedOrder ?? [])]),
    frontier:
      options.frontier ?? makeFrontier('queue', 'Frontier', []),
    auxiliaryNote: options.auxiliaryNote,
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

export function runGraphTraversal(
  algorithmId: GraphTraversalId,
  mode: GraphMode,
  startId: string = 'A',
): AlgorithmRun<GraphVisualState> {
  const snapshots: StepSnapshot<GraphVisualState>[] = [];
  const adjacency = getAdjacency(mode);
  const validStart = adjacency[startId] ? startId : 'A';
  let stats: StepStatistics = EMPTY_STATISTICS;
  const states = new Map<string, HighlightState>();
  const edgeStates = new Map<string, HighlightState>();

  pushSnapshot(
    snapshots,
    algorithmId,
    algorithmId === 'graph-bfs' ? 'bfs-init' : 'dfs-visit',
    `${mode === 'undirected' ? '无向图' : '有向图'} · ${algorithmId === 'graph-bfs' ? 'BFS' : 'DFS'}`,
    `从 ${validStart} 开始，邻接点按字母顺序探索。当前图有 ${BASE_NODES.length} 个顶点、${getEdges(mode).length} 条边。`,
    mode,
    validStart,
    {
      phase: 'initial',
      frontier: makeFrontier(
        algorithmId === 'graph-bfs' ? 'queue' : 'recursion',
        algorithmId === 'graph-bfs' ? 'Queue 队列' : 'Recursion stack 递归栈',
        [],
      ),
      auxiliaryNote: '等待开始',
      stats,
    },
  );

  if (algorithmId === 'graph-bfs') {
    const queue: string[] = [validStart];
    const discovered = new Set<string>([validStart]);
    const order: string[] = [];
    states.set(validStart, 'frontier');

    stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
    pushSnapshot(
      snapshots,
      algorithmId,
      'bfs-init',
      `把起点 ${validStart} 放入队列`,
      `${validStart} 被标记为已发现，但还没有真正展开邻居。`,
      mode,
      validStart,
      {
        states: new Map(states),
        frontier: makeFrontier('queue', 'Queue 队列', queue),
        auxiliaryNote: `discovered = {${[...discovered].join(', ')}}`,
        stats,
      },
    );

    while (queue.length > 0) {
      const u = queue.shift()!;
      stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
      pushSnapshot(
        snapshots,
        algorithmId,
        'bfs-dequeue',
        `出队 ${u}`,
        `${u} 在最早进入队列，因此先处理它；这就是按层探索。`,
        mode,
        validStart,
        {
          states: new Map(states),
          currentVertexId: u,
          visitedOrder: order,
          frontier: makeFrontier('queue', 'Queue 队列', queue),
          auxiliaryNote: `当前展开 ${u}`,
          stats,
        },
      );

      order.push(u);
      states.set(u, 'visited');
      pushSnapshot(
        snapshots,
        algorithmId,
        'bfs-visit',
        `访问 ${u}`,
        `访问顺序更新为 ${order.join(' → ')}。`,
        mode,
        validStart,
        {
          states: new Map(states),
          currentVertexId: u,
          visitedOrder: order,
          frontier: makeFrontier('queue', 'Queue 队列', queue),
          auxiliaryNote: `已访问 ${order.length} / ${BASE_NODES.length}`,
          stats,
        },
      );

      for (const v of adjacency[u]) {
        if (discovered.has(v)) continue;
        discovered.add(v);
        states.set(v, 'frontier');
        queue.push(v);
        const edge = edgeBetween(mode, u, v);
        if (edge) edgeStates.set(edge.id, 'path');
        stats = { ...stats, comparisons: stats.comparisons + 1 };
        pushSnapshot(
          snapshots,
          algorithmId,
          'bfs-enqueue',
          `发现 ${v}，从 ${u} 放入队尾`,
          `${v} 第一次被发现，立即标记并 Enqueue，避免之后被重复加入。`,
          mode,
          validStart,
          {
            states: new Map(states),
            edgeStates: new Map(edgeStates),
            currentVertexId: u,
            currentEdgeId: edge?.id ?? null,
            visitedOrder: order,
            frontier: makeFrontier('queue', 'Queue 队列', queue),
            auxiliaryNote: `Tree edge: ${u} → ${v}`,
            stats,
          },
        );
      }
    }

    const completeStates = new Map(states);
    for (const id of completeStates.keys()) completeStates.set(id, 'sorted');
    pushSnapshot(
      snapshots,
      algorithmId,
      'bfs-complete',
      'BFS 完成',
      `访问序列：${order.join(' → ')}。在无权图中，第一次发现每个顶点时的层数就是最短边数。`,
      mode,
      validStart,
      {
        phase: 'complete',
        states: completeStates,
        edgeStates: new Map(edgeStates),
        visitedOrder: order,
        frontier: makeFrontier('queue', 'Queue 队列', []),
        auxiliaryNote: `共访问 ${order.length} 个顶点`,
        stats,
      },
    );
  } else {
    interface Frame {
      readonly node: string;
      index: number;
    }

    const stack: Frame[] = [];
    const seen = new Set<string>();
    const order: string[] = [];

    const enter = (u: string, via: string | null): void => {
      seen.add(u);
      stack.push({ node: u, index: 0 });
      order.push(u);
      states.set(u, 'visited');
      stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
      const edge = via ? edgeBetween(mode, via, u) : undefined;
      if (edge) edgeStates.set(edge.id, 'path');

      pushSnapshot(
        snapshots,
        algorithmId,
        via ? 'dfs-descend' : 'dfs-visit',
        via ? `从 ${via} 递归进入 ${u}` : `访问起点 ${u}`,
        `${u} 被标记为 visited 并进入递归栈；先尽可能沿第一条未访问分支向下。`,
        mode,
        validStart,
        {
          states: new Map(states),
          edgeStates: new Map(edgeStates),
          currentVertexId: u,
          currentEdgeId: edge?.id ?? null,
          visitedOrder: order,
          frontier: makeFrontier(
            'recursion',
            'Recursion stack 递归栈',
            stack.map((frame) => frame.node),
          ),
          auxiliaryNote: via ? `调用 dfs(${u})` : `调用 dfs(${u})`,
          stats,
        },
      );
    };

    enter(validStart, null);

    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const neighbors = adjacency[frame.node];

      if (frame.index >= neighbors.length) {
        stack.pop();
        stats = { ...stats, visits: (stats.visits ?? 0) + 1 };
        const nextCurrent = stack[stack.length - 1]?.node ?? null;
        pushSnapshot(
          snapshots,
          algorithmId,
          'dfs-backtrack',
          `${frame.node} 的所有邻居已处理，返回`,
          nextCurrent
            ? `从 dfs(${frame.node}) 返回上一层 dfs(${nextCurrent})，继续检查剩余邻接点。`
            : '递归栈已经清空，DFS 完成。',
          mode,
          validStart,
          {
            states: new Map(states),
            edgeStates: new Map(edgeStates),
            currentVertexId: nextCurrent,
            visitedOrder: order,
            frontier: makeFrontier(
              'recursion',
              'Recursion stack 递归栈',
              stack.map((item) => item.node),
            ),
            auxiliaryNote: `完成 ${frame.node} 的全部探索`,
            stats,
          },
        );
        continue;
      }

      const v = neighbors[frame.index++];
      if (seen.has(v)) continue;
      enter(v, frame.node);
    }

    const completeStates = new Map(states);
    for (const id of completeStates.keys()) completeStates.set(id, 'sorted');
    pushSnapshot(
      snapshots,
      algorithmId,
      'dfs-backtrack',
      'DFS 完成',
      `发现顺序：${order.join(' → ')}。递归深度取决于最长探索路径的顶点数。`,
      mode,
      validStart,
      {
        phase: 'complete',
        states: completeStates,
        edgeStates: new Map(edgeStates),
        visitedOrder: order,
        frontier: makeFrontier('recursion', 'Recursion stack 递归栈', []),
        auxiliaryNote: `共访问 ${order.length} 个顶点`,
        stats,
      },
    );
  }

  return Object.freeze({
    algorithm: getAlgorithmMeta(algorithmId),
    input: { mode, startId: validStart },
    snapshots: Object.freeze(snapshots),
  });
}
