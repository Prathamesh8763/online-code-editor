import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { EditorSettings } from '../types';

interface SettingsModalProps {
  open: boolean;
  settings: EditorSettings;
  onChange: (patch: Partial<EditorSettings>) => void;
  onClose: () => void;
}

export function SettingsModal({ open, settings, onChange, onClose }: SettingsModalProps) {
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
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 id="settings-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Editor Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Choose light or dark colors</p>
            </div>
            <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ theme: mode })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                    settings.theme === mode
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Font size */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="settings-font-size"
                className="text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                Font size
              </label>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {settings.fontSize}px
              </span>
            </div>
            <input
              id="settings-font-size"
              type="range"
              min={11}
              max={24}
              step={1}
              value={settings.fontSize}
              onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          {/* Word wrap */}
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Word wrap</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Wrap long lines instead of scrolling sideways
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.wordWrap}
              onChange={(e) => onChange({ wordWrap: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
            />
          </label>

          {/* Line numbers */}
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Line numbers</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Show line numbers on the left edge of the editor
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.showLineNumbers}
              onChange={(e) => onChange({ showLineNumbers: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
            />
          </label>

          {/* Panel Layout */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Panel layout</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Place Output beside or below the editor
              </p>
            </div>
            <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onChange({ splitLayout: 'horizontal' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  settings.splitLayout === 'horizontal'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Side by side
              </button>
              <button
                type="button"
                onClick={() => onChange({ splitLayout: 'vertical' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  settings.splitLayout === 'vertical'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Stacked
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
            <p className="font-medium text-slate-800 dark:text-slate-100">Keyboard shortcuts</p>
            <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
              <li>Ctrl/Cmd + Enter — Run code</li>
              <li>Ctrl/Cmd + S — Save checkpoint</li>
              <li>Ctrl/Cmd + F — Find and replace</li>
              <li>Shift + Alt + F — Auto-indent code</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
