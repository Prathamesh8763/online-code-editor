import { PanelBottomOpen, PanelRightOpen, Play, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CodeEditor } from './components/CodeEditor';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ExamplesModal } from './components/ExamplesModal';
import { FileManager } from './components/FileManager';
import { OutputPanel } from './components/OutputPanel';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { WelcomeModal } from './components/WelcomeModal';
import { useResizablePane } from './hooks/useResizablePane';
import { useWorkspace } from './hooks/useWorkspace';
import { executeCode, type ExecutionHandle, type RunResult } from './runners';
import type { CodeFile, LanguageId } from './types';

export default function App() {
  const {
    files,
    activeFile,
    settings,
    hasSeenWelcome,
    isActiveFileDirty,
    justSavedAt,
    storageWarning,
    dismissStorageWarning,
    selectFile,
    selectLanguage,
    updateActiveContent,
    saveActiveFile,
    createFile,
    renameFile,
    deleteFile,
    resetActiveFile,
    loadExample,
    importUploadedFile,
    updateSettings,
    markWelcomeSeen,
  } = useWorkspace();

  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [outputCollapsed, setOutputCollapsed] = useState(false);
  const [showNewFileForm, setShowNewFileForm] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(!hasSeenWelcome);

  const [confirmDeleteFile, setConfirmDeleteFile] = useState<CodeFile | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [stdin, setStdin] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const activeRunRef = useRef<ExecutionHandle | null>(null);

  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  useEffect(() => {
    if (!justSavedAt) return;
    setShowSavedFeedback(true);
    const timer = window.setTimeout(() => setShowSavedFeedback(false), 1500);
    return () => window.clearTimeout(timer);
  }, [justSavedAt]);

  // Clear stale output when switching files
  useEffect(() => {
    if (activeRunRef.current) {
      activeRunRef.current.stop();
      activeRunRef.current = null;
      setIsRunning(false);
    }
    setResult(null);
    setStatusMessage('');
  }, [activeFile.id]);

  // Stop any running worker on unmount
  useEffect(() => {
    return () => {
      activeRunRef.current?.stop();
    };
  }, []);

  const handleRun = useCallback(() => {
    if (activeRunRef.current) {
      activeRunRef.current.stop();
      activeRunRef.current = null;
    }

    setOutputCollapsed(false);
    setIsRunning(true);
    setStatusMessage('Running...');
    const companionFiles = files
      .filter((f) => f.id !== activeFile.id && f.language === 'css')
      .map((f) => ({ name: f.name, content: f.content }));

    const handle = executeCode({
      language: activeFile.language,
      code: activeFile.content,
      stdin,
      companionFiles,
      onStatus: (msg) => setStatusMessage(msg),
    });
    activeRunRef.current = handle;

    handle.promise.then((runResult) => {
      if (activeRunRef.current === handle) {
        activeRunRef.current = null;
        setIsRunning(false);
        setStatusMessage('');
        setResult(runResult);
      }
    });
  }, [activeFile, files, stdin]);

  // Global shortcuts so Ctrl/Cmd+S and Ctrl/Cmd+Enter work even outside the editor
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        saveActiveFile();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handleRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saveActiveFile, handleRun]);

  const handleStop = useCallback(() => {
    activeRunRef.current?.stop();
  }, []);

  const handleClearOutput = useCallback(() => {
    setResult(null);
    setStatusMessage('');
  }, []);

  const handleDownloadFile = useCallback((file: CodeFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, []);

  const handleCloseWelcome = useCallback(() => {
    setWelcomeOpen(false);
    if (!hasSeenWelcome) markWelcomeSeen();
  }, [hasSeenWelcome, markWelcomeSeen]);

  const handleStartFromWelcome = useCallback(
    (language: LanguageId) => {
      selectLanguage(language);
      if (!hasSeenWelcome) markWelcomeSeen();
    },
    [selectLanguage, hasSeenWelcome, markWelcomeSeen]
  );

  const handleOpenNewFile = useCallback(() => {
    setSidebarOpen(true);
    setShowNewFileForm(true);
  }, []);

  const commitSplitRatio = useCallback(
    (splitRatio: number) => updateSettings({ splitRatio }),
    [updateSettings]
  );

  const { containerRef, ratio, dragging, startDrag } = useResizablePane(
    settings.splitLayout,
    settings.splitRatio,
    commitSplitRatio
  );

  const isHorizontal = settings.splitLayout === 'horizontal';

  const handleSeparatorKeyDown = (event: React.KeyboardEvent) => {
    const step = 0.04;
    if (
      (isHorizontal && event.key === 'ArrowLeft') ||
      (!isHorizontal && event.key === 'ArrowUp')
    ) {
      event.preventDefault();
      updateSettings({ splitRatio: Math.max(0.2, Number((ratio - step).toFixed(3))) });
    } else if (
      (isHorizontal && event.key === 'ArrowRight') ||
      (!isHorizontal && event.key === 'ArrowDown')
    ) {
      event.preventDefault();
      updateSettings({ splitRatio: Math.min(0.8, Number((ratio + step).toFixed(3))) });
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        activeLanguage={activeFile.language}
        theme={settings.theme}
        isDirty={isActiveFileDirty}
        showSavedFeedback={showSavedFeedback}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onSelectLanguage={selectLanguage}
        onNewFile={handleOpenNewFile}
        onSave={saveActiveFile}
        onOpenExamples={() => {
          setSettingsOpen(false);
          setWelcomeOpen(false);
          setExamplesOpen(true);
        }}
        onOpenSettings={() => {
          setExamplesOpen(false);
          setWelcomeOpen(false);
          setSettingsOpen(true);
        }}
        onOpenHelp={() => {
          setExamplesOpen(false);
          setSettingsOpen(false);
          setWelcomeOpen(true);
        }}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
      />

      {storageWarning && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-200"
        >
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={dismissStorageWarning}
            aria-label="Dismiss storage warning"
            className="rounded p-0.5 hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Mobile backdrop when sidebar is open */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 top-14 z-20 bg-slate-900/30 md:hidden"
            aria-hidden="true"
          />
        )}

        {/* File manager sidebar */}
        <div
          className={`${
            sidebarOpen
              ? 'fixed bottom-0 left-0 top-14 z-30 md:static md:z-auto'
              : 'hidden'
          } h-[calc(100vh-3.5rem)] md:h-full`}
        >
          <FileManager
            open={sidebarOpen}
            files={files}
            activeFileId={activeFile.id}
            activeLanguage={activeFile.language}
            showNewFileForm={showNewFileForm}
            onCloseNewFileForm={() => setShowNewFileForm(false)}
            onOpenNewFileForm={() => setShowNewFileForm(true)}
            onSelectFile={selectFile}
            onCreateFile={createFile}
            onRenameFile={renameFile}
            onRequestDelete={(file) => setConfirmDeleteFile(file)}
            onUploadFile={importUploadedFile}
            onDownloadFile={handleDownloadFile}
            onCloseMobile={() => {
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
          />
        </div>

        {/* Resizable Editor + Output Workspace */}
        <main
          ref={containerRef}
          className={`flex min-h-0 min-w-0 flex-1 ${
            isHorizontal ? 'flex-col md:flex-row' : 'flex-col'
          } ${dragging ? 'select-none' : ''}`}
        >
          <div
            className="min-h-0 min-w-0 flex-1"
            style={
              outputCollapsed
                ? { flexBasis: '100%' }
                : isHorizontal
                  ? { flexBasis: `${Math.round(ratio * 100)}%`, minHeight: '40%', flexGrow: 0 }
                  : { flexBasis: `${Math.round(ratio * 100)}%`, flexGrow: 0 }
            }
          >
            <CodeEditor
              fileId={activeFile.id}
              fileName={activeFile.name}
              language={activeFile.language}
              value={activeFile.content}
              settings={settings}
              isDirty={isActiveFileDirty}
              onChange={updateActiveContent}
              onChangeFontSize={(fontSize) => updateSettings({ fontSize })}
              onRequestReset={() => setConfirmResetOpen(true)}
              onRunShortcut={handleRun}
              onSaveShortcut={saveActiveFile}
            />
          </div>

          {!outputCollapsed ? (
            <>
              {/* Drag & keyboard resize handle */}
              <div
                role="separator"
                tabIndex={0}
                aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
                aria-label="Resize editor and output panels"
                aria-valuemin={20}
                aria-valuemax={80}
                aria-valuenow={Math.round(ratio * 100)}
                onPointerDown={startDrag}
                onKeyDown={handleSeparatorKeyDown}
                title="Drag (or use arrow keys) to resize panels"
                className={`shrink-0 bg-slate-200 hover:bg-indigo-400 focus:bg-indigo-500 focus:outline-none dark:bg-slate-800 dark:hover:bg-indigo-500 ${
                  isHorizontal
                    ? 'h-1.5 w-full cursor-row-resize md:h-full md:w-1.5 md:cursor-col-resize'
                    : 'h-1.5 w-full cursor-row-resize'
                }`}
              />

              <div className="min-h-0 min-w-0 flex-1">
                <OutputPanel
                  fileId={activeFile.id}
                  language={activeFile.language}
                  splitLayout={settings.splitLayout}
                  isRunning={isRunning}
                  statusMessage={statusMessage}
                  result={result}
                  stdin={stdin}
                  onStdinChange={setStdin}
                  onRun={handleRun}
                  onStop={handleStop}
                  onClear={handleClearOutput}
                  onCollapse={() => setOutputCollapsed(true)}
                />
              </div>
            </>
          ) : (
            <div
              className={`flex shrink-0 items-center justify-center gap-2 border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 ${
                isHorizontal ? 'h-10 border-t md:h-full md:w-12 md:flex-col md:border-l md:border-t-0' : 'h-10 border-t'
              }`}
            >
              <button
                type="button"
                onClick={handleRun}
                title="Run code and show output (Ctrl/Cmd + Enter)"
                aria-label="Run code"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => setOutputCollapsed(false)}
                title="Show output panel"
                aria-label="Show output panel"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {isHorizontal ? (
                  <PanelRightOpen className="h-4 w-4" />
                ) : (
                  <PanelBottomOpen className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <WelcomeModal
        open={welcomeOpen}
        onStartLanguage={handleStartFromWelcome}
        onClose={handleCloseWelcome}
      />
      <ExamplesModal
        open={examplesOpen}
        activeLanguage={activeFile.language}
        onLoadExample={loadExample}
        onClose={() => setExamplesOpen(false)}
      />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <ConfirmDialog
        open={confirmDeleteFile !== null}
        title="Delete file?"
        description={
          confirmDeleteFile
            ? `Are you sure you want to delete "${confirmDeleteFile.name}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirmDeleteFile(null)}
        onConfirm={() => {
          if (confirmDeleteFile) deleteFile(confirmDeleteFile.id);
          setConfirmDeleteFile(null);
        }}
      />
      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset code to starter example?"
        description={`This will replace your current code in "${activeFile.name}" with the default starter example.`}
        confirmLabel="Reset code"
        danger
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetActiveFile();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
}
