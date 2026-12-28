import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import {
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { openSearchPanel, searchKeymap } from '@codemirror/search';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder,
} from '@codemirror/view';
import { AlignLeft, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { LANGUAGE_MAP } from '../data/languages';
import { autoIndentDocument } from '../lib/format';
import type { EditorSettings, LanguageId } from '../types';

interface CodeEditorProps {
  fileId: string;
  fileName: string;
  language: LanguageId;
  value: string;
  settings: EditorSettings;
  isDirty: boolean;
  onChange: (value: string) => void;
  onChangeFontSize: (fontSize: number) => void;
  onRequestReset: () => void;
  onRunShortcut: () => void;
  onSaveShortcut: () => void;
}

function getLanguageExtension(language: LanguageId): Extension {
  switch (language) {
    case 'html':
      return html();
    case 'css':
      return css();
    case 'javascript':
      return javascript();
    case 'python':
      return python();
    case 'sql':
      return sql();
    case 'java':
      return java();
    case 'c':
    case 'cpp':
      return cpp();
  }
}

function buildLightTheme(fontSize: number): Extension {
  return EditorView.theme(
    {
      '&': {
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontSize: `${fontSize}px`,
      },
      '.cm-content': {
        caretColor: '#4f46e5',
        padding: '12px 0',
      },
      '.cm-gutters': {
        backgroundColor: '#f8fafc',
        color: '#94a3b8',
        borderRight: '1px solid #e2e8f0',
      },
      '.cm-activeLine': {
        backgroundColor: '#f1f5f9',
      },
      '.cm-activeLineGutter': {
        backgroundColor: '#e2e8f0',
        color: '#334155',
      },
      '.cm-placeholder': {
        color: '#94a3b8',
        fontStyle: 'italic',
      },
    },
    { dark: false }
  );
}

function buildDarkFontTheme(fontSize: number): Extension {
  return EditorView.theme(
    {
      '&': {
        fontSize: `${fontSize}px`,
      },
      '.cm-content': {
        padding: '12px 0',
      },
    },
    { dark: true }
  );
}

export function CodeEditor({
  fileId,
  fileName,
  language,
  value,
  settings,
  isDirty,
  onChange,
  onChangeFontSize,
  onRequestReset,
  onRunShortcut,
  onSaveShortcut,
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const currentFileIdRef = useRef<string>(fileId);
  const stateCacheRef = useRef<Map<string, EditorState>>(new Map());

  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);
  const onSaveRef = useRef(onSaveShortcut);
  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;
  onSaveRef.current = onSaveShortcut;

  const langCompartment = useRef(new Compartment());
  const themeCompartment = useRef(new Compartment());
  const wrapCompartment = useRef(new Compartment());
  const gutterCompartment = useRef(new Compartment());

  const buildFreshState = (doc: string, lang: LanguageId, currentSettings: EditorSettings) =>
    EditorState.create({
      doc,
      extensions: [
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        placeholder('Write your code here, then click Run...'),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRunRef.current();
              return true;
            },
          },
          {
            key: 'Mod-s',
            run: () => {
              onSaveRef.current();
              return true;
            },
          },
          {
            key: 'Shift-Alt-f',
            run: (view) => {
              autoIndentDocument(view);
              return true;
            },
          },
          indentWithTab,
          ...closeBracketsKeymap,
          ...searchKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        langCompartment.current.of(getLanguageExtension(lang)),
        themeCompartment.current.of(
          currentSettings.theme === 'dark'
            ? [oneDark, buildDarkFontTheme(currentSettings.fontSize)]
            : buildLightTheme(currentSettings.fontSize)
        ),
        wrapCompartment.current.of(currentSettings.wordWrap ? EditorView.lineWrapping : []),
        gutterCompartment.current.of(currentSettings.showLineNumbers ? lineNumbers() : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

  // Initialize EditorView once
  useEffect(() => {
    if (!hostRef.current) return;
    const initialState = buildFreshState(value, language, settings);
    const view = new EditorView({ state: initialState, parent: hostRef.current });
    viewRef.current = view;
    currentFileIdRef.current = fileId;

    return () => {
      view.destroy();
      viewRef.current = null;
      stateCacheRef.current.clear();
    };
    // Intentionally initialize once and manage file swaps & compartments below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap per-file EditorState so each file keeps independent undo/redo history & cursor
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    if (currentFileIdRef.current !== fileId) {
      stateCacheRef.current.set(currentFileIdRef.current, view.state);
      currentFileIdRef.current = fileId;

      const cached = stateCacheRef.current.get(fileId);
      if (cached && cached.doc.toString() === value) {
        view.setState(cached);
        view.dispatch({
          effects: [
            langCompartment.current.reconfigure(getLanguageExtension(language)),
            themeCompartment.current.reconfigure(
              settings.theme === 'dark'
                ? [oneDark, buildDarkFontTheme(settings.fontSize)]
                : buildLightTheme(settings.fontSize)
            ),
            wrapCompartment.current.reconfigure(settings.wordWrap ? EditorView.lineWrapping : []),
            gutterCompartment.current.reconfigure(settings.showLineNumbers ? lineNumbers() : []),
          ],
        });
      } else {
        view.setState(buildFreshState(value, language, settings));
      }
      return;
    }

    // External content update for the active file (e.g. Reset or Replace Example)
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileId, value]);

  // Reconfigure language
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartment.current.reconfigure(getLanguageExtension(language)),
    });
  }, [language]);

  // Reconfigure theme & font size
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.current.reconfigure(
        settings.theme === 'dark'
          ? [oneDark, buildDarkFontTheme(settings.fontSize)]
          : buildLightTheme(settings.fontSize)
      ),
    });
  }, [settings.theme, settings.fontSize]);

  // Reconfigure word wrap
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapCompartment.current.reconfigure(
        settings.wordWrap ? EditorView.lineWrapping : []
      ),
    });
  }, [settings.wordWrap]);

  // Reconfigure line numbers
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: gutterCompartment.current.reconfigure(
        settings.showLineNumbers ? lineNumbers() : []
      ),
    });
  }, [settings.showLineNumbers]);

  const langMeta = LANGUAGE_MAP[language];

  return (
    <section
      aria-label="Code editor"
      className="flex h-full min-h-0 min-w-0 flex-col bg-white dark:bg-slate-950"
    >
      {/* Compact editor toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-xs font-medium text-slate-800 dark:text-slate-100">
            {fileName}
          </span>
          {isDirty && (
            <span className="shrink-0 text-[11px] font-medium text-amber-600 dark:text-amber-400">
              • Unsaved
            </span>
          )}
          <span className="hidden text-[11px] text-slate-400 sm:inline">{langMeta.name}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <div className="hidden items-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 sm:flex">
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.max(11, settings.fontSize - 1))}
              title="Decrease font size"
              aria-label="Decrease font size"
              className="px-1.5 py-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[2.25rem] text-center font-mono text-[11px] text-slate-600 dark:text-slate-300">
              {settings.fontSize}px
            </span>
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.min(24, settings.fontSize + 1))}
              title="Increase font size"
              aria-label="Increase font size"
              className="px-1.5 py-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (viewRef.current) autoIndentDocument(viewRef.current);
            }}
            title="Auto-indent code (Shift + Alt + F)"
            aria-label="Auto-indent code"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <AlignLeft className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Format</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (viewRef.current) {
                openSearchPanel(viewRef.current);
                viewRef.current.focus();
              }
            }}
            title="Find and replace (Ctrl/Cmd + F)"
            aria-label="Find and replace"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            title="Reset this file back to starter code"
            aria-label="Reset code"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* CodeMirror surface */}
      <div ref={hostRef} className="min-h-0 flex-1 overflow-hidden" />
    </section>
  );
}
