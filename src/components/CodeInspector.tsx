import { useEffect, useMemo, useRef, useState } from 'react';
import { Braces, Check, Copy, MessageSquareText } from 'lucide-react';
import { getCodeVariants } from '../algorithms/codeCatalog';
import type {
  AlgorithmId,
  CodeLanguage,
  StepSnapshot,
} from '../algorithms/types';

interface CodeInspectorProps {
  readonly algorithmId: AlgorithmId;
  readonly snapshot: StepSnapshot;
  readonly language: CodeLanguage;
  readonly onLanguageChange: (language: CodeLanguage) => void;
}

export function CodeInspector({
  algorithmId,
  snapshot,
  language,
  onLanguageChange,
}: CodeInspectorProps) {
  const codeContainerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const variants = useMemo(() => getCodeVariants(algorithmId), [algorithmId]);
  const activeVariant = variants.find((variant) => variant.language === language) ?? variants[0];
  const activeLine = snapshot.codeLine[language] ?? snapshot.codeLine.javascript;
  const lines = activeVariant.source.split('\n');

  useEffect(() => {
    const container = codeContainerRef.current;
    const active = container?.querySelector<HTMLElement>('[data-active-line="true"]');
    active?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeLine, activeVariant.language]);

  useEffect(() => {
    setCopied(false);
  }, [activeVariant.language, activeVariant.source]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeVariant.source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside className="surface-card flex max-h-[calc(100vh-6.5rem)] min-h-[580px] flex-col overflow-hidden xl:sticky xl:top-4">
      <div className="border-b border-slate-200/80 p-5 dark:border-slate-700/70">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
              <Braces size={13} />
              Code trace
            </div>
            <h2 className="font-display text-lg font-semibold text-ink dark:text-ink-dark">
              同步代码与状态
            </h2>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink-soft shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-ink-muted dark:hover:border-indigo-400/40 dark:hover:text-indigo-200"
            aria-label="复制当前代码"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>

        <div className="mt-4 flex rounded-xl bg-slate-100/80 p-1 dark:bg-slate-800/80">
          {variants.map((variant) => {
            const active = variant.language === activeVariant.language;
            return (
              <button
                key={variant.language}
                type="button"
                onClick={() => onLanguageChange(variant.language)}
                className={`focus-ring flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200'
                    : 'text-ink-soft hover:text-ink dark:text-ink-muted dark:hover:text-ink-dark'
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={codeContainerRef}
        className="code-scroll min-h-0 flex-1 overflow-auto bg-[#0c1322] px-1 py-3 font-mono text-[11.5px] leading-[1.75] text-slate-300"
      >
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const active = lineNumber === activeLine;
          return (
            <div
              key={`${lineNumber}-${line}`}
              data-active-line={active}
              className={`flex min-w-max border-l-2 transition-colors duration-200 ${
                active
                  ? 'border-amber-400 bg-amber-400/10 text-amber-50'
                  : 'border-transparent hover:bg-white/[0.025]'
              }`}
            >
              <span
                className={`sticky left-0 w-10 shrink-0 select-none bg-[#0c1322] pr-3 text-right text-[10px] tabular-nums ${
                  active ? 'text-amber-300' : 'text-slate-600'
                }`}
              >
                {lineNumber}
              </span>
              <code className="whitespace-pre pr-5">{line || ' '}</code>
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-700/70 dark:bg-slate-900/70">
        <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-amber-600 dark:text-amber-300">
          <MessageSquareText size={13} />
          Step explanation
        </div>
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/75 p-3.5 dark:border-amber-400/20 dark:bg-amber-400/[0.07]">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {snapshot.title}
          </p>
          <p className="mt-1.5 text-[13px] leading-5 text-slate-600 dark:text-slate-300">
            {snapshot.narration}
          </p>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          <Stat label="比较" value={snapshot.stats.comparisons} />
          <Stat label="交换" value={snapshot.stats.swaps} />
          <Stat label="写入" value={snapshot.stats.writes} />
          <Stat label="访问" value={snapshot.stats.visits ?? 0} />
        </div>
      </div>
    </aside>
  );
}

function Stat({ label, value }: { readonly label: string; readonly value: number }) {
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white/80 px-2 py-2 text-center dark:border-slate-700/70 dark:bg-slate-800/65">
      <div className="text-[8px] font-bold uppercase tracking-[0.13em] text-ink-soft dark:text-ink-muted">
        {label}
      </div>
      <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-ink dark:text-ink-dark">
        {value}
      </div>
    </div>
  );
}
