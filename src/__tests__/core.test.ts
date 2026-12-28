import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getExamplesByLanguage, getStarterCode } from '../data/examples';
import { detectLanguageFromFileName, LANGUAGES } from '../data/languages';
import { getErrorHint } from '../lib/errorHints';
import {
  ensureFileExtension,
  loadWorkspace,
  makeUniqueFileName,
  saveWorkspace,
  STORAGE_KEY,
  validateFileName,
} from '../lib/storage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

describe('languages & examples', () => {
  it('defines all 8 required languages with honest execution modes', () => {
    expect(LANGUAGES.map((l) => l.id)).toEqual([
      'html',
      'css',
      'javascript',
      'python',
      'sql',
      'java',
      'c',
      'cpp',
    ]);
    for (const lang of ['html', 'css', 'javascript', 'python', 'sql'] as const) {
      expect(LANGUAGES.find((l) => l.id === lang)?.executionMode).toBe('browser');
      expect(getStarterCode(lang).length).toBeGreaterThan(20);
      expect(getExamplesByLanguage(lang).length).toBeGreaterThanOrEqual(2);
    }
    for (const lang of ['java', 'c', 'cpp'] as const) {
      expect(LANGUAGES.find((l) => l.id === lang)?.executionMode).toBe('backend');
      expect(getStarterCode(lang).length).toBeGreaterThan(20);
      expect(getExamplesByLanguage(lang).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('detects language from file extensions', () => {
    expect(detectLanguageFromFileName('index.html')).toBe('html');
    expect(detectLanguageFromFileName('STYLES.CSS')).toBe('css');
    expect(detectLanguageFromFileName('app.js')).toBe('javascript');
    expect(detectLanguageFromFileName('script.py')).toBe('python');
    expect(detectLanguageFromFileName('data.sql')).toBe('sql');
    expect(detectLanguageFromFileName('Main.java')).toBe('java');
    expect(detectLanguageFromFileName('prog.c')).toBe('c');
    expect(detectLanguageFromFileName('prog.cpp')).toBe('cpp');
    expect(detectLanguageFromFileName('notes.txt')).toBeNull();
  });
});

describe('storage & filename helpers', () => {
  beforeEach(() => {
    const mockStorage = createMemoryStorage();
    vi.stubGlobal('localStorage', mockStorage);
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      configurable: true,
    });
  });

  it('falls back gracefully on corrupted or outdated localStorage JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json');
    const ws1 = loadWorkspace();
    expect(ws1.files.length).toBeGreaterThan(0);
    expect(ws1.settings.theme).toBe('light');

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, files: [] }));
    const ws2 = loadWorkspace();
    expect(ws2.files.length).toBeGreaterThan(0);
  });

  it('migrates legacy startcode_state_v1 workspace data into codekarle_state_v1', () => {
    const legacy = loadWorkspace();
    legacy.settings.theme = 'dark';
    legacy.hasSeenWelcome = true;
    window.localStorage.clear();
    window.localStorage.setItem('startcode_state_v1', JSON.stringify(legacy));

    const migrated = loadWorkspace();
    expect(migrated.settings.theme).toBe('dark');
    expect(migrated.hasSeenWelcome).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('round-trips valid workspace state and clamps invalid font size', () => {
    const initial = loadWorkspace();
    initial.settings.theme = 'dark';
    initial.settings.fontSize = 99;
    initial.hasSeenWelcome = true;
    expect(saveWorkspace(initial)).toBe(true);

    const loaded = loadWorkspace();
    expect(loaded.settings.theme).toBe('dark');
    expect(loaded.settings.fontSize).toBe(24);
    expect(loaded.hasSeenWelcome).toBe(true);
  });

  it('deduplicates file names cleanly', () => {
    expect(makeUniqueFileName('script.js', ['index.html'])).toBe('script.js');
    expect(makeUniqueFileName('script.js', ['script.js'])).toBe('script-2.js');
    expect(makeUniqueFileName('script.js', ['script.js', 'script-2.js'])).toBe('script-3.js');
    expect(makeUniqueFileName('Main.java', ['main.java'])).toBe('Main-2.java');
  });

  it('validates blank, invalid-character, dot, and duplicate file names', () => {
    expect(validateFileName('', ['a.js'])).toMatch(/enter a file name/i);
    expect(validateFileName('.', ['a.js'])).toMatch(/dot/i);
    expect(validateFileName('..', ['a.js'])).toMatch(/dot/i);
    expect(validateFileName('.hidden', ['a.js'])).toMatch(/dot/i);
    expect(validateFileName('file.', ['a.js'])).toMatch(/dot/i);
    expect(validateFileName('bad/name.js', ['a.js'])).toMatch(/cannot contain/i);
    expect(validateFileName('A.JS', ['a.js'])).toMatch(/already exists/i);
    expect(validateFileName('a.js', ['a.js'], 'a.js')).toBeNull();
    expect(validateFileName('b.js', ['a.js'])).toBeNull();
  });

  it('appends the language extension when omitted', () => {
    expect(ensureFileExtension('lesson', 'python')).toBe('lesson.py');
    expect(ensureFileExtension('custom.js', 'python')).toBe('custom.js');
    expect(ensureFileExtension('', 'sql')).toBe('query.sql');
  });
});

describe('errorHints', () => {
  it('returns plain-English tips for common beginner errors', () => {
    expect(getErrorHint('python', 'IndentationError: expected an indented block')).toMatch(/spaces/i);
    expect(getErrorHint('python', "NameError: name 'x' is not defined")).toMatch(/before creating/i);
    expect(getErrorHint('javascript', 'ReferenceError: foo is not defined')).toMatch(/spelling/i);
    expect(getErrorHint('sql', 'no such table: students')).toMatch(/CREATE TABLE/i);
    expect(getErrorHint('java', "error: ';' expected")).toMatch(/semicolon/i);
    expect(getErrorHint('cpp', 'Segmentation fault (core dumped)')).toMatch(/invalid memory/i);
  });

  it('returns undefined cleanly for empty or unrecognized errors', () => {
    expect(getErrorHint('javascript', '')).toBeUndefined();
    expect(getErrorHint('python', '   ')).toBeUndefined();
    expect(getErrorHint('python', 'Completely custom message 123')).toBeUndefined();
  });
});
