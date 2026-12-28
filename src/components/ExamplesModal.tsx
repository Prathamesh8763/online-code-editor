import { FilePlus2, Replace, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EXAMPLES } from '../data/examples';
import { LANGUAGE_MAP, LANGUAGES } from '../data/languages';
import type { LanguageId } from '../types';

interface ExamplesModalProps {
  open: boolean;
  activeLanguage: LanguageId;
  onLoadExample: (language: LanguageId, code: string, title: string, asNewFile: boolean) => void;
  onClose: () => void;
}

export function ExamplesModal({
  open,
  activeLanguage,
  onLoadExample,
  onClose,
}: ExamplesModalProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>(activeLanguage);

  useEffect(() => {
    if (open) {
      setSelectedLanguage(activeLanguage);
    }
  }, [open, activeLanguage]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = EXAMPLES.filter((ex) => ex.language === selectedLanguage);
  const langMeta = LANGUAGE_MAP[selectedLanguage];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="examples-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div>
            <h2 id="examples-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Example Code Library
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pick a beginner example to try right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close examples"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 px-6 py-3 dark:border-slate-700">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setSelectedLanguage(lang.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedLanguage === lang.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">{langMeta.runNote}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-medium ${
                langMeta.executionMode === 'browser'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              }`}
            >
              {langMeta.runtimeLabel}
            </span>
          </div>

          {filtered.map((example) => (
            <div
              key={example.id}
              className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3 dark:bg-slate-800/70">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {example.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{example.description}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadExample(example.language, example.code, example.title, true);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    New file
                  </button>
                  {example.language === activeLanguage && (
                    <button
                      type="button"
                      onClick={() => {
                        onLoadExample(example.language, example.code, example.title, false);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
                    >
                      <Replace className="h-3.5 w-3.5" />
                      Replace current
                    </button>
                  )}
                </div>
              </div>
              <pre className="max-h-48 overflow-x-auto bg-white p-4 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                <code>{example.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
