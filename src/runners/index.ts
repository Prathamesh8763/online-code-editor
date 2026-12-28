import { runHtmlOrCss } from './htmlCssRunner';
import { runJavaScript } from './jsRunner';
import { runPython } from './pythonRunner';
import { runRemoteCode } from './remoteRunner';
import { runSql } from './sqlRunner';
import type { ExecutionHandle, RunRequest } from './types';

export function executeCode(request: RunRequest): ExecutionHandle {
  switch (request.language) {
    case 'html':
    case 'css':
      return runHtmlOrCss(request);
    case 'javascript':
      return runJavaScript(request);
    case 'python':
      return runPython(request);
    case 'sql':
      return runSql(request);
    case 'java':
    case 'c':
    case 'cpp':
      return runRemoteCode(request);
  }
}

export type { ExecutionHandle, RunRequest, RunResult, RunStatus, SqlTable } from './types';
