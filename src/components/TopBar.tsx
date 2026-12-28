import {
  BookOpen,
  Check,
  Code2,
  FilePlus2,
  HelpCircle,
  Moon,
  PanelLeft,
  Save,
  Settings,
  Sun,
} from 'lucide-react';
import { BACKEND_LANGUAGES, BROWSER_LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import type { LanguageId, ThemeMode } from '../types';

interface TopBarProps {
  activeLanguage: LanguageId;
  theme: ThemeMode;
  isDirty: boolean;
  showSavedFeedback: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSelectLanguage: (language: LanguageId) => void;
  onNewFile: () => void;
  onSave: () => void;
  onOpenExamples: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onToggleTheme: () => void;
}

export function TopBar({
  activeLanguage,
  theme,
  isDirty,
  showSavedFeedback,
  sidebarOpen,
  onToggleSidebar,
  onSelectLanguage,
  onNewFile,
  onSave,
  onOpenExamples,
  onOpenSettings,
  onOpenHelp,
  onToggleTheme,
}: TopBarProps) {
  const langMeta = LANGUAGE_MAP[activeLanguage];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900 sm:px-4">
      {/* Left: Brand + sidebar toggle + language selector */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Hide files sidebar' : 'Show files sidebar'}
          aria-pressed={sidebarOpen}
          title={sidebarOpen ? 'Hide files' : 'Show files'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Code2 className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            StartCode
          </span>
        </div>

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor="language-select" className="sr-only">
            Programming language
          </label>
          <select
            id="language-select"
            value={activeLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as LanguageId)}
            title="Choose a programming language"
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium leading-tight text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <optgroup label="Runs in browser">
              {BROWSER_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Needs backend runner">
              {BACKEND_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name} (backend)
                </option>
              ))}
            </optgroup>
          </select>

          <span
            className={`hidden whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium md:inline-flex ${
              langMeta.executionMode === 'browser'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
            title={langMeta.runNote}
          >
            {langMeta.runtimeLabel}
          </span>
        </div>
      </div>

      {/* Right: Primary simple actions */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
        <button
          type="button"
          onClick={onNewFile}
          title="Create a new code file"
          aria-label="New file"
          className="hidden h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white sm:inline-flex"
        >
          <FilePlus2 className="h-4 w-4" />
          <span className="hidden md:inline">New</span>
        </button>

        <button
          type="button"
          onClick={onSave}
          title="Save a checkpoint (Ctrl/Cmd + S). Drafts also auto-save locally."
          aria-label={isDirty ? 'Save unsaved changes' : 'Save file'}
          className="relative inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-auto sm:px-2.5"
        >
          {showSavedFeedback ? (
            <>
              <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden text-emerald-700 dark:text-emerald-400 md:inline">Saved</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span className="hidden md:inline">Save</span>
              {isDirty && (
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500"
                  title="Unsaved checkpoint changes"
                />
              )}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenExamples}
          title="Browse beginner coding examples"
          aria-label="Open example code library"
          className="inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-auto sm:px-2.5"
        >
          <BookOpen className="h-4 w-4" />
          <span className="hidden lg:inline">Examples</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Editor settings"
          aria-label="Open editor settings"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-9"
        >
          <Settings className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          title="Welcome guide & how to run code"
          aria-label="Open help guide"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-9"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-9"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
