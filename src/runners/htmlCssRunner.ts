import type { CompanionFile, ExecutionHandle, RunRequest, RunResult } from './types';

function escapeStyleClose(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style');
}

function inlineSiblingCss(html: string, companionFiles: CompanionFile[] = []): string {
  const cssMap = new Map<string, string>();
  for (const file of companionFiles) {
    if (file.name.toLowerCase().endsWith('.css')) {
      cssMap.set(file.name.toLowerCase(), file.content);
    }
  }
  if (cssMap.size === 0) return html;

  // Match <link> tags regardless of whether rel or href comes first.
  return html.replace(/<link\b[^>]*\/?>/gi, (tag) => {
    if (!/\brel\s*=\s*["']?stylesheet["']?(?=[\s>\/]|$)/i.test(tag)) {
      return tag;
    }
    const hrefMatch = tag.match(/\bhref\s*=\s*["'](?:\.\/)?([^"']+)["']/i);
    if (!hrefMatch) return tag;
    const sibling = cssMap.get(hrefMatch[1].trim().toLowerCase());
    if (sibling === undefined) return tag;
    return `<style>\n${escapeStyleClose(sibling)}\n</style>`;
  });
}

export function buildCssPreviewHtml(css: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CSS Preview</title>
  <style>
${escapeStyleClose(css)}
  </style>
</head>
<body>
  <div class="card">
    <h1>CSS Live Preview</h1>
    <p>Edit your CSS rules on the left and click <strong>Run</strong> to see changes here.</p>
    <ul class="tags">
      <li>Colors</li>
      <li>Spacing</li>
      <li>Layout</li>
    </ul>
    <button class="btn" type="button">Sample Button</button>
  </div>
</body>
</html>`;
}

export function runHtmlOrCss(request: RunRequest): ExecutionHandle {
  const start = performance.now();
  const htmlPreview =
    request.language === 'css'
      ? buildCssPreviewHtml(request.code)
      : inlineSiblingCss(request.code, request.companionFiles);

  const result: RunResult = {
    status: 'ok',
    stdout: '',
    stderr: '',
    htmlPreview,
    durationMs: Math.round(performance.now() - start),
  };

  return {
    promise: Promise.resolve(result),
    stop: () => {
      // Synchronous preview build has nothing in flight to cancel.
    },
  };
}
