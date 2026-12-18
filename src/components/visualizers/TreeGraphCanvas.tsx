import {
  ArrowRight,
  GitBranch,
  ListTree,
  MoveRight,
  Network,
  RotateCw,
} from 'lucide-react';
import type {
  GraphVisualState,
  StepSnapshot,
  TreeVisualNode,
  TreeVisualState,
} from '../../algorithms/types';
import { STATE_TONES } from './stateStyles';

interface TreeGraphCanvasProps {
  readonly snapshot: StepSnapshot<TreeVisualState | GraphVisualState>;
}

interface PositionedNode {
  readonly node: TreeVisualNode;
  readonly x: number;
  readonly y: number;
}

function layoutTree(visual: TreeVisualState) {
  const children = new Map<string, { left?: TreeVisualNode; right?: TreeVisualNode }>();
  for (const node of visual.nodes) {
    if (!node.parentId || !node.side) continue;
    const record = children.get(node.parentId) ?? {};
    record[node.side] = node;
    children.set(node.parentId, record);
  }

  const positions = new Map<string, PositionedNode>();
  const nodeById = new Map(visual.nodes.map((node) => [node.id, node]));
  let nextX = 0;
  const gapX = 94;
  const gapY = 94;

  const visit = (id: string | undefined): void => {
    if (!id) return;
    const node = nodeById.get(id);
    if (!node) return;
    const pair = children.get(id);
    visit(pair?.left?.id);
    positions.set(id, { node, x: 72 + nextX * gapX, y: 64 + node.depth * gapY });
    nextX++;
    visit(pair?.right?.id);
  };

  visit(visual.rootId ?? undefined);
  const maxDepth = visual.nodes.reduce((max, node) => Math.max(max, node.depth), 0);
  const width = Math.max(680, nextX * gapX + 144);
  const height = Math.max(430, (maxDepth + 1) * gapY + 170);
  return { positions, width, height };
}

export function TreeGraphCanvas({ snapshot }: TreeGraphCanvasProps) {
  return snapshot.visual.kind === 'tree' ? (
    <TreeStage snapshot={snapshot as StepSnapshot<TreeVisualState>} />
  ) : (
    <GraphStage snapshot={snapshot as StepSnapshot<GraphVisualState>} />
  );
}

function TreeStage({ snapshot }: { readonly snapshot: StepSnapshot<TreeVisualState> }) {
  const visual = snapshot.visual;
  const { positions, width, height } = layoutTree(visual);
  const isAvl = visual.variant === 'avl';

  return (
    <section className="surface-card min-h-[580px] overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            <GitBranch size={13} />
            {isAvl ? 'Self-balancing BST' : 'Binary search tree'} · Step {snapshot.index + 1}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-3xl">
            {snapshot.title}
          </h2>
        </div>
        {visual.rotationLabel && (
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-400/25 dark:bg-rose-400/10 dark:text-rose-200">
            <RotateCw size={13} className="animate-soft-pulse motion-reduce:animate-none" />
            {visual.rotationLabel}
          </span>
        )}
      </div>

      <div className="relative mt-7 min-h-[430px] overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 dark:border-slate-700/70 dark:bg-slate-900/45">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid-light bg-dot-grid opacity-55 dark:bg-dot-grid-dark" />
        {visual.rootId === null ? (
          <div className="relative flex min-h-[430px] flex-col items-center justify-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-indigo-500 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <ListTree size={25} />
            </span>
            <p className="text-sm text-ink-soft dark:text-ink-muted">空树：插入一个键创建根节点。</p>
          </div>
        ) : (
          <div className="relative h-[460px] w-full overflow-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="xMidYMin meet"
              className="h-full min-h-[430px] w-full"
              role="img"
              aria-label="二叉搜索树可视化"
            >
              <defs>
                <filter id="node-shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#1e293b" floodOpacity="0.16" />
                </filter>
              </defs>
              {visual.edges.map((edge) => {
                const from = positions.get(edge.from);
                const to = positions.get(edge.to);
                if (!from || !to) return null;
                const tone = STATE_TONES[edge.state];
                return (
                  <line
                    key={edge.id}
                    x1={from.x}
                    y1={from.y + 22}
                    x2={to.x}
                    y2={to.y - 22}
                    stroke={edge.state === 'default' ? '#94a3b8' : tone.color}
                    strokeWidth={edge.state === 'default' ? 1.6 : 2.8}
                    strokeOpacity={edge.state === 'default' ? 0.48 : 0.9}
                    className="transition-all duration-300 ease-out motion-reduce:transition-none"
                  />
                );
              })}
              {[...positions.values()].map(({ node, x, y }, index) => {
                const tone = STATE_TONES[node.state];
                const strong = node.state === 'default';
                return (
                  <g
                    key={node.id}
                    transform={`translate(${x} ${y})`}
                    className="transition-transform duration-300 ease-out motion-reduce:transition-none"
                    filter="url(#node-shadow)"
                    style={{ animationDelay: `${Math.min(index * 25, 180)}ms` }}
                  >
                    <circle
                      r="23"
                      fill={strong ? tone.color : tone.soft}
                      stroke={tone.color}
                      strokeWidth={strong ? 1.5 : 2.2}
                    />
                    <text
                      y="5"
                      textAnchor="middle"
                      fill={strong ? '#ffffff' : tone.color}
                      fontFamily="'JetBrains Mono Variable', monospace"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {node.label}
                    </text>
                    {isAvl && node.balanceFactor !== undefined && (
                      <g transform="translate(17 24)">
                        <rect
                          x="-12"
                          y="-8"
                          width="24"
                          height="16"
                          rx="8"
                          fill={node.balanceFactor === 0 ? '#64748b' : '#f59e0b'}
                          fillOpacity="0.92"
                        />
                        <text
                          y="3.5"
                          textAnchor="middle"
                          fill="#fff"
                          fontFamily="'JetBrains Mono Variable', monospace"
                          fontSize="8"
                          fontWeight="700"
                        >
                          {node.balanceFactor > 0 ? `+${node.balanceFactor}` : node.balanceFactor}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {visual.traversalOrder && visual.traversalOrder.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-900/55">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft dark:text-ink-muted">
            Visit order
          </span>
          {visual.traversalOrder.map((value, index) => (
            <div key={`${value}-${index}`} className="flex items-center gap-2">
              <span className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-2 font-mono text-xs font-bold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
                {value}
              </span>
              {index < visual.traversalOrder!.length - 1 && (
                <ArrowRight size={12} className="text-slate-300 dark:text-slate-600" />
              )}
            </div>
          ))}
        </div>
      )}

      <Narration text={snapshot.narration} />
    </section>
  );
}

function GraphStage({ snapshot }: { readonly snapshot: StepSnapshot<GraphVisualState> }) {
  const visual = snapshot.visual;
  const position = new Map(
    visual.nodes.map((node) => [node.id, { x: node.x * 1000, y: node.y * 620 }]),
  );
  const nodeById = new Map(visual.nodes.map((node) => [node.id, node]));
  const modeLabel = visual.mode === 'directed' ? 'Directed graph' : 'Undirected graph';

  return (
    <section className="surface-card min-h-[580px] overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            <Network size={13} />
            {modeLabel} · Step {snapshot.index + 1}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-3xl">
            {snapshot.title}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-mono text-[11px] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200">
            start = {visual.startVertexId ?? '—'}
          </span>
          <span className="rounded-full border border-slate-200 bg-white/75 px-3 py-1.5 font-mono text-[11px] text-ink-soft dark:border-slate-700 dark:bg-slate-900/60 dark:text-ink-muted">
            visited = {visual.visitedOrder.length}/{visual.nodes.length}
          </span>
        </div>
      </div>

      <div className="relative mt-7 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 dark:border-slate-700/70 dark:bg-slate-900/45">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid-light bg-dot-grid opacity-55 dark:bg-dot-grid-dark" />
        <svg
          viewBox="0 0 1000 620"
          className="relative h-auto min-h-[350px] w-full"
          role="img"
          aria-label="图遍历可视化"
        >
          <defs>
            {Object.entries(STATE_TONES).map(([state, tone]) => (
              <marker
                key={state}
                id={`arrow-${state}`}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={tone.color} />
              </marker>
            ))}
            <filter id="graph-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1e293b" floodOpacity="0.18" />
            </filter>
          </defs>

          {visual.edges.map((edge) => {
            const from = position.get(edge.from);
            const to = position.get(edge.to);
            if (!from || !to) return null;
            const tone = STATE_TONES[edge.state];
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const length = Math.hypot(dx, dy) || 1;
            const trim = edge.directed ? 34 : 29;
            const x1 = from.x + (dx / length) * trim;
            const y1 = from.y + (dy / length) * trim;
            const x2 = to.x - (dx / length) * trim;
            const y2 = to.y - (dy / length) * trim;
            return (
              <line
                key={edge.id}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={edge.state === 'default' ? '#94a3b8' : tone.color}
                strokeWidth={edge.state === 'default' ? 2.4 : 5}
                strokeOpacity={edge.state === 'default' ? 0.42 : 0.9}
                strokeLinecap="round"
                markerEnd={edge.directed ? `url(#arrow-${edge.state})` : undefined}
                className="transition-all duration-300 ease-out motion-reduce:transition-none"
              />
            );
          })}

          {visual.nodes.map((node) => {
            const point = position.get(node.id)!;
            const tone = STATE_TONES[node.state];
            const strong = node.state === 'default';
            return (
              <g key={node.id} transform={`translate(${point.x} ${point.y})`} filter="url(#graph-glow)">
                {node.id === visual.startVertexId && (
                  <circle r="39" fill="none" stroke={tone.color} strokeOpacity="0.28" strokeWidth="2" strokeDasharray="4 6" />
                )}
                <circle
                  r="30"
                  fill={strong ? tone.color : tone.soft}
                  stroke={tone.color}
                  strokeWidth={strong ? 1.8 : 3}
                  className="transition-all duration-300 ease-out motion-reduce:transition-none"
                />
                <text
                  y="6"
                  textAnchor="middle"
                  fill={strong ? '#ffffff' : tone.color}
                  fontFamily="'Space Grotesk Variable', sans-serif"
                  fontSize="19"
                  fontWeight="700"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-900/55">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-300">
              <MoveRight size={13} />
              {visual.frontier.label}
            </span>
            <span className="font-mono text-[10px] text-ink-soft dark:text-ink-muted">
              {visual.frontier.vertexIds.length} pending
            </span>
          </div>
          <div className="flex min-h-9 flex-wrap items-center gap-2">
            {visual.frontier.vertexIds.length === 0 ? (
              <span className="font-mono text-xs text-ink-soft dark:text-ink-muted">empty</span>
            ) : (
              visual.frontier.vertexIds.map((id, index) => (
                <div key={`${id}-${index}`} className="flex items-center gap-2">
                  <span
                    className="flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-mono text-xs font-bold"
                    style={{
                      color: STATE_TONES.frontier.color,
                      backgroundColor: STATE_TONES.frontier.soft,
                      borderColor: STATE_TONES.frontier.border,
                    }}
                  >
                    {nodeById.get(id)?.label ?? id}
                  </span>
                  {index < visual.frontier.vertexIds.length - 1 && (
                    <ArrowRight size={12} className="text-cyan-300 dark:text-cyan-600" />
                  )}
                </div>
              ))
            )}
          </div>
          {visual.auxiliaryNote && (
            <p className="mt-3 text-xs text-ink-soft dark:text-ink-muted">{visual.auxiliaryNote}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-900/55">
          <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
            Visited order
          </div>
          <div className="flex min-h-9 flex-wrap items-center gap-2">
            {visual.visitedOrder.length === 0 ? (
              <span className="font-mono text-xs text-ink-soft dark:text-ink-muted">none yet</span>
            ) : (
              visual.visitedOrder.map((id, index) => (
                <div key={`${id}-${index}`} className="flex items-center gap-2">
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-2 font-mono text-xs font-bold text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200">
                    {nodeById.get(id)?.label ?? id}
                  </span>
                  {index < visual.visitedOrder.length - 1 && (
                    <ArrowRight size={12} className="text-indigo-300 dark:text-indigo-600" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Narration text={snapshot.narration} />
    </section>
  );
}

function Narration({ text }: { readonly text: string }) {
  return (
    <div
      className="mt-5 rounded-2xl border p-4 dark:border-slate-700/70"
      style={{
        backgroundColor: 'rgba(245, 158, 11, 0.075)',
        borderColor: 'rgba(245, 158, 11, 0.22)',
      }}
    >
      <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
        <span className="mr-2 font-semibold text-amber-700 dark:text-amber-300">当前解说</span>
        {text}
      </p>
    </div>
  );
}
