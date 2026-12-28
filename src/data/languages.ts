import type { LanguageId, LanguageMeta } from '../types';

export const LANGUAGES: LanguageMeta[] = [
  {
    id: 'html',
    name: 'HTML',
    shortLabel: 'HTML',
    extension: '.html',
    defaultFileName: 'index.html',
    executionMode: 'browser',
    runtimeLabel: 'Runs in browser',
    runNote: 'Click Run to preview your webpage safely in the output panel.',
  },
  {
    id: 'css',
    name: 'CSS',
    shortLabel: 'CSS',
    extension: '.css',
    defaultFileName: 'styles.css',
    executionMode: 'browser',
    runtimeLabel: 'Runs in browser',
    runNote: 'Click Run to see your CSS applied to a sample starter webpage.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortLabel: 'JS',
    extension: '.js',
    defaultFileName: 'script.js',
    executionMode: 'browser',
    runtimeLabel: 'Runs in browser',
    runNote: 'Click Run to execute JavaScript safely in a sandboxed worker.',
  },
  {
    id: 'python',
    name: 'Python',
    shortLabel: 'PY',
    extension: '.py',
    defaultFileName: 'main.py',
    executionMode: 'browser',
    runtimeLabel: 'Runs in browser',
    runNote: 'First run downloads Python (Pyodide) into your browser; later runs are fast.',
  },
  {
    id: 'sql',
    name: 'SQL',
    shortLabel: 'SQL',
    extension: '.sql',
    defaultFileName: 'query.sql',
    executionMode: 'browser',
    runtimeLabel: 'Runs in browser',
    runNote: 'Runs against a fresh in-memory SQLite database every time you click Run.',
  },
  {
    id: 'java',
    name: 'Java',
    shortLabel: 'JAVA',
    extension: '.java',
    defaultFileName: 'Main.java',
    executionMode: 'backend',
    runtimeLabel: 'Needs backend',
    runNote: 'Java requires a secure backend compiler service configured via VITE_EXEC_API_URL.',
  },
  {
    id: 'c',
    name: 'C',
    shortLabel: 'C',
    extension: '.c',
    defaultFileName: 'main.c',
    executionMode: 'backend',
    runtimeLabel: 'Needs backend',
    runNote: 'C requires a secure backend compiler service configured via VITE_EXEC_API_URL.',
  },
  {
    id: 'cpp',
    name: 'C++',
    shortLabel: 'C++',
    extension: '.cpp',
    defaultFileName: 'main.cpp',
    executionMode: 'backend',
    runtimeLabel: 'Needs backend',
    runNote: 'C++ requires a secure backend compiler service configured via VITE_EXEC_API_URL.',
  },
];

export const LANGUAGE_MAP: Record<LanguageId, LanguageMeta> = LANGUAGES.reduce(
  (acc, lang) => {
    acc[lang.id] = lang;
    return acc;
  },
  {} as Record<LanguageId, LanguageMeta>
);

export const BROWSER_LANGUAGES = LANGUAGES.filter((l) => l.executionMode === 'browser');
export const BACKEND_LANGUAGES = LANGUAGES.filter((l) => l.executionMode === 'backend');

export function detectLanguageFromFileName(fileName: string): LanguageId | null {
  const lower = fileName.trim().toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.cjs')) return 'javascript';
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.java')) return 'java';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  if (
    lower.endsWith('.cpp') ||
    lower.endsWith('.cc') ||
    lower.endsWith('.cxx') ||
    lower.endsWith('.hpp')
  ) {
    return 'cpp';
  }
  return null;
}
