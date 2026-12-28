import { Code2, Play, X } from 'lucide-react';
import { useEffect } from 'react';
import { BACKEND_LANGUAGES, BROWSER_LANGUAGES } from '../data/languages';
import type { LanguageId } from '../types';

interface WelcomeModalProps {
  open: boolean;
  onStartLanguage: (language: LanguageId) => void;
  onClose: () => void;
}

export function WelcomeModal({ open, onStartLanguage, onClose }: WelcomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 id="welcome-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Welcome to StartCode
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A simple place to learn and practice coding in your browser.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome guide"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <ol className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            {[
              { step: '1', label: 'Pick a language' },
              { step: '2', label: 'Edit starter code' },
              { step: '3', label: 'Click Run' },
              { step: '4', label: 'See output' },
            ].map((item) => (
              <li
                key={item.step}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                  {item.step}
                </span>
                <p className="mt-1.5 font-medium text-slate-800 dark:text-slate-100">{item.label}</p>
              </li>
            ))}
          </ol>

          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Start instantly — runs right in your browser
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {BROWSER_LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    onStartLanguage(lang.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50"
                >
                  <Play className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  {lang.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <strong>Editing available for {BACKEND_LANGUAGES.map((l) => l.name).join(', ')}:</strong>{' '}
            You can write, save, and explore examples here. Running them requires connecting a
            secure backend compiler service via <code>VITE_EXEC_API_URL</code>.
          </div>

          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your files save automatically in this browser.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Start coding
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
