import { getErrorHint } from '../lib/errorHints';
import type { ExecutionHandle, RunRequest, RunResult } from './types';

const DEFAULT_TIMEOUT_MS = 15000;

interface RemoteExecutionResponse {
  stdout?: string;
  stderr?: string;
  compileError?: string;
  exitCode?: number;
  durationMs?: number;
}

export function getConfiguredBackendUrl(): string {
  const raw = import.meta.env.VITE_EXEC_API_URL;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function runRemoteCode(
  request: RunRequest,
  endpointOverride?: string
): ExecutionHandle {
  const endpoint = endpointOverride !== undefined ? endpointOverride.trim() : getConfiguredBackendUrl();
  const start = performance.now();

  if (!endpoint) {
    return {
      promise: Promise.resolve({
        status: 'backend-required',
        stdout: '',
        stderr: '',
        durationMs: 0,
        backendMessage:
          'This language requires a secure backend compiler service. Configure VITE_EXEC_API_URL in your .env file to connect a sandboxed execution proxy.',
      }),
      stop: () => {},
    };
  }

  const controller = new AbortController();
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let stoppedByUser = false;
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const promise = (async (): Promise<RunResult> => {
    try {
      request.onStatus?.('Sending code to backend runner...');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: request.language,
          code: request.code,
          stdin: request.stdin,
        }),
        signal: controller.signal,
      });

      const durationMs = Math.round(performance.now() - start);
      if (!response.ok) {
        const bodyText = (await response.text().catch(() => '')).slice(0, 500);
        const stderr = `Backend returned HTTP ${response.status}${bodyText ? `: ${bodyText}` : '.'}`;
        return {
          status: 'error',
          stdout: '',
          stderr,
          durationMs,
        };
      }

      const data = (await response.json()) as RemoteExecutionResponse;
      const stdout = typeof data.stdout === 'string' ? data.stdout : '';
      const stderr = typeof data.stderr === 'string' ? data.stderr : '';
      const compileError = typeof data.compileError === 'string' ? data.compileError : undefined;
      const exitCode = typeof data.exitCode === 'number' ? data.exitCode : 0;
      const hasError = Boolean(compileError) || exitCode !== 0 || Boolean(stderr && !stdout);
      const hintSource = compileError || stderr;

      return {
        status: hasError ? 'error' : 'ok',
        stdout,
        stderr,
        compileError,
        durationMs: typeof data.durationMs === 'number' ? data.durationMs : durationMs,
        hint: hasError && hintSource ? getErrorHint(request.language, hintSource) : undefined,
      };
    } catch (err) {
      const durationMs = Math.round(performance.now() - start);
      if (stoppedByUser) {
        return {
          status: 'stopped',
          stdout: '',
          stderr: 'Execution request was cancelled.',
          durationMs,
        };
      }
      if (timedOut) {
        return {
          status: 'timeout',
          stdout: '',
          stderr: `Backend execution timed out after ${Math.round(timeoutMs / 1000)} seconds.`,
          durationMs,
        };
      }
      const message = err instanceof Error ? err.message : String(err);
      return {
        status: 'error',
        stdout: '',
        stderr: `Could not reach backend runner: ${message}`,
        durationMs,
      };
    } finally {
      window.clearTimeout(timer);
    }
  })();

  return {
    promise,
    stop: () => {
      stoppedByUser = true;
      controller.abort();
    },
  };
}
