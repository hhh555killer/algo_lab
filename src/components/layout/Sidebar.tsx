import { useState } from 'react';
import {
  ArrowDownUp,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Dices,
  GitMerge,
  Layers3,
  Link2,
  ListOrdered,
  Mountain,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  RefreshCw,
  Route,
  Search,
  Shuffle,
  Sparkles,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AlgorithmCategory, AlgorithmId, GraphMode } from '../../algorithms/types';

type PresetId = 'random' | 'nearly-sorted' | 'reversed' | 'few-values';

interface SidebarProps {
  readonly activeId: AlgorithmId;
  readonly onSelect: (id: AlgorithmId) => void;
  readonly collapsed: boolean;
  readonly onToggleCollapsed: () => void;
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
  readonly sortText: string;
  readonly valueText: string;
  readonly error: string | null;
  readonly datasetSummary: string;
  readonly graphMode: GraphMode;
  readonly graphStart: string;
  readonly onSortTextChange: (value: string) => void;
  readonly onValueTextChange: (value: string) => void;
  readonly onApplySort: () => void;
  readonly onPreset: (preset: PresetId) => void;
  readonly onDataAction: (action: string) => void;
  readonly onGraphModeChange: (mode: GraphMode) => void;
  readonly onGraphStartChange: (start: string) => void;
}

interface NavItem {
  readonly id: AlgorithmId;
  readonly label: string;
  readonly hint: string;
  readonly icon: LucideIcon;
}

interface NavGroup {
  readonly id: AlgorithmCategory;
  readonly label: string;
  readonly eyebrow: string;
  readonly items: readonly NavItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    id: 'sorting',
    label: '排序算法',
    eyebrow: 'Sorting',
    items: [
      { id: 'bubble-sort', label: '冒泡排序', hint: '相邻交换与早停', icon: CircleDot },
      { id: 'selection-sort', label: '选择排序', hint: '每趟选最小值', icon: ArrowDownUp },
      { id: 'insertion-sort', label: '插入排序', hint: '维持有序前缀', icon: ListOrdered },
      { id: 'quick-sort', label: '快速排序', hint: 'Pivot 与双指针', icon: Zap },
      { id: 'merge-sort', label: '归并排序', hint: '分治与稳定合并', icon: GitMerge },
      { id: 'heap-sort', label: '堆排序', hint: '最大堆与下沉', icon: Mountain },
    ],
  },
  {
    id: 'data-structures',
    label: '数据结构',
    eyebrow: 'Structures',
    items: [
      { id: 'linked-list', label: '单向链表', hint: '指针重连', icon: Link2 },
      { id: 'stack', label: '栈', hint: 'LIFO', icon: Layers3 },
      { id: 'queue', label: '队列', hint: 'FIFO', icon: ListOrdered },
      { id: 'bst-insert', label: 'BST 插入', hint: '左小右大', icon: Plus },
      { id: 'bst-search', label: 'BST 查找', hint: '逐层排除子树', icon: Search },
      { id: 'bst-preorder', label: '前序遍历', hint: '根 → 左 → 右', icon: ChevronRight },
      { id: 'bst-inorder', label: '中序遍历', hint: '左 → 根 → 右', icon: ListOrdered },
      { id: 'bst-postorder', label: '后序遍历', hint: '左 → 右 → 根', icon: ChevronDown },
      { id: 'avl-insert', label: 'AVL 旋转', hint: 'LL / RR / LR / RL', icon: RefreshCw },
      { id: 'graph-bfs', label: 'BFS 广度优先', hint: 'Queue 与层序', icon: Waves },
      { id: 'graph-dfs', label: 'DFS 深度优先', hint: 'Recursion 栈', icon: Route },
    ],
  },
];

const SORT_IDS = new Set<AlgorithmId>(NAV_GROUPS[0].items.map((item) => item.id));

export function Sidebar({
  activeId,
  onSelect,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  sortText,
  valueText,
  error,
  datasetSummary,
  graphMode,
  graphStart,
  onSortTextChange,
  onValueTextChange,
  onApplySort,
  onPreset,
  onDataAction,
  onGraphModeChange,
  onGraphStartChange,
}: SidebarProps) {
  const [openGroups, setOpenGroups] = useState<Readonly<Record<AlgorithmCategory, boolean>>>({
    sorting: true,
    'data-structures': true,
  });
  const compact = collapsed && !mobileOpen;
  const isSorting = SORT_IDS.has(activeId);
  const isGraph = activeId === 'graph-bfs' || activeId === 'graph-dfs';

  const selectAlgorithm = (id: AlgorithmId) => {
    onSelect(id);
    onCloseMobile();
  };

  const toggleGroup = (category: AlgorithmCategory) => {
    setOpenGroups((current) => ({ ...current, [category]: !current[category] }));
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="关闭导航"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] xl:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex max-h-screen flex-col border-r border-slate-200/80 bg-white/92 shadow-lab backdrop-blur-xl transition-[width,transform] duration-300 ease-out dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-lab-dark xl:sticky xl:top-4 xl:z-20 xl:h-[calc(100vh-2rem)] xl:max-h-[calc(100vh-2rem)] xl:translate-x-0 xl:rounded-2xl xl:border xl:shadow-lab xl:dark:shadow-lab-dark ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${compact ? 'w-[76px]' : 'w-[min(88vw,304px)] xl:w-[286px]'}`}
      >
        <div className={`flex items-center border-b border-slate-200/75 px-3 py-3 dark:border-slate-800 ${compact ? 'justify-center' : 'justify-between'}`}>
          {!compact && (
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">
                Workspace
              </div>
              <div className="mt-0.5 font-display text-sm font-semibold text-ink dark:text-ink-dark">
                选择可视化模块
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={mobileOpen ? onCloseMobile : onToggleCollapsed}
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink-soft shadow-sm transition hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-ink-muted dark:hover:text-indigo-200"
            aria-label={mobileOpen ? '关闭导航' : collapsed ? '展开导航' : '折叠导航'}
          >
            {mobileOpen ? (
              <X size={16} />
            ) : collapsed ? (
              <PanelLeftOpen size={16} />
            ) : (
              <PanelLeftClose size={16} />
            )}
          </button>
        </div>

        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
          {NAV_GROUPS.map((group) => {
            const open = openGroups[group.id];
            return (
              <div key={group.id} className="mb-4 last:mb-0">
                {!compact && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="focus-ring flex w-full items-center justify-between rounded-lg px-2 py-2 text-left"
                  >
                    <span>
                      <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        {group.eyebrow}
                      </span>
                      <span className="block text-xs font-semibold text-ink dark:text-ink-dark">
                        {group.label}
                      </span>
                    </span>
                    {open ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
                  </button>
                )}

                {(open || compact) && (
                  <div className="mt-1.5 space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectAlgorithm(item.id)}
                          title={compact ? `${item.label} · ${item.hint}` : undefined}
                          className={`focus-ring group relative flex w-full items-center rounded-xl border text-left transition-all duration-200 ${
                            compact ? 'justify-center px-0 py-2.5' : 'gap-3 px-2.5 py-2.5'
                          } ${
                            active
                              ? 'border-indigo-200 bg-indigo-50/90 text-indigo-700 shadow-[0_8px_24px_-18px_rgba(79,70,229,0.9)] dark:border-indigo-400/25 dark:bg-indigo-400/10 dark:text-indigo-200'
                              : 'border-transparent text-ink-soft hover:border-slate-200/80 hover:bg-slate-50 hover:text-ink dark:text-ink-muted dark:hover:border-slate-700/70 dark:hover:bg-slate-900/70 dark:hover:text-ink-dark'
                          }`}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-indigo-500" />
                          )}
                          <span
                            className={`flex shrink-0 items-center justify-center rounded-lg transition ${
                              compact ? 'h-9 w-9' : 'h-8 w-8'
                            } ${
                              active
                                ? 'bg-indigo-500 text-white shadow-[0_8px_16px_-10px_rgba(79,70,229,0.95)]'
                                : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-indigo-500 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-slate-700 dark:group-hover:text-indigo-300'
                            }`}
                          >
                            <Icon size={15} strokeWidth={2.2} />
                          </span>
                          {!compact && (
                            <span className="min-w-0">
                              <span className="block truncate text-[12px] font-semibold">{item.label}</span>
                              <span className="mt-0.5 block truncate text-[10px] text-slate-400 dark:text-slate-500">
                                {item.hint}
                              </span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!compact && (
          <div className="border-t border-slate-200/75 bg-slate-50/65 p-3 dark:border-slate-800 dark:bg-slate-900/45">
            {isSorting ? (
              <div>
                <ControlHeading icon={Sparkles} label="数据输入" />
                <div className="mt-2 flex gap-2">
                  <input
                    value={sortText}
                    onChange={(event) => onSortTextChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') onApplySort();
                    }}
                    placeholder="38, 27, 43, 3, 9"
                    className="focus-ring min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-ink shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-ink-dark dark:placeholder:text-slate-600"
                    aria-label="逗号分隔的数字"
                  />
                  <button
                    type="button"
                    onClick={onApplySort}
                    className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-500"
                    aria-label="应用数组"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <PresetButton icon={Dices} label="随机生成" onClick={() => onPreset('random')} />
                  <PresetButton icon={Sparkles} label="近乎有序" onClick={() => onPreset('nearly-sorted')} />
                  <PresetButton icon={ArrowDownUp} label="逆序数组" onClick={() => onPreset('reversed')} />
                  <PresetButton icon={Shuffle} label="少量重复" onClick={() => onPreset('few-values')} />
                </div>
              </div>
            ) : isGraph ? (
              <GraphControls
                graphMode={graphMode}
                graphStart={graphStart}
                onGraphModeChange={onGraphModeChange}
                onGraphStartChange={onGraphStartChange}
              />
            ) : (
              <DataControls
                activeId={activeId}
                valueText={valueText}
                datasetSummary={datasetSummary}
                onValueTextChange={onValueTextChange}
                onDataAction={onDataAction}
              />
            )}
            {error && (
              <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] leading-4 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
                {error}
              </p>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

function ControlHeading({ icon: Icon, label }: { readonly icon: LucideIcon; readonly label: string }) {
  return (
    <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-indigo-600 dark:text-indigo-300">
      <Icon size={12} />
      {label}
    </div>
  );
}

function PresetButton({
  icon: Icon,
  label,
  onClick,
}: {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="focus-ring flex items-center justify-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/80 px-2 py-1.5 text-[10px] font-semibold text-ink-soft transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700/70 dark:bg-slate-900/60 dark:text-ink-muted dark:hover:border-indigo-400/30 dark:hover:text-indigo-200"
    >
      <Icon size={11} />
      {label}
    </button>
  );
}

function ValueInput({
  value,
  onChange,
}: {
  readonly value: string;
  readonly onChange: (value: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputMode="numeric"
      className="focus-ring mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-ink shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-ink-dark"
      aria-label="操作数值"
    />
  );
}

function ActionButton({
  label,
  onClick,
  primary,
}: {
  readonly label: string;
  readonly onClick: () => void;
  readonly primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`focus-ring rounded-lg px-2 py-2 text-[10px] font-semibold transition ${
        primary
          ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-500'
          : 'border border-slate-200/80 bg-white/80 text-ink-soft hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700/70 dark:bg-slate-900/60 dark:text-ink-muted dark:hover:border-indigo-400/30 dark:hover:text-indigo-200'
      }`}
    >
      {label}
    </button>
  );
}

function DataControls({
  activeId,
  valueText,
  datasetSummary,
  onValueTextChange,
  onDataAction,
}: {
  readonly activeId: AlgorithmId;
  readonly valueText: string;
  readonly datasetSummary: string;
  readonly onValueTextChange: (value: string) => void;
  readonly onDataAction: (action: string) => void;
}) {
  const common = (
    <>
      <ControlHeading icon={Sparkles} label="操作数值" />
      <ValueInput value={valueText} onChange={onValueTextChange} />
    </>
  );

  return (
    <div>
      <ControlHeading icon={Layers3} label="当前结构" />
      <div className="mt-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 font-mono text-[10px] leading-5 text-ink-soft dark:border-slate-700/70 dark:bg-slate-900/55 dark:text-ink-muted">
        {datasetSummary}
      </div>

      {activeId === 'linked-list' && (
        <div className="mt-3">
          {common}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <ActionButton label="头插" primary onClick={() => onDataAction('insert-head')} />
            <ActionButton label="尾插" onClick={() => onDataAction('insert-tail')} />
            <ActionButton label="按值删除" onClick={() => onDataAction('delete-value')} />
            <ActionButton label="原地反转" onClick={() => onDataAction('reverse')} />
          </div>
        </div>
      )}

      {activeId === 'stack' && (
        <div className="mt-3">
          {common}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <ActionButton label="Push" primary onClick={() => onDataAction('push')} />
            <ActionButton label="Pop" onClick={() => onDataAction('pop')} />
          </div>
        </div>
      )}

      {activeId === 'queue' && (
        <div className="mt-3">
          {common}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <ActionButton label="Enqueue" primary onClick={() => onDataAction('enqueue')} />
            <ActionButton label="Dequeue" onClick={() => onDataAction('dequeue')} />
          </div>
        </div>
      )}

      {(activeId === 'bst-insert' ||
        activeId === 'bst-search' ||
        activeId === 'bst-preorder' ||
        activeId === 'bst-inorder' ||
        activeId === 'bst-postorder') && (
        <div className="mt-3">
          {common}
          <div className="mt-2">
            {activeId === 'bst-insert' && (
              <ActionButton label="插入并追踪路径" primary onClick={() => onDataAction('insert')} />
            )}
            {activeId === 'bst-search' && (
              <ActionButton label="查找目标" primary onClick={() => onDataAction('search')} />
            )}
            {activeId.startsWith('bst-') &&
              activeId !== 'bst-insert' &&
              activeId !== 'bst-search' && (
                <ActionButton label="重新播放遍历" primary onClick={() => onDataAction('replay')} />
              )}
          </div>
        </div>
      )}

      {activeId === 'avl-insert' && (
        <div className="mt-3">
          {common}
          <div className="mt-2">
            <ActionButton label="插入并自动平衡" primary onClick={() => onDataAction('insert')} />
          </div>
        </div>
      )}
    </div>
  );
}

function GraphControls({
  graphMode,
  graphStart,
  onGraphModeChange,
  onGraphStartChange,
}: {
  readonly graphMode: GraphMode;
  readonly graphStart: string;
  readonly onGraphModeChange: (mode: GraphMode) => void;
  readonly onGraphStartChange: (start: string) => void;
}) {
  return (
    <div>
      <ControlHeading icon={Sparkles} label="图设置" />
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {(['undirected', 'directed'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onGraphModeChange(mode)}
            className={`focus-ring rounded-lg border px-2 py-2 text-[10px] font-semibold transition ${
              graphMode === mode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/10 dark:text-indigo-200'
                : 'border-slate-200/80 bg-white/80 text-ink-soft dark:border-slate-700/70 dark:bg-slate-900/55 dark:text-ink-muted'
            }`}
          >
            {mode === 'undirected' ? '无向图' : '有向图'}
          </button>
        ))}
      </div>

      <div className="mt-3 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft dark:text-ink-muted">
        Start vertex
      </div>
      <div className="mt-1.5 grid grid-cols-7 gap-1">
        {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((vertex) => (
          <button
            key={vertex}
            type="button"
            onClick={() => onGraphStartChange(vertex)}
            className={`focus-ring flex h-8 items-center justify-center rounded-lg border font-mono text-[11px] font-bold transition ${
              graphStart === vertex
                ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                : 'border-slate-200/80 bg-white/80 text-ink-soft dark:border-slate-700/70 dark:bg-slate-900/55 dark:text-ink-muted'
            }`}
          >
            {vertex}
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-[10px] leading-4 text-ink-soft dark:text-ink-muted">
        邻接点按字母顺序处理。切换模式或起点后会立即生成新快照序列。
      </p>
    </div>
  );
}
