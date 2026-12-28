export type LanguageId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'python'
  | 'sql'
  | 'java'
  | 'c'
  | 'cpp';

export type ExecutionMode = 'browser' | 'backend';

export type ThemeMode = 'light' | 'dark';

export type SplitLayout = 'horizontal' | 'vertical';

export interface LanguageMeta {
  id: LanguageId;
  name: string;
  shortLabel: string;
  extension: string;
  defaultFileName: string;
  executionMode: ExecutionMode;
  runtimeLabel: string;
  runNote: string;
}

export interface CodeExample {
  id: string;
  language: LanguageId;
  title: string;
  description: string;
  code: string;
}

export interface CodeFile {
  id: string;
  name: string;
  language: LanguageId;
  content: string;
  savedContent: string;
  updatedAt: number;
}

export interface EditorSettings {
  theme: ThemeMode;
  fontSize: number;
  wordWrap: boolean;
  showLineNumbers: boolean;
  splitLayout: SplitLayout;
  splitRatio: number;
}

export interface WorkspaceState {
  version: 1;
  files: CodeFile[];
  activeFileId: string;
  settings: EditorSettings;
  hasSeenWelcome: boolean;
}
