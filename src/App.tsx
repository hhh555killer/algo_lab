import { useEffect, useMemo, useState } from 'react';
import { ALGORITHMS } from './algorithms/catalog';
import { runAvlInsert } from './algorithms/dataStructures/avl';
import { runBstOperation, type BstOperation } from './algorithms/dataStructures/bst';
import { runGraphTraversal } from './algorithms/dataStructures/graph';
import {
  runLinkedListOperation,
  type LinkedListOperation,
} from './algorithms/dataStructures/linkedList';
import {
  runStackQueueOperation,
  type StackQueueOperation,
} from './algorithms/dataStructures/stackQueue';
import { isSortingAlgorithmId, runSortingAlgorithm } from './algorithms/sorting';
import type {
  AlgorithmId,
  AlgorithmRun,
  BarsVisualState,
  CodeLanguage,
  GraphMode,
  GraphVisualState,
  LinearVisualState,
  PlaybackSpeed,
  StepSnapshot,
  TreeVisualState,
} from './algorithms/types';
import { CodeInspector } from './components/CodeInspector';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { PlayerControls } from './components/PlayerControls';
import { LinearCanvas } from './components/visualizers/LinearCanvas';
import { SortingCanvas } from './components/visualizers/SortingCanvas';
import { TreeGraphCanvas } from './components/visualizers/TreeGraphCanvas';

type PresetId = 'random' | 'nearly-sorted' | 'reversed' | 'few-values';
type CustomRun = { readonly algorithmId: AlgorithmId; readonly run: AlgorithmRun };

const DEFAULT_SORT = [38, 27, 43, 3, 9, 82, 10];
const DEFAULT_BST = [50, 30, 70, 20, 40, 60, 80];
const DEFAULT_AVL = [50, 30, 70, 20];

const DEFAULT_OPERAND: Partial<Record<AlgorithmId, string>> = {
  'linked-list': '27',
  stack: '10',
  queue: '10',
  'bst-insert': '25',
  'bst-search': '40',
  'avl-insert': '10',
};

function parseIntegerList(text: string): { values: number[]; error: string | null } {
  const tokens = text
    .trim()
    .split(/[\s,，]+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return { values: [], error: '请输入至少一个整数，例如 38, 27, 43, 3。' };
  }
  if (tokens.length > 24) {
    return { values: [], error: '为保证柱状图清晰，最多演示 24 个数字。' };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return { values: [], error: `“${token}” 不是整数。请使用逗号或空格分隔。` };
    }
    const value = Number(token);
    if (!Number.isSafeInteger(value) || Math.abs(value) > 9999) {
      return { values: [], error: '请使用 -9999 到 9999 之间的整数。' };
    }
    values.push(value);
  }
  return { values, error: null };
}

function parseSingleInteger(text: string): { value: number | null; error: string | null } {
  const trimmed = text.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return { value: null, error: '请输入一个整数。' };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || Math.abs(value) > 9999) {
    return { value: null, error: '请使用 -9999 到 9999 之间的整数。' };
  }
  return { value, error: null };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildPreset(preset: PresetId): number[] {
  if (preset === 'random') {
    return Array.from({ length: 10 }, () => randomInt(5, 95));
  }
  if (preset === 'nearly-sorted') {
    const values = [7, 15, 23, 31, 39, 47, 55, 63, 72, 84];
    [values[3], values[4]] = [values[4], values[3]];
    [values[7], values[8]] = [values[8], values[7]];
    return values;
  }
  if (preset === 'reversed') {
    return [84, 72, 61, 52, 43, 35, 27, 18, 11, 5];
  }
  return [21, 7, 21, 14, 3, 7, 14, 3, 21, 7];
}

function finalValuesOf(run: AlgorithmRun): number[] | null {
  if (
    typeof run.input === 'object' &&
    run.input !== null &&
    'finalValues' in run.input &&
    Array.isArray((run.input as { finalValues?: unknown }).finalValues)
  ) {
    return [...(run.input as { finalValues: number[] }).finalValues];
  }
  return null;
}

function getBstAction(activeId: AlgorithmId): BstOperation {
  if (activeId === 'bst-insert') return 'insert';
  if (activeId === 'bst-search') return 'search';
  if (activeId === 'bst-preorder') return 'preorder';
  if (activeId === 'bst-inorder') return 'inorder';
  if (activeId === 'bst-postorder') return 'postorder';
  return 'inspect';
}

export default function App() {
  const [activeId, setActiveId] = useState<AlgorithmId>('bubble-sort');
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('algo-lab-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [language, setLanguage] = useState<CodeLanguage>('javascript');
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [snapshotIndex, setSnapshotIndex] = useState(0);

  const [sortValues, setSortValues] = useState<number[]>(DEFAULT_SORT);
  const [sortText, setSortText] = useState(DEFAULT_SORT.join(', '));
  const [valueText, setValueText] = useState('25');
  const [error, setError] = useState<string | null>(null);

  const [linkedValues, setLinkedValues] = useState([12, 27, 43]);
  const [stackValues, setStackValues] = useState([12, 27, 43]);
  const [queueValues, setQueueValues] = useState([12, 27, 43]);
  const [bstValues, setBstValues] = useState(DEFAULT_BST);
  const [avlValues, setAvlValues] = useState(DEFAULT_AVL);
  const [graphMode, setGraphMode] = useState<GraphMode>('undirected');
  const [graphStart, setGraphStart] = useState('A');
  const [customRun, setCustomRun] = useState<CustomRun | null>(null);

  const currentAlgorithm = ALGORITHMS[activeId];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    window.localStorage.setItem('algo-lab-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const baseRun = useMemo<AlgorithmRun>(() => {
    if (isSortingAlgorithmId(activeId)) {
      return runSortingAlgorithm(activeId, sortValues);
    }
    if (activeId === 'linked-list') {
      return runLinkedListOperation(linkedValues, 'inspect');
    }
    if (activeId === 'stack') {
      return runStackQueueOperation('stack', stackValues, 'inspect');
    }
    if (activeId === 'queue') {
      return runStackQueueOperation('queue', queueValues, 'inspect');
    }
    if (activeId.startsWith('bst-')) {
      if (activeId === 'bst-insert' || activeId === 'bst-search') {
        return runBstOperation(bstValues, 'inspect', undefined, activeId);
      }
      return runBstOperation(bstValues, getBstAction(activeId));
    }
    if (activeId === 'avl-insert') {
      return runAvlInsert(avlValues);
    }
    if (activeId === 'graph-bfs' || activeId === 'graph-dfs') {
      return runGraphTraversal(activeId, graphMode, graphStart);
    }
    return runSortingAlgorithm('bubble-sort', sortValues);
  }, [activeId, avlValues, bstValues, graphMode, graphStart, linkedValues, queueValues, sortValues, stackValues]);

  const currentRun =
    customRun && customRun.algorithmId === activeId ? customRun.run : baseRun;
  const totalSnapshots = currentRun.snapshots.length;
  const lastIndex = Math.max(0, totalSnapshots - 1);
  const safeIndex = Math.min(snapshotIndex, lastIndex);
  const currentSnapshot = currentRun.snapshots[safeIndex] ?? currentRun.snapshots[0];

  useEffect(() => {
    setSnapshotIndex(0);
    setIsPlaying(false);
  }, [currentRun]);

  useEffect(() => {
    if (isPlaying && safeIndex >= lastIndex) {
      setIsPlaying(false);
    }
  }, [isPlaying, lastIndex, safeIndex]);

  useEffect(() => {
    if (!isPlaying || lastIndex === 0) return;
    const interval = window.setInterval(
      () => setSnapshotIndex((index) => Math.min(index + 1, lastIndex)),
      Math.round(920 / speed),
    );
    return () => window.clearInterval(interval);
  }, [isPlaying, lastIndex, speed]);

  const seek = (index: number) => {
    setIsPlaying(false);
    setSnapshotIndex(Math.min(Math.max(index, 0), lastIndex));
  };

  const stepPrevious = () => seek(safeIndex - 1);
  const stepNext = () => seek(safeIndex + 1);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, button')) return;
      if (event.key === ' ') {
        event.preventDefault();
        if (lastIndex > 0) setIsPlaying((playing) => !playing);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seek(safeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        seek(safeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lastIndex, safeIndex]);

  const selectAlgorithm = (id: AlgorithmId) => {
    setActiveId(id);
    setCustomRun(null);
    setError(null);
    setMobileOpen(false);
    if (id !== activeId) {
      setValueText(DEFAULT_OPERAND[id] ?? valueText);
    }
  };

  const applySort = () => {
    const parsed = parseIntegerList(sortText);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setSortValues(parsed.values);
  };

  const applyPreset = (preset: PresetId) => {
    const values = buildPreset(preset);
    setSortText(values.join(', '));
    setSortValues(values);
    setError(null);
  };

  const handleDataAction = (action: string) => {
    const needsValue = !['reverse', 'pop', 'dequeue', 'replay'].includes(action);
    let operand: number | undefined;
    if (needsValue) {
      const parsed = parseSingleInteger(valueText);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      operand = parsed.value ?? undefined;
    }
    setError(null);

    if (activeId === 'linked-list') {
      const run = runLinkedListOperation(
        linkedValues,
        action as LinkedListOperation,
        operand,
      );
      const next = finalValuesOf(run);
      if (next) setLinkedValues(next);
      setCustomRun({ algorithmId: activeId, run });
      return;
    }

    if (activeId === 'stack' || activeId === 'queue') {
      const structureKind = activeId === 'stack' ? 'stack' : 'queue';
      const values = activeId === 'stack' ? stackValues : queueValues;
      const run = runStackQueueOperation(
        structureKind,
        values,
        action as StackQueueOperation,
        operand,
      );
      const next = finalValuesOf(run);
      if (next) {
        if (activeId === 'stack') setStackValues(next);
        else setQueueValues(next);
      }
      setCustomRun({ algorithmId: activeId, run });
      return;
    }

    if (activeId.startsWith('bst-')) {
      const operation = action === 'replay' ? getBstAction(activeId) : (action as BstOperation);
      const run = runBstOperation(bstValues, operation, operand);
      if (operation === 'insert') {
        const next = finalValuesOf(run);
        if (next) setBstValues(next);
      }
      setCustomRun({ algorithmId: activeId, run });
      return;
    }

    if (activeId === 'avl-insert') {
      const run = runAvlInsert(avlValues, operand, 'insert');
      const next = finalValuesOf(run);
      if (next) setAvlValues(next);
      setCustomRun({ algorithmId: activeId, run });
    }
  };

  const changeGraphMode = (mode: GraphMode) => {
    setGraphMode(mode);
    setCustomRun(null);
  };

  const changeGraphStart = (start: string) => {
    setGraphStart(start);
    setCustomRun(null);
  };

  const datasetSummary =
    activeId === 'linked-list'
      ? linkedValues.length > 0
        ? `head → ${linkedValues.join(' → ')} → null`
        : 'head = null · tail = null'
      : activeId === 'stack'
        ? stackValues.length > 0
          ? `bottom [${stackValues.join(', ')}] top`
          : 'stack = empty'
        : activeId === 'queue'
          ? queueValues.length > 0
            ? `front [${queueValues.join(', ')}] rear`
            : 'queue = empty'
          : activeId === 'avl-insert'
            ? `AVL order [${avlValues.join(', ')}]`
            : `BST order [${bstValues.join(', ')}]`;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-canvas-light text-ink transition-colors duration-300 dark:bg-canvas-dark dark:text-ink-dark">
      <div className="pointer-events-none fixed inset-0 bg-lab-radial bg-dot-grid-light bg-dot-grid opacity-90 dark:bg-lab-radial-dark dark:bg-dot-grid-dark" />
      <div className="relative">
        <Header
          algorithm={currentAlgorithm}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((mode) => !mode)}
          onOpenMobileNavigation={() => setMobileOpen(true)}
        />

        <div className="mx-auto grid max-w-[1900px] grid-cols-1 gap-4 px-3 pb-36 pt-4 sm:px-5 xl:grid-cols-[auto_minmax(0,1fr)] 2xl:grid-cols-[auto_minmax(0,1fr)_392px]">
          <Sidebar
            activeId={activeId}
            onSelect={selectAlgorithm}
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((value) => !value)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            sortText={sortText}
            valueText={valueText}
            error={error}
            datasetSummary={datasetSummary}
            graphMode={graphMode}
            graphStart={graphStart}
            onSortTextChange={setSortText}
            onValueTextChange={setValueText}
            onApplySort={applySort}
            onPreset={applyPreset}
            onDataAction={handleDataAction}
            onGraphModeChange={changeGraphMode}
            onGraphStartChange={changeGraphStart}
          />

          <main className="min-w-0 animate-rise-in">
            {currentSnapshot.visual.kind === 'bars' && (
              <SortingCanvas snapshot={currentSnapshot as StepSnapshot<BarsVisualState>} />
            )}
            {currentSnapshot.visual.kind === 'linear' && (
              <LinearCanvas snapshot={currentSnapshot as StepSnapshot<LinearVisualState>} />
            )}
            {(currentSnapshot.visual.kind === 'tree' ||
              currentSnapshot.visual.kind === 'graph') && (
              <TreeGraphCanvas
                snapshot={
                  currentSnapshot as StepSnapshot<TreeVisualState | GraphVisualState>
                }
              />
            )}
          </main>

          <div className="min-w-0 xl:col-span-2 2xl:col-span-1">
            <CodeInspector
              algorithmId={activeId}
              snapshot={currentSnapshot}
              language={language}
              onLanguageChange={setLanguage}
            />
          </div>
        </div>

        <PlayerControls
          currentIndex={safeIndex}
          totalSnapshots={totalSnapshots}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={() => {
            if (safeIndex >= lastIndex) {
              setSnapshotIndex(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((playing) => !playing);
            }
          }}
          onPrevious={stepPrevious}
          onNext={stepNext}
          onReset={() => seek(0)}
          onSeek={seek}
          onSpeedChange={setSpeed}
        />
      </div>
    </div>
  );
}
