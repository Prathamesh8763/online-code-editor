import { getErrorHint } from '../lib/errorHints';
import type { ExecutionHandle, RunRequest, RunResult } from './types';

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const DEFAULT_TIMEOUT_MS = 10000;

const PYTHON_WORKER_SOURCE = `
let pyodide = null;
let loadPromise = null;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (!loadPromise) {
    self.postMessage({ type: 'status', message: 'Loading Python...' });
    loadPromise = Promise.resolve()
      .then(() => {
        importScripts('${PYODIDE_INDEX_URL}pyodide.js');
        return self.loadPyodide({ indexURL: '${PYODIDE_INDEX_URL}' });
      })
      .then((instance) => {
        pyodide = instance;
        return instance;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}

self.onmessage = async function (event) {
  const { id, code, stdin } = event.data;
  try {
    const py = await ensurePyodide();
    self.postMessage({ type: 'ready', id });

    py.globals.set('__sc_user_code__', code);
    py.globals.set('__sc_stdin_text__', typeof stdin === 'string' ? stdin : '');

    const resultJson = await py.runPythonAsync(\`
import builtins, io, json, sys, traceback

__sc_stdout = io.StringIO()
__sc_stderr = io.StringIO()
__sc_lines = __sc_stdin_text__.splitlines()
__sc_idx = 0

def __sc_input(prompt=""):
    global __sc_idx
    if prompt:
        __sc_stdout.write(str(prompt))
    if __sc_idx < len(__sc_lines):
        val = __sc_lines[__sc_idx]
        __sc_idx += 1
        return val
    return ""

__sc_old_out = sys.stdout
__sc_old_err = sys.stderr
__sc_old_input = builtins.input
sys.stdout = __sc_stdout
sys.stderr = __sc_stderr
builtins.input = __sc_input

__sc_ok = True
try:
    exec(__sc_user_code__, {"__name__": "__main__"})
except BaseException as exc:
    __sc_ok = False
    traceback.print_exception(type(exc), exc, exc.__traceback__, file=__sc_stderr)
finally:
    sys.stdout = __sc_old_out
    sys.stderr = __sc_old_err
    builtins.input = __sc_old_input

__sc_out = __sc_stdout.getvalue()
__sc_err = __sc_stderr.getvalue()
__sc_max = 250000
if len(__sc_out) > __sc_max:
    __sc_out = __sc_out[:__sc_max] + "\\\\n... (output truncated — too much text printed)"
if len(__sc_err) > __sc_max:
    __sc_err = __sc_err[:__sc_max] + "\\\\n... (errors truncated)"

json.dumps({
    "ok": __sc_ok,
    "stdout": __sc_out,
    "stderr": __sc_err
})
\`);

    const parsed = JSON.parse(resultJson);
    self.postMessage({ type: 'result', id, ...parsed });
  } catch (err) {
    self.postMessage({
      type: 'result',
      id,
      ok: false,
      stdout: '',
      stderr: err instanceof Error ? err.message : String(err),
    });
  }
};
`;

let sharedWorker: Worker | null = null;
let sharedBlobUrl: string | null = null;
let runCounter = 0;

function getOrCreateWorker(): Worker {
  if (sharedWorker) return sharedWorker;
  const blob = new Blob([PYTHON_WORKER_SOURCE], { type: 'application/javascript' });
  sharedBlobUrl = URL.createObjectURL(blob);
  sharedWorker = new Worker(sharedBlobUrl);
  return sharedWorker;
}

function terminateSharedWorker(): void {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  if (sharedBlobUrl) {
    URL.revokeObjectURL(sharedBlobUrl);
    sharedBlobUrl = null;
  }
}

export function runPython(request: RunRequest): ExecutionHandle {
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const runId = ++runCounter;
  let settled = false;
  let execStart = performance.now();
  let timer: number | undefined;
  let resolvePromise: ((result: RunResult) => void) | null = null;

  let worker: Worker;
  try {
    worker = getOrCreateWorker();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      promise: Promise.resolve({
        status: 'error',
        stdout: '',
        stderr: `Could not start Python runtime: ${message}`,
        durationMs: 0,
      }),
      stop: () => {},
    };
  }

  const clearHandlers = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
    worker.onmessage = null;
    worker.onerror = null;
  };

  const finish = (result: RunResult, killWorker = false) => {
    if (settled) return;
    settled = true;
    clearHandlers();
    if (killWorker) {
      terminateSharedWorker();
    }
    resolvePromise?.(result);
  };

  const startTimeout = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    execStart = performance.now();
    timer = window.setTimeout(() => {
      finish(
        {
          status: 'timeout',
          stdout: '',
          stderr: `Python execution stopped after ${Math.round(timeoutMs / 1000)} seconds (possible infinite loop).`,
          durationMs: Math.round(performance.now() - execStart),
          hint: 'Check loops (while / for) to make sure they eventually stop.',
        },
        true
      );
    }, timeoutMs);
  };

  const promise = new Promise<RunResult>((resolve) => {
    resolvePromise = resolve;

    worker.onmessage = (
      event: MessageEvent<{
        type: 'status' | 'ready' | 'result';
        id?: number;
        message?: string;
        ok?: boolean;
        stdout?: string;
        stderr?: string;
      }>
    ) => {
      const msg = event.data;
      if (msg.type === 'status' && msg.message) {
        request.onStatus?.(msg.message);
        return;
      }
      if (msg.type === 'ready' && msg.id === runId) {
        request.onStatus?.('Running Python...');
        startTimeout();
        return;
      }
      if (msg.type === 'result' && msg.id === runId) {
        const ok = Boolean(msg.ok);
        const stdout = msg.stdout ?? '';
        const stderr = msg.stderr ?? '';
        finish({
          status: ok ? 'ok' : 'error',
          stdout,
          stderr,
          durationMs: Math.round(performance.now() - execStart),
          hint: !ok ? getErrorHint('python', stderr) : undefined,
        });
      }
    };

    worker.onerror = (event: ErrorEvent) => {
      const stderr = event.message || 'Python worker error.';
      finish(
        {
          status: 'error',
          stdout: '',
          stderr,
          durationMs: Math.round(performance.now() - execStart),
          hint: getErrorHint('python', stderr),
        },
        true
      );
    };

    request.onStatus?.('Preparing Python...');
    worker.postMessage({ id: runId, code: request.code, stdin: request.stdin });
  });

  return {
    promise,
    stop: () => {
      finish(
        {
          status: 'stopped',
          stdout: '',
          stderr: 'Python execution was stopped.',
          durationMs: Math.round(performance.now() - execStart),
        },
        true
      );
    },
  };
}
