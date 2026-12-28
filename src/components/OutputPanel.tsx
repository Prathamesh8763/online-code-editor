import {
  AlertCircle,
  Check,
  Copy,
  Eraser,
  Lightbulb,
  Loader2,
  PanelBottomClose,
  PanelRightClose,
  Play,
  Server,
  Square,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LANGUAGE_MAP } from '../data/languages';
import type { RunResult } from '../runners';
import type { LanguageId, SplitLayout } from '../types';

interface OutputPanelProps {
  fileId: string;
  language: LanguageId;
  splitLayout: SplitLayout;
  isRunning: boolean;
  statusMessage: string;
  result: RunResult | null;
  stdin: string;
  onStdinChange: (value: string) => void;
  onRun: () => void;
  onStop: () => void;
  onClear: () => void;
  onCollapse: () => void;
}

export function OutputPanel({
  fileId,
  language,
  splitLayout,
  isRunning,
  statusMessage,
  result,
  stdin,
  onStdinChange,
  onRun,
  onStop,
  onClear,
  onCollapse,
}: OutputPanelProps) {
  const [activeTab, setActiveTab] = useState<'output' | 'input'>('output');
  const [copied, setCopied] = useState(false);
  const langMeta = LANGUAGE_MAP[language];
  const isPreviewLang = language === 'html' || language === 'css';
  const supportsInput = language !== 'html' && language !== 'css' && language !== 'sql';

  useEffect(() => {
    setActiveTab('output');
  }, [fileId, supportsInput]);

  const copyableText = [result?.stdout, result?.compileError, result?.stderr]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join('\n\n');

  const handleCopy = async () => {
    if (!copyableText) return;
    try {
      await navigator.clipboard.writeText(copyableText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  };

  const statusBadge = () => {
    if (isRunning) {
      return (
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
          {statusMessage || 'Running...'}
        </span>
      );
    }
    if (!result) {
      return langMeta.executionMode === 'backend' ? (
        <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          Backend required
        </span>
      ) : (
        <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Ready
        </span>
      );
    }
    switch (result.status) {
      case 'ok':
        return (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Done ({result.durationMs} ms)
          </span>
        );
      case 'error':
        return (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            Error
          </span>
        );
      case 'timeout':
        return (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            Timed out
          </span>
        );
      case 'stopped':
        return (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Stopped
          </span>
        );
      case 'backend-required':
        return (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            Backend not configured
          </span>
        );
    }
  };

  return (
    <section
      aria-label="Output panel"
      className="flex h-full min-h-0 min-w-0 flex-col bg-white dark:bg-slate-950"
    >
      {/* Execution header bar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-2">
          {isRunning ? (
            <button
              type="button"
              onClick={onStop}
              title="Stop running code"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveTab('output');
                onRun();
              }}
              title="Run code (Ctrl/Cmd + Enter)"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Run
            </button>
          )}

          {statusBadge()}
        </div>

        <div className="flex items-center gap-1">
          {copyableText && (
            <button
              type="button"
              onClick={handleCopy}
              title="Copy output and errors"
              aria-label="Copy output"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span className="hidden lg:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClear}
            title="Clear output"
            aria-label="Clear output"
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
          <button
            type="button"
            onClick={onCollapse}
            title="Hide output panel"
            aria-label="Hide output panel"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {splitLayout === 'vertical' ? (
              <PanelBottomClose className="h-4 w-4" />
            ) : (
              <PanelRightClose className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex shrink-0 items-center gap-1 border-b border-slate-200 px-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('output')}
          className={`border-b-2 px-2.5 py-2 text-xs font-medium transition ${
            activeTab === 'output'
              ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          {isPreviewLang ? 'Preview' : 'Output'}
        </button>
        {supportsInput && (
          <button
            type="button"
            onClick={() => setActiveTab('input')}
            className={`border-b-2 px-2.5 py-2 text-xs font-medium transition ${
              activeTab === 'input'
                ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Input{stdin.trim() ? ' •' : ''}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-auto">
        {activeTab === 'input' && supportsInput ? (
          <div className="flex h-full flex-col p-4">
            <label
              htmlFor="program-stdin"
              className="text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Program Input (stdin)
            </label>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              If your code calls <code>input()</code>, <code>Scanner</code>, <code>scanf</code>, or{' '}
              <code>std::cin</code>, type each line here before clicking Run.
            </p>
            <textarea
              id="program-stdin"
              value={stdin}
              onChange={(e) => onStdinChange(e.target.value)}
              placeholder={'Line 1 (e.g. Asha)\nLine 2 (e.g. 20)'}
              className="mt-3 min-h-[160px] flex-1 resize-none rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
            />
          </div>
        ) : !result && !isRunning ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            {langMeta.executionMode === 'backend' ? (
              <div className="max-w-sm rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-left text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-center gap-2 font-semibold">
                  <Server className="h-4 w-4" />
                  {langMeta.name} runs on a backend server
                </div>
                <p className="mt-2 leading-relaxed">{langMeta.runNote}</p>
                <p className="mt-2 leading-relaxed">
                  Click <strong>Run</strong> to test the connection or see setup instructions.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Output will appear here
                </p>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {langMeta.runNote}
                </p>
              </>
            )}
          </div>
        ) : result?.status === 'backend-required' ? (
          <div className="p-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
              <div className="flex items-center gap-2 font-semibold">
                <Server className="h-4 w-4 shrink-0" />
                Backend compiler service not connected
              </div>
              <p className="mt-2 text-xs leading-relaxed">{result.backendMessage}</p>
              <div className="mt-3 rounded-lg bg-white/80 p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:bg-slate-900/80 dark:text-slate-200">
                <p className="font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Expected .env setting:
                </p>
                <p className="mt-1">VITE_EXEC_API_URL=https://your-proxy.example.com/api/execute</p>
                <p className="mt-2 font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  POST request body:
                </p>
                <p className="mt-1">{`{ "language": "${language}", "code": "...", "stdin": "..." }`}</p>
                <p className="mt-2 font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Expected JSON response:
                </p>
                <p className="mt-1">{`{ "stdout": "...", "stderr": "...", "compileError": "...", "exitCode": 0 }`}</p>
              </div>
              <p className="mt-3 text-xs text-amber-800 dark:text-amber-200/90">
                Tip: Never put runner API keys inside frontend <code>VITE_*</code> variables—keep
                them on your backend server.
              </p>
            </div>
          </div>
        ) : result?.htmlPreview !== undefined ? (
          <iframe
            title="Sandboxed HTML and CSS preview"
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            srcDoc={result.htmlPreview}
            className="h-full w-full border-0 bg-white"
          />
        ) : (
          <div className="space-y-4 p-4">
            {/* Standard output */}
            {result?.stdout && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Output
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                  {result.stdout}
                </pre>
              </div>
            )}

            {/* SQL result tables */}
            {result?.sqlTables && result.sqlTables.length > 0 && (
              <div className="space-y-4">
                {result.sqlTables.map((table, idx) => (
                  <div
                    key={idx}
                    className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <table className="min-w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          {table.columns.map((col) => (
                            <th
                              key={col}
                              className="border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-700"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                        {table.values.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="whitespace-nowrap px-3 py-2 font-mono text-slate-800 dark:text-slate-200"
                              >
                                {cell === null ? (
                                  <span className="italic text-slate-400">NULL</span>
                                ) : cell instanceof Uint8Array ? (
                                  `[${cell.length} bytes]`
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      {table.values.length} row{table.values.length === 1 ? '' : 's'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Compilation error */}
            {result?.compileError && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Compilation Error
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-lg border border-rose-200 bg-rose-50 p-3 font-mono text-xs leading-relaxed text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                  {result.compileError}
                </pre>
              </div>
            )}

            {/* Runtime error / stderr */}
            {result?.stderr && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {result.status === 'ok' ? 'Warnings' : 'Error'}
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-lg border border-rose-200 bg-rose-50 p-3 font-mono text-xs leading-relaxed text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                  {result.stderr}
                </pre>
              </div>
            )}

            {/* Beginner-friendly explanation hint */}
            {result?.hint && (
              <div className="flex gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <p className="font-semibold">What this usually means</p>
                  <p className="mt-0.5">{result.hint}</p>
                </div>
              </div>
            )}

            {/* Empty successful run */}
            {result?.status === 'ok' && !result.stdout && !result.stderr && !result.sqlTables?.length && (
              <p className="text-xs italic text-slate-500 dark:text-slate-400">
                Program finished with no output. Use <code>console.log()</code> or{' '}
                <code>print()</code> to display values.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
