import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildCssPreviewHtml, runHtmlOrCss } from '../runners/htmlCssRunner';
import { runRemoteCode } from '../runners/remoteRunner';

describe('htmlCssRunner', () => {
  it('wraps CSS in a starter HTML document', async () => {
    const html = buildCssPreviewHtml('h1 { color: red; }');
    expect(html).toContain('h1 { color: red; }');
    expect(html).toContain('class="card"');

    const res = await runHtmlOrCss({
      language: 'css',
      code: '.btn { background: blue; }',
      stdin: '',
    }).promise;
    expect(res.status).toBe('ok');
    expect(res.htmlPreview).toContain('.btn { background: blue; }');
  });

  it('inlines referenced sibling CSS regardless of attribute order and neutralizes </style>', async () => {
    const res = await runHtmlOrCss({
      language: 'html',
      code: '<html><head><link href="styles.css" rel="stylesheet"></head><body>Hi</body></html>',
      stdin: '',
      companionFiles: [{ name: 'styles.css', content: 'body { color: green; } </style><script>' }],
    }).promise;
    expect(res.status).toBe('ok');
    expect(res.htmlPreview).toContain('<style>');
    expect(res.htmlPreview).toContain('body { color: green; }');
    expect(res.htmlPreview).not.toContain('</style><script>');
  });
});

describe('remoteRunner', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns backend-required when VITE_EXEC_API_URL is empty', async () => {
    const res = await runRemoteCode(
      { language: 'java', code: 'class Main {}', stdin: '' },
      ''
    ).promise;
    expect(res.status).toBe('backend-required');
    expect(res.backendMessage).toMatch(/VITE_EXEC_API_URL/);
  });

  it('handles a successful backend response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ stdout: 'Hello, World!\n', stderr: '', exitCode: 0, durationMs: 42 }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await runRemoteCode(
      { language: 'cpp', code: '#include <iostream>', stdin: '' },
      'https://example.test/execute'
    ).promise;
    expect(res.status).toBe('ok');
    expect(res.stdout).toBe('Hello, World!\n');
    expect(res.durationMs).toBe(42);
  });

  it('handles HTTP error responses cleanly without faking success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Service unavailable', { status: 503 })
    );

    const res = await runRemoteCode(
      { language: 'c', code: 'int main() {}', stdin: '' },
      'https://example.test/execute'
    ).promise;
    expect(res.status).toBe('error');
    expect(res.stderr).toContain('HTTP 503');
  });

  it('attaches beginner hints for compile errors returned by backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          stdout: '',
          stderr: '',
          compileError: "Main.java:3: error: ';' expected",
          exitCode: 1,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await runRemoteCode(
      { language: 'java', code: 'class Main {}', stdin: '' },
      'https://example.test/execute'
    ).promise;
    expect(res.status).toBe('error');
    expect(res.hint).toMatch(/semicolon/i);
  });

  it('handles user cancellation via stop()', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        })
    );

    const handle = runRemoteCode(
      { language: 'c', code: 'int main(){}', stdin: '' },
      'https://example.test/execute'
    );
    handle.stop();
    const res = await handle.promise;
    expect(res.status).toBe('stopped');
  });

  it('handles network failures cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const res = await runRemoteCode(
      { language: 'cpp', code: 'int main(){}', stdin: '' },
      'https://example.test/execute'
    ).promise;
    expect(res.status).toBe('error');
    expect(res.stderr).toMatch(/Could not reach backend runner/i);
  });
});
