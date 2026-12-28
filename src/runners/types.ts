import type { LanguageId } from '../types';

export interface SqlTable {
  columns: string[];
  values: (string | number | Uint8Array | null)[][];
}

export interface CompanionFile {
  name: string;
  content: string;
}

export interface RunRequest {
  language: LanguageId;
  code: string;
  stdin: string;
  timeoutMs?: number;
  companionFiles?: CompanionFile[];
  onStatus?: (message: string) => void;
}

export type RunStatus = 'ok' | 'error' | 'timeout' | 'stopped' | 'backend-required';

export interface RunResult {
  status: RunStatus;
  stdout: string;
  stderr: string;
  compileError?: string;
  htmlPreview?: string;
  sqlTables?: SqlTable[];
  durationMs: number;
  hint?: string;
  backendMessage?: string;
}

export interface ExecutionHandle {
  promise: Promise<RunResult>;
  stop: () => void;
}
