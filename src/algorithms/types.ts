/**
 * The immutable contract between pure algorithm engines and every visualizer.
 *
 * An engine must compute its full StepSnapshot[] before playback starts. UI
 * components only read snapshots; they never mutate the underlying data.
 */

export type AlgorithmCategory = 'sorting' | 'data-structures';

export type SortingAlgorithmId =
  | 'bubble-sort'
  | 'selection-sort'
  | 'insertion-sort'
  | 'quick-sort'
  | 'merge-sort'
  | 'heap-sort';

export type DataStructureAlgorithmId =
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'bst-search'
  | 'bst-insert'
  | 'bst-preorder'
  | 'bst-inorder'
  | 'bst-postorder'
  | 'avl-insert'
  | 'graph-bfs'
  | 'graph-dfs';

export type AlgorithmId = SortingAlgorithmId | DataStructureAlgorithmId;

export type VisualizationKind = 'bars' | 'linear' | 'tree' | 'graph';

export type CodeLanguage = 'javascript' | 'python' | 'cpp';

export type HighlightState =
  | 'default'
  | 'active'
  | 'compare'
  | 'pivot'
  | 'swap'
  | 'write'
  | 'sorted'
  | 'candidate'
  | 'visited'
  | 'frontier'
  | 'path'
  | 'found'
  | 'inserted'
  | 'removing'
  | 'rotating'
  | 'discarded'
  | 'muted';

export type Stability = 'stable' | 'unstable' | 'not-applicable';

export interface CodeLineReference {
  readonly javascript: number | null;
  readonly python: number | null;
  readonly cpp: number | null;
}

export interface StepStatistics {
  /** Key comparisons performed so far. */
  readonly comparisons: number;
  /** Pairwise element swaps performed so far. */
  readonly swaps: number;
  /** Assignments or moves into a visual structure performed so far. */
  readonly writes: number;
  /** Optional counter for visits, rotations, relaxations, or other events. */
  readonly visits?: number;
}

export interface ComplexityProfile {
  readonly bestTime: string;
  readonly averageTime: string;
  readonly worstTime: string;
  readonly bestSpace: string;
  readonly worstSpace: string;
  readonly stability: Stability;
  readonly inPlace: boolean;
  readonly online?: boolean;
  readonly adaptive?: boolean;
  readonly notes?: readonly string[];
}

export interface AlgorithmDefinition {
  readonly id: AlgorithmId;
  readonly category: AlgorithmCategory;
  readonly name: string;
  readonly englishName: string;
  readonly summary: string;
  readonly visualizationKind: VisualizationKind;
  readonly complexity: ComplexityProfile;
  readonly tags: readonly string[];
}

export interface SortBar {
  /** Stable identity lets the browser animate positional movement. */
  readonly id: string;
  readonly value: number;
  readonly state: HighlightState;
}

export interface SortRange {
  readonly start: number;
  readonly end: number;
  readonly state: HighlightState;
}

export interface BarsVisualState {
  readonly kind: 'bars';
  readonly bars: readonly SortBar[];
  readonly pivotId?: string;
  readonly leftPointer?: number;
  readonly rightPointer?: number;
  readonly activeRange?: SortRange;
  readonly mergeRanges?: readonly SortRange[];
  readonly heapSize?: number;
  readonly bufferValues?: readonly number[];
}

export type LinearStructureKind = 'linked-list' | 'stack' | 'queue';

export type LinearOrientation = 'left-to-right' | 'bottom-to-top';

export interface LinearNode {
  readonly id: string;
  readonly value: number;
  readonly state: HighlightState;
}

export interface LinearPointerSet {
  readonly headId?: string | null;
  readonly tailId?: string | null;
  readonly topId?: string | null;
  readonly frontId?: string | null;
  readonly rearId?: string | null;
  readonly currentId?: string | null;
}

export interface LinearAuxiliaryState {
  readonly label: string;
  readonly itemIds: readonly string[];
  readonly note?: string;
}

export interface LinearVisualState {
  readonly kind: 'linear';
  readonly structureKind: LinearStructureKind;
  /**
   * For linked lists and queues, `nodes` is ordered front/left to rear/right.
   * For stacks, it is ordered bottom to top.
   */
  readonly nodes: readonly LinearNode[];
  readonly orientation: LinearOrientation;
  readonly pointers: LinearPointerSet;
  readonly operationLabel?: string;
  readonly auxiliary?: LinearAuxiliaryState;
}

export type TreeVariant = 'bst' | 'avl';

export interface TreeVisualNode {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly parentId: string | null;
  readonly side: 'left' | 'right' | null;
  readonly state: HighlightState;
  readonly depth: number;
  readonly height: number;
  readonly balanceFactor?: number;
}

export interface TreeVisualEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly state: HighlightState;
}

export interface TreeVisualState {
  readonly kind: 'tree';
  readonly variant: TreeVariant;
  readonly rootId: string | null;
  readonly nodes: readonly TreeVisualNode[];
  readonly edges: readonly TreeVisualEdge[];
  readonly activeNodeId?: string | null;
  readonly traversalOrder?: readonly string[];
  readonly rotationLabel?: string;
}

export type GraphMode = 'undirected' | 'directed';

export type GraphFrontierKind = 'queue' | 'stack' | 'recursion';

export interface GraphVisualNode {
  readonly id: string;
  readonly label: string;
  /** Normalized stage coordinates in the inclusive range [0, 1]. */
  readonly x: number;
  readonly y: number;
  readonly state: HighlightState;
  readonly meta?: string;
}

export interface GraphVisualEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly directed: boolean;
  readonly weight?: number;
  readonly label?: string;
  readonly state: HighlightState;
}

export interface GraphFrontierState {
  readonly kind: GraphFrontierKind;
  readonly label: string;
  readonly vertexIds: readonly string[];
}

export interface GraphVisualState {
  readonly kind: 'graph';
  readonly mode: GraphMode;
  readonly nodes: readonly GraphVisualNode[];
  readonly edges: readonly GraphVisualEdge[];
  readonly startVertexId: string | null;
  readonly currentVertexId: string | null;
  readonly currentEdgeId: string | null;
  readonly visitedOrder: readonly string[];
  readonly frontier: GraphFrontierState;
  readonly auxiliaryNote?: string;
}

export type VisualizationState =
  | BarsVisualState
  | LinearVisualState
  | TreeVisualState
  | GraphVisualState;

export type SnapshotPhase = 'initial' | 'running' | 'complete';

export interface StepSnapshot<S extends VisualizationState = VisualizationState> {
  readonly index: number;
  readonly phase: SnapshotPhase;
  readonly title: string;
  /** Beginner-friendly Chinese explanation shown in the inspector. */
  readonly narration: string;
  readonly codeLine: CodeLineReference;
  readonly stats: StepStatistics;
  readonly visual: S;
}

export interface AlgorithmRun<S extends VisualizationState = VisualizationState> {
  readonly algorithm: AlgorithmDefinition;
  readonly input: unknown;
  readonly snapshots: readonly StepSnapshot<S>[];
}

export interface CodeVariant {
  readonly language: CodeLanguage;
  readonly label: string;
  readonly source: string;
  readonly extension: string;
}

export interface PlaybackState {
  readonly snapshotIndex: number;
  readonly isPlaying: boolean;
  readonly speed: PlaybackSpeed;
}

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

export interface DatasetPreset {
  readonly id: 'random' | 'nearly-sorted' | 'reversed' | 'few-values';
  readonly label: string;
  readonly description: string;
  readonly build: (length: number) => number[];
}

export interface ValidationResult<T> {
  readonly ok: boolean;
  readonly value: T | null;
  readonly error: string | null;
}

export const EMPTY_STATISTICS: StepStatistics = Object.freeze({
  comparisons: 0,
  swaps: 0,
  writes: 0,
  visits: 0,
});

export const DEFAULT_CODE_LINE: CodeLineReference = Object.freeze({
  javascript: null,
  python: null,
  cpp: null,
});

export function cloneStatistics(
  statistics: StepStatistics,
  delta: Partial<StepStatistics> = {},
): StepStatistics {
  return {
    comparisons: statistics.comparisons + (delta.comparisons ?? 0),
    swaps: statistics.swaps + (delta.swaps ?? 0),
    writes: statistics.writes + (delta.writes ?? 0),
    ...(statistics.visits !== undefined || delta.visits !== undefined
      ? { visits: (statistics.visits ?? 0) + (delta.visits ?? 0) }
      : {}),
  };
}

export function createInitializedBars(values: readonly number[]): readonly SortBar[] {
  return Object.freeze(
    values.map((value, index) =>
      Object.freeze({
        id: `bar-${index}-${value}`,
        value,
        state: 'default' as const,
      }),
    ),
  );
}

export function withBarStates(
  bars: readonly SortBar[],
  stateById: ReadonlyMap<string, HighlightState>,
  defaultState: HighlightState = 'default',
): readonly SortBar[] {
  return Object.freeze(
    bars.map((bar) =>
      Object.freeze({
        ...bar,
        state: stateById.get(bar.id) ?? defaultState,
      }),
    ),
  );
}
