import { getErrorHint } from '../lib/errorHints';
import type { ExecutionHandle, RunRequest, RunResult, SqlTable } from './types';

const SQL_JS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0';

interface SqlJsDatabase {
  exec(sql: string): { columns: string[]; values: (string | number | Uint8Array | null)[][] }[];
  getRowsModified(): number;
  close(): void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

let sqlPromise: Promise<SqlJsStatic> | null = null;

function loadSqlJs(onStatus?: (msg: string) => void): Promise<SqlJsStatic> {
  if (sqlPromise) return sqlPromise;

  onStatus?.('Loading SQLite (sql.js)...');
  sqlPromise = new Promise<SqlJsStatic>((resolve, reject) => {
    const startInit = () => {
      if (!window.initSqlJs) {
        reject(new Error('SQLite loader failed to initialize.'));
        return;
      }
      window
        .initSqlJs({ locateFile: (file) => `${SQL_JS_CDN}/${file}` })
        .then(resolve)
        .catch((err) => {
          sqlPromise = null;
          reject(err);
        });
    };

    if (window.initSqlJs) {
      startInit();
      return;
    }

    const script = document.createElement('script');
    script.src = `${SQL_JS_CDN}/sql-wasm.js`;
    script.async = true;
    script.onload = startInit;
    script.onerror = () => {
      sqlPromise = null;
      reject(new Error('Could not download SQLite (sql.js) from CDN. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return sqlPromise;
}

export function runSql(request: RunRequest): ExecutionHandle {
  let cancelled = false;
  const start = performance.now();

  const promise = (async (): Promise<RunResult> => {
    let db: SqlJsDatabase | null = null;
    try {
      const SQL = await loadSqlJs(request.onStatus);
      if (cancelled) {
        return {
          status: 'stopped',
          stdout: '',
          stderr: 'SQL execution was stopped.',
          durationMs: Math.round(performance.now() - start),
        };
      }

      request.onStatus?.('Running SQL...');
      const execStart = performance.now();
      db = new SQL.Database();
      const rawTables = db.exec(request.code);
      const sqlTables: SqlTable[] = rawTables.map((t) => ({
        columns: t.columns,
        values: t.values,
      }));
      const modified = db.getRowsModified();
      const stdout =
        sqlTables.length > 0
          ? `Returned ${sqlTables.length} result table${sqlTables.length === 1 ? '' : 's'}.`
          : modified > 0
            ? `Query completed successfully (${modified} row${modified === 1 ? '' : 's'} affected).`
            : 'Query completed successfully with no rows returned.';

      return {
        status: 'ok',
        stdout,
        stderr: '',
        sqlTables,
        durationMs: Math.round(performance.now() - execStart),
      };
    } catch (err) {
      const stderr = err instanceof Error ? err.message : String(err);
      return {
        status: 'error',
        stdout: '',
        stderr,
        durationMs: Math.round(performance.now() - start),
        hint: getErrorHint('sql', stderr),
      };
    } finally {
      db?.close();
    }
  })();

  return {
    promise,
    stop: () => {
      cancelled = true;
    },
  };
}
