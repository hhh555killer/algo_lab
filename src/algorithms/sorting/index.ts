import type {
  AlgorithmRun,
  BarsVisualState,
  SortingAlgorithmId,
} from '../types';
import { bubbleSort } from './bubbleSort';
import { heapSort } from './heapSort';
import { insertionSort } from './insertionSort';
import { mergeSort } from './mergeSort';
import { quickSort } from './quickSort';
import { selectionSort } from './selectionSort';

type SortingRunner = (values: readonly number[]) => AlgorithmRun<BarsVisualState>;

const RUNNERS: Readonly<Record<SortingAlgorithmId, SortingRunner>> = {
  'bubble-sort': bubbleSort,
  'selection-sort': selectionSort,
  'insertion-sort': insertionSort,
  'quick-sort': quickSort,
  'merge-sort': mergeSort,
  'heap-sort': heapSort,
};

export function runSortingAlgorithm(
  id: SortingAlgorithmId,
  values: readonly number[],
): AlgorithmRun<BarsVisualState> {
  return RUNNERS[id](values);
}

export function isSortingAlgorithmId(id: string): id is SortingAlgorithmId {
  return id in RUNNERS;
}
