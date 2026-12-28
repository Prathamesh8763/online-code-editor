import { getStarterCode } from '../data/examples';
import { LANGUAGE_MAP } from '../data/languages';
import type { CodeFile, EditorSettings, LanguageId, WorkspaceState } from '../types';

export const STORAGE_KEY = 'codekarle_state_v1';
const LEGACY_STORAGE_KEY = 'startcode_state_v1';
export const MAX_UPLOAD_BYTES = 512 * 1024; // 512 KB max for localStorage safety

export function ensureFileExtension(rawName: string, language: LanguageId): string {
  const trimmed = rawName.trim();
  if (!trimmed) return LANGUAGE_MAP[language].defaultFileName;
  if (trimmed.includes('.')) return trimmed;
  return `${trimmed}${LANGUAGE_MAP[language].extension}`;
}

export const DEFAULT_SETTINGS: EditorSettings = {
  theme: 'light',
  fontSize: 14,
  wordWrap: true,
  showLineNumbers: true,
  splitLayout: 'horizontal',
  splitRatio: 0.54,
};

export function createFileId(): string {
  return `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createStarterFile(language: LanguageId, existingNames: string[] = []): CodeFile {
  const baseName = LANGUAGE_MAP[language].defaultFileName;
  const name = makeUniqueFileName(baseName, existingNames);
  const code = getStarterCode(language);
  return {
    id: createFileId(),
    name,
    language,
    content: code,
    savedContent: code,
    updatedAt: Date.now(),
  };
}

export function createDefaultWorkspace(): WorkspaceState {
  const jsFile = createStarterFile('javascript');
  const htmlFile = createStarterFile('html', [jsFile.name]);
  const pyFile = createStarterFile('python', [jsFile.name, htmlFile.name]);

  return {
    version: 1,
    files: [jsFile, htmlFile, pyFile],
    activeFileId: jsFile.id,
    settings: { ...DEFAULT_SETTINGS },
    hasSeenWelcome: false,
  };
}

export function makeUniqueFileName(desiredName: string, existingNames: string[]): string {
  const cleaned = desiredName.trim();
  const existingSet = new Set(existingNames.map((n) => n.toLowerCase()));
  if (!existingSet.has(cleaned.toLowerCase())) {
    return cleaned;
  }

  const dotIndex = cleaned.lastIndexOf('.');
  const stem = dotIndex > 0 ? cleaned.slice(0, dotIndex) : cleaned;
  const ext = dotIndex > 0 ? cleaned.slice(dotIndex) : '';

  let counter = 2;
  while (existingSet.has(`${stem}-${counter}${ext}`.toLowerCase())) {
    counter += 1;
  }
  return `${stem}-${counter}${ext}`;
}

export function validateFileName(
  rawName: string,
  existingNames: string[],
  currentName?: string
): string | null {
  const trimmed = rawName.trim();
  if (!trimmed) return 'Please enter a file name.';
  if (trimmed === '.' || trimmed === '..' || trimmed.startsWith('.') || trimmed.endsWith('.')) {
    return 'File name cannot start or end with a dot.';
  }
  if (/[\\/:*?"<>|]/.test(trimmed)) return 'File name cannot contain \\ / : * ? " < > |';
  if (trimmed.length > 60) return 'File name must be 60 characters or fewer.';

  const lower = trimmed.toLowerCase();
  const currentLower = currentName?.trim().toLowerCase();
  const conflict = existingNames.some(
    (name) => name.toLowerCase() === lower && name.toLowerCase() !== currentLower
  );
  if (conflict) return `A file named "${trimmed}" already exists.`;

  return null;
}

function isValidSettings(val: unknown): val is Partial<EditorSettings> {
  return typeof val === 'object' && val !== null;
}

function isValidFile(val: unknown): val is CodeFile {
  if (typeof val !== 'object' || val === null) return false;
  const f = val as Record<string, unknown>;
  return (
    typeof f.id === 'string' &&
    typeof f.name === 'string' &&
    typeof f.language === 'string' &&
    f.language in LANGUAGE_MAP &&
    typeof f.content === 'string'
  );
}

export function loadWorkspace(): WorkspaceState {
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // One-time migration from previous storage key so existing users keep their files.
      raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        window.localStorage.setItem(STORAGE_KEY, raw);
      }
    }
    if (!raw) return createDefaultWorkspace();

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return createDefaultWorkspace();

    const data = parsed as Record<string, unknown>;
    if (data.version !== 1 || !Array.isArray(data.files)) {
      return createDefaultWorkspace();
    }

    const validFiles: CodeFile[] = data.files.filter(isValidFile).map((f) => ({
      ...f,
      savedContent: typeof f.savedContent === 'string' ? f.savedContent : f.content,
      updatedAt: typeof f.updatedAt === 'number' ? f.updatedAt : Date.now(),
    }));

    if (validFiles.length === 0) return createDefaultWorkspace();

    const activeExists =
      typeof data.activeFileId === 'string' && validFiles.some((f) => f.id === data.activeFileId);

    const rawSettings = isValidSettings(data.settings) ? data.settings : {};
    const fontSize =
      typeof rawSettings.fontSize === 'number'
        ? Math.min(24, Math.max(11, rawSettings.fontSize))
        : DEFAULT_SETTINGS.fontSize;
    const splitRatio =
      typeof rawSettings.splitRatio === 'number'
        ? Math.min(0.8, Math.max(0.2, rawSettings.splitRatio))
        : DEFAULT_SETTINGS.splitRatio;

    return {
      version: 1,
      files: validFiles,
      activeFileId: activeExists ? (data.activeFileId as string) : validFiles[0].id,
      settings: {
        theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
        fontSize,
        wordWrap: typeof rawSettings.wordWrap === 'boolean' ? rawSettings.wordWrap : true,
        showLineNumbers:
          typeof rawSettings.showLineNumbers === 'boolean' ? rawSettings.showLineNumbers : true,
        splitLayout: rawSettings.splitLayout === 'vertical' ? 'vertical' : 'horizontal',
        splitRatio,
      },
      hasSeenWelcome: Boolean(data.hasSeenWelcome),
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
