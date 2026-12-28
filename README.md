<p>
  <img src="public/logo-wordmark.svg" alt="CodeKarle" width="210" />
</p>

# CodeKarle — Beginner-Friendly Online Code Editor

A lightweight, distraction-free online code editor designed for beginners, students, and anyone learning programming directly in the browser.

**Live Demo:** https://online-code-editor-eta-dun.vercel.app  
**Core workflow:** `Select Language → Write Code → Click Run → See Output`

## Screenshots

| Light Mode — JavaScript Workspace | Dark Mode — Python (Pyodide) Execution |
| :---: | :---: |
| ![CodeKarle Light Mode JavaScript Workspace](docs/screenshots/light-mode-js.png) | ![CodeKarle Dark Mode Python Output](docs/screenshots/dark-mode-python.png) |

## Main Features

- **Simple, beginner-first interface:** Clean single-row toolbar, clear labels, tooltips, first-time Welcome modal, and responsive layout across desktop, tablet, and mobile.
- **Full-featured lightweight editor (CodeMirror 6):** Syntax highlighting for 8 languages, line numbers toggle, auto-indentation (`Shift+Alt+F`), bracket matching, auto-closing brackets, basic autocomplete, find & replace (`Ctrl/Cmd+F`), word wrap, font size adjustment, and independent per-file undo/redo history.
- **Real in-browser code execution:**
  - **HTML & CSS:** Isolated `<iframe sandbox="allow-scripts">` preview with `referrerPolicy="no-referrer"` and automatic inlining of referenced sibling `.css` files.
  - **JavaScript:** Disposable Web Worker sandbox with `console.*` capture, `input()`/`prompt()` stdin support, output truncation guards, timeout protection, and true **Stop** termination.
  - **Python:** Lazy-loaded [Pyodide](https://pyodide.org/) (WebAssembly) inside a dedicated Web Worker with `input()` support, loading status indicator, timeout protection, and true **Stop** termination.
  - **SQL:** Lazy-loaded [sql.js](https://sql.js.org/) (SQLite WASM) creating a fresh in-memory database on every run and rendering structured result tables.
- **Honest backend adapter (Java, C, C++):** Full editing, syntax highlighting, and beginner examples included. Execution connects to an optional backend proxy via `VITE_EXEC_API_URL` using `AbortController`; when unconfigured, the app displays a clear setup notice instead of faking output.
- **Multi-file management:** Create (with automatic extension completion), rename (with validation), delete (with confirmation), upload (validated against 512 KB size and binary files), download, auto-save drafts to `localStorage`, explicit `Save` checkpoints (`Ctrl/Cmd+S`), and unsaved-changes tab-close warnings.
- **Beginner learning aids:** Curated Example Code Library (2 examples per language), Reset Code button, empty-state instructions, and plain-English error hints shown alongside raw errors.
- **Customization & accessibility:** Light/dark themes (no flash on reload), collapsible & keyboard-resizable output panel, side-by-side or stacked layouts, one-click Copy Output, React Error Boundary recovery, and ARIA labels.

## Supported Programming Languages

| Language | Execution Mode | Notes |
|---|---|---|
| **HTML** | Runs in browser | Sandboxed `srcdoc` iframe preview; inlines sibling `.css` links |
| **CSS** | Runs in browser | Live preview wrapped around a starter semantic HTML card |
| **JavaScript** | Runs in browser | Isolated Web Worker with `Stop` and 5s timeout |
| **Python** | Runs in browser | Lazy-loaded Pyodide Web Worker with `Stop` and 10s timeout |
| **SQL** | Runs in browser | Lazy-loaded SQLite (`sql.js`) in memory per run |
| **Java** | Needs backend | Uses optional `POST` proxy (`VITE_EXEC_API_URL`) |
| **C** | Needs backend | Uses optional `POST` proxy (`VITE_EXEC_API_URL`) |
| **C++** | Needs backend | Uses optional `POST` proxy (`VITE_EXEC_API_URL`) |

## Technologies Used

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, `lucide-react`
- **Code Editor:** CodeMirror 6 (`@codemirror/*` language packs & One Dark theme)
- **Browser Runtimes:** Web Workers, sandboxed `<iframe>`, Pyodide (Python WASM), sql.js (SQLite WASM)
- **Testing:** Vitest + jsdom
- **Storage:** Browser `localStorage` (`codekarle_state_v1`, auto-migrates legacy `startcode_state_v1`)

## Installation & Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) 18+ and `npm`

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Prathamesh8763/online-code-editor.git
cd online-code-editor

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Build production static files into `dist/` |
| `npm run preview` | Preview the production build locally |

## Optional Backend Configuration (Java, C, C++)

Copy `.env.example` to `.env` and set your backend execution proxy URL:

```env
VITE_EXEC_API_URL=https://your-backend.example.com/api/execute
```

> **Security:** Never place execution-service API keys in frontend `VITE_*` variables. Credentials must live strictly on your backend server, which should execute code in isolated containers/sandboxes.

**Expected API Contract (`POST`):**

Request JSON:
```json
{ "language": "java", "code": "public class Main { ... }", "stdin": "" }
```
(`language` is `"java" | "c" | "cpp"`)

Response JSON:
```json
{ "stdout": "Hello, Student!\n", "stderr": "", "compileError": "", "exitCode": 0, "durationMs": 120 }
```

## Project Structure

```text
online-code-editor/
├── index.html                    # HTML shell, fonts & pre-paint dark theme script
├── package.json                  # Dependencies & npm scripts
├── tsconfig.json                 # Strict TypeScript config
├── vite.config.ts                # Vite, React, Tailwind v4, chunking & Vitest config
├── .env.example                  # Placeholder env variable template
├── .gitignore                    # Excludes node_modules, dist, .env, caches
├── docs/
│   └── screenshots/              # Verified UI screenshots (light & dark mode)
└── src/
    ├── main.tsx                  # React root wrapped in ErrorBoundary
    ├── index.css                 # Tailwind v4 & light/dark CSS tokens
    ├── App.tsx                   # Layout shell, shortcuts, modals & run wiring
    ├── types.ts                  # Shared TypeScript interfaces
    ├── data/
    │   ├── languages.ts          # 8-language metadata & extension detection
    │   └── examples.ts           # Starter code & curated beginner snippets
    ├── hooks/
    │   ├── useWorkspace.ts       # Multi-file CRUD, auto-save & checkpoints
    │   └── useResizablePane.ts   # Pointer drag resize hook
    ├── lib/
    │   ├── storage.ts            # Versioned localStorage & filename validation
    │   ├── errorHints.ts         # Plain-English error explanations
    │   └── format.ts             # CodeMirror document auto-indent
    ├── runners/
    │   ├── types.ts              # Shared ExecutionHandle / RunResult types
    │   ├── index.ts              # Language dispatcher
    │   ├── htmlCssRunner.ts      # Sandboxed HTML/CSS preview builder
    │   ├── jsRunner.ts           # Isolated JS Web Worker sandbox
    │   ├── pythonRunner.ts       # Lazy Pyodide Web Worker runtime
    │   ├── sqlRunner.ts          # Lazy sql.js SQLite runner
    │   └── remoteRunner.ts       # Optional backend proxy adapter
    ├── components/
    │   ├── TopBar.tsx            # Navigation, language picker & main actions
    │   ├── FileManager.tsx       # Collapsible sidebar / mobile drawer
    │   ├── CodeEditor.tsx        # CodeMirror 6 wrapper with per-file undo history
    │   ├── OutputPanel.tsx       # Run/Stop, copy, collapse, preview, console & SQL table
    │   ├── ErrorBoundary.tsx     # Crash recovery fallback UI
    │   ├── SettingsModal.tsx     # Theme, font size, wrap, line numbers & layout
    │   ├── ExamplesModal.tsx     # Beginner example library
    │   ├── WelcomeModal.tsx      # First-time onboarding modal
    │   └── ConfirmDialog.tsx     # Confirmation dialog for delete & reset
    └── __tests__/
        ├── core.test.ts          # Unit tests for storage, validation & error hints
        └── runners.test.ts       # Unit tests for htmlCssRunner & remoteRunner
```

## Keyboard Shortcuts

- `Ctrl/Cmd + Enter` — Run code
- `Ctrl/Cmd + S` — Save checkpoint (drafts also auto-save after ~400 ms)
- `Ctrl/Cmd + F` — Find and replace
- `Shift + Alt + F` — Auto-indent code
- `Ctrl/Cmd + Z` / `Ctrl/Cmd + Y` (`Shift + Cmd + Z`) — Undo / Redo

## Known Limitations

- **Java, C, and C++ execution** requires deploying a separate sandboxed backend proxy (`VITE_EXEC_API_URL`).
- **Offline Python & SQL:** Pyodide and sql.js load WebAssembly assets from public CDNs (`cdn.jsdelivr.net`, `cdnjs.cloudflare.com`) on first run.
- **Local storage only:** Files persist in the browser's `localStorage` (~5 MB total quota) with no cloud accounts or cross-device sync.

## Future Improvements

- Optional companion backend proxy (e.g., Docker/Judge0) for live Java, C, and C++ execution
- Self-hosted WASM option for fully offline classroom use
- Shareable read-only code snippet links
- Multi-table SQL database explorer & CSV export (helpful for data analytics learners)
- Expanded interactive code challenges for beginners

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

Copyright (c) 2026 Prathamesh8763.
