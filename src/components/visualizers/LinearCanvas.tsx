import { ArrowDown, ArrowRight, Boxes, CircleDot, Layers3 } from 'lucide-react';
import type { LinearVisualState, StepSnapshot } from '../../algorithms/types';
import { STATE_TONES } from './stateStyles';

interface LinearCanvasProps {
  readonly snapshot: StepSnapshot<LinearVisualState>;
}

export function LinearCanvas({ snapshot }: LinearCanvasProps) {
  const { visual } = snapshot;
  const valuesById = new Map(visual.nodes.map((node) => [node.id, String(node.value)]));

  return (
    <section className="surface-card min-h-[580px] overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_0_4px_rgba(99,102,241,0.12)]" />
            Linear structure · Step {snapshot.index + 1}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-3xl">
            {snapshot.title}
          </h2>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1.5 font-mono text-[11px] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200">
          <Layers3 size={13} />
          {visual.operationLabel ?? 'ready'}
        </span>
      </div>

      <div className="relative mt-7 min-h-[390px] overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-700/70 dark:bg-slate-900/45 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid-light bg-dot-grid opacity-55 dark:bg-dot-grid-dark" />

        {visual.nodes.length === 0 ? (
          <div className="relative flex min-h-[310px] flex-col items-center justify-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-indigo-500 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <Boxes size={24} />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ink dark:text-ink-dark">
                当前结构为空
              </p>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-muted">
                在左侧输入数值并执行一个操作。
              </p>
            </div>
          </div>
        ) : visual.structureKind === 'stack' ? (
          <div className="relative mx-auto flex max-w-sm flex-col items-center justify-end gap-2 py-2">
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-300">
              <ArrowDown size={12} />
              Top · {valuesById.get(visual.pointers.topId ?? '') ?? 'null'}
            </div>
            <div className="flex w-full flex-col-reverse gap-2">
              {visual.nodes.map((node) => (
                <div key={node.id} className="stack-item relative">
                  <NodeCard
                    node={node}
                    label={node.id === visual.pointers.topId ? 'TOP' : undefined}
                    isPointer={node.id === visual.pointers.topId}
                  />
                </div>
              ))}
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft dark:text-ink-muted">
              Bottom
            </div>
          </div>
        ) : (
          <div className="relative flex min-h-[280px] flex-wrap content-center items-center justify-center gap-x-2 gap-y-8">
            {visual.nodes.map((node, index) => {
              const isHead = node.id === visual.pointers.headId || node.id === visual.pointers.frontId;
              const isTail = node.id === visual.pointers.tailId || node.id === visual.pointers.rearId;
              const pointerParts = [
                isHead ? (visual.structureKind === 'queue' ? 'FRONT' : 'HEAD') : '',
                isTail ? (visual.structureKind === 'queue' ? 'REAR' : 'TAIL') : '',
                node.id === visual.pointers.currentId ? 'CUR' : '',
              ].filter(Boolean);

              return (
                <div key={node.id} className="flex items-center gap-2">
                  <NodeCard
                    node={node}
                    label={
                      pointerParts.length > 0
                        ? pointerParts.join(' · ')
                        : visual.structureKind === 'queue'
                          ? `slot ${index}`
                          : undefined
                    }
                    isPointer={pointerParts.length > 0}
                  />
                  {index < visual.nodes.length - 1 && (
                    <span className="flex flex-col items-center text-slate-300 dark:text-slate-600">
                      <ArrowRight size={22} strokeWidth={1.6} />
                      {visual.structureKind === 'linked-list' && (
                        <span className="font-mono text-[8px] uppercase tracking-wider">next</span>
                      )}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {visual.auxiliary && (
          <div className="relative mt-5 rounded-2xl border border-indigo-200/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-indigo-400/20 dark:bg-slate-900/75">
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
              <CircleDot size={12} />
              {visual.auxiliary.label}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {visual.auxiliary.itemIds.length === 0 ? (
                <span className="font-mono text-xs text-ink-soft dark:text-ink-muted">null</span>
              ) : (
                visual.auxiliary.itemIds.map((id, index) => (
                  <div key={`${id}-${index}`} className="flex items-center gap-2">
                    <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200">
                      {valuesById.get(id) ?? '?'}
                    </span>
                    {index < visual.auxiliary!.itemIds.length - 1 && (
                      <ArrowRight size={12} className="text-indigo-300 dark:text-indigo-500" />
                    )}
                  </div>
                ))
              )}
            </div>
            {visual.auxiliary.note && (
              <p className="mt-3 text-xs text-ink-soft dark:text-ink-muted">
                {visual.auxiliary.note}
              </p>
            )}
          </div>
        )}
      </div>

      <div
        className="mt-5 rounded-2xl border p-4 dark:border-slate-700/70"
        style={{
          backgroundColor: 'rgba(245, 158, 11, 0.075)',
          borderColor: 'rgba(245, 158, 11, 0.22)',
        }}
      >
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
          <span className="mr-2 font-semibold text-amber-700 dark:text-amber-300">当前解说</span>
          {snapshot.narration}
        </p>
      </div>
    </section>
  );
}

function NodeCard({
  node,
  label,
  isPointer,
}: {
  readonly node: LinearVisualState['nodes'][number];
  readonly label?: string;
  readonly isPointer?: boolean;
}) {
  const tone = STATE_TONES[node.state];
  return (
    <div className="flex min-w-[84px] flex-col items-center gap-2">
      {isPointer && label && (
        <span
          className="rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em]"
          style={{
            color: tone.color,
            borderColor: tone.border,
            backgroundColor: tone.soft,
          }}
        >
          {label}
        </span>
      )}
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 font-mono text-lg font-bold tabular-nums transition-all duration-300 ease-out motion-reduce:transition-none"
        style={{
          color: node.state === 'default' ? '#eef2ff' : tone.color,
          backgroundColor:
            node.state === 'default' ? '#4f46e5' : tone.soft,
          backgroundImage:
            node.state === 'default' ? 'linear-gradient(145deg, #6366f1, #4338ca)' : undefined,
          borderColor: tone.border,
          boxShadow: `0 12px 28px -18px ${tone.glow}`,
        }}
      >
        {node.value}
      </div>
      {!isPointer && label && (
        <span className="font-mono text-[9px] uppercase tracking-wider text-ink-soft dark:text-ink-muted">
          {label}
        </span>
      )}
    </div>
  );
}
