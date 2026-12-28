import { getErrorHint } from '../lib/errorHints';
import type { ExecutionHandle, RunRequest, RunResult } from './types';

const DEFAULT_TIMEOUT_MS = 5000;

const JS_WORKER_SOURCE = `
self.onmessage = async function (event) {
  const { code, stdin } = event.data;
  const MAX_LINES = 5000;
  const MAX_CHARS = 250000;
  const outputLines = [];
  const errorLines = [];
  let outputChars = 0;
  let errorChars = 0;
  let outputTruncated = false;
  let errorTruncated = false;
  const stdinLines = typeof stdin === 'string' ? stdin.split(/\\r?\\n/) : [];
  let stdinIndex = 0;

  function formatValue(val) {
    if (typeof val === 'string') return val;
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (val instanceof Error) return val.stack || val.message;
    if (typeof val === 'object') {
      try { return JSON.stringify(val, null, 2); } catch { return String(val); }
    }
    return String(val);
  }

  function pushOutput(line) {
    if (outputTruncated) return;
    if (outputLines.length >= MAX_LINES || outputChars + line.length > MAX_CHARS) {
      outputTruncated = true;
      outputLines.push('... (output truncated — too much text printed)');
      return;
    }
    outputLines.push(line);
    outputChars += line.length;
  }

  function pushError(line) {
    if (errorTruncated) return;
    if (errorLines.length >= MAX_LINES || errorChars + line.length > MAX_CHARS) {
      errorTruncated = true;
      errorLines.push('... (errors truncated)');
      return;
    }
    errorLines.push(line);
    errorChars += line.length;
  }

  const origConsole = self.console;
  const sandboxConsole = {
    log: (...args) => pushOutput(args.map(formatValue).join(' ')),
    info: (...args) => pushOutput(args.map(formatValue).join(' ')),
    warn: (...args) => pushError('Warning: ' + args.map(formatValue).join(' ')),
    error: (...args) => pushError(args.map(formatValue).join(' ')),
    table: (data) => pushOutput(formatValue(data)),
    clear: () => {
      outputLines.length = 0;
      errorLines.length = 0;
      outputChars = 0;
      errorChars = 0;
      outputTruncated = false;
      errorTruncated = false;
    },
  };
  self.console = sandboxConsole;

  const readInput = () => {
    const next = stdinIndex < stdinLines.length ? stdinLines[stdinIndex] : '';
    stdinIndex += 1;
    return next;
  };
  self.input = readInput;
  self.prompt = readInput;

  let failed = false;
  const rejectionHandler = (e) => {
    failed = true;
    const reason = e.reason;
    pushError(reason instanceof Error ? (reason.name + ': ' + reason.message) : String(reason));
  };
  self.addEventListener('unhandledrejection', rejectionHandler);

  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    const fn = new AsyncFunction('console', 'input', 'prompt', code);
    await fn(sandboxConsole, readInput, readInput);
  } catch (err) {
    failed = true;
    pushError(err instanceof Error ? (err.name + ': ' + err.message) : String(err));
  } finally {
    self.removeEventListener('unhandledrejection', rejectionHandler);
    self.console = origConsole;
  }

  self.postMessage({
    ok: !failed,
    stdout: outputLines.join('\\n'),
    stderr: errorLines.join('\\n'),
  });
};
`;

export function runJavaScript(request: RunRequest): ExecutionHandle {
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const start = performance.now();
  let settled = false;
  let worker: Worker | null = null;
  let blobUrl: string | null = null;
  let timer: number | undefined;
  let resolvePromise: ((result: RunResult) => void) | null = null;

  const cleanup = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
  };

  const finish = (result: RunResult) => {
    if (settled) return;
    settled = true;
    cleanup();
    resolvePromise?.(result);
  };

  const promise = new Promise<RunResult>((resolve) => {
    resolvePromise = resolve;

    try {
      const blob = new Blob([JS_WORKER_SOURCE], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);

      worker.onmessage = (event: MessageEvent<{ ok: boolean; stdout: string; stderr: string }>) => {
        const { ok, stdout, stderr } = event.data;
        const durationMs = Math.round(performance.now() - start);
        finish({
          status: ok ? 'ok' : 'error',
          stdout,
          stderr,
          durationMs,
          hint: !ok ? getErrorHint('javascript', stderr) : undefined,
        });
      };

      worker.onerror = (event: ErrorEvent) => {
        const stderr = event.message || 'JavaScript worker error.';
        finish({
          status: 'error',
          stdout: '',
          stderr,
          durationMs: Math.round(performance.now() - start),
          hint: getErrorHint('javascript', stderr),
        });
      };

      timer = window.setTimeout(() => {
        finish({
          status: 'timeout',
          stdout: '',
          stderr: `Execution stopped after ${Math.round(timeoutMs / 1000)} seconds (possible infinite loop).`,
          durationMs: Math.round(performance.now() - start),
          hint: 'Check loops (while / for) to make sure their exit condition is eventually reached.',
        });
      }, timeoutMs);

      worker.postMessage({ code: request.code, stdin: request.stdin });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      finish({
        status: 'error',
        stdout: '',
        stderr: `Could not start JavaScript sandbox: ${message}`,
        durationMs: Math.round(performance.now() - start),
      });
    }
  });

  return {
    promise,
    stop: () => {
      finish({
        status: 'stopped',
        stdout: '',
        stderr: 'Execution was stopped.',
        durationMs: Math.round(performance.now() - start),
      });
    },
  };
}
