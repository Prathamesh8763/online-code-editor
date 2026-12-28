import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getStarterCode } from '../data/examples';
import { detectLanguageFromFileName, LANGUAGE_MAP } from '../data/languages';
import {
  createFileId,
  createStarterFile,
  ensureFileExtension,
  loadWorkspace,
  makeUniqueFileName,
  saveWorkspace,
  validateFileName,
} from '../lib/storage';
import type { CodeFile, EditorSettings, LanguageId, WorkspaceState } from '../types';

export function useWorkspace() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());
  const [justSavedAt, setJustSavedAt] = useState<number | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const activeFile = useMemo(
    () => workspace.files.find((f) => f.id === workspace.activeFileId) ?? workspace.files[0],
    [workspace.files, workspace.activeFileId]
  );

  const hasUnsavedChanges = useMemo(
    () => workspace.files.some((f) => f.content !== f.savedContent),
    [workspace.files]
  );

  const isActiveFileDirty = activeFile ? activeFile.content !== activeFile.savedContent : false;

  // Debounced auto-save draft to localStorage (~400 ms)
  useEffect(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      const ok = saveWorkspace(workspace);
      setStorageWarning(
        ok
          ? null
          : 'Browser storage is full or unavailable. Download important files to avoid losing work.'
      );
    }, 400);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [workspace]);

  // Warn before closing tab if there are un-checkpointed edits
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsavedChanges]);

  // Apply theme class on root element
  useEffect(() => {
    const root = document.documentElement;
    if (workspace.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [workspace.settings.theme]);

  const selectFile = useCallback((fileId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      activeFileId: prev.files.some((f) => f.id === fileId) ? fileId : prev.activeFileId,
    }));
  }, []);

  const selectLanguage = useCallback((language: LanguageId) => {
    setWorkspace((prev) => {
      const matching = prev.files
        .filter((f) => f.language === language)
        .sort((a, b) => b.updatedAt - a.updatedAt);

      if (matching.length > 0) {
        return { ...prev, activeFileId: matching[0].id };
      }

      const newFile = createStarterFile(
        language,
        prev.files.map((f) => f.name)
      );
      return {
        ...prev,
        files: [newFile, ...prev.files],
        activeFileId: newFile.id,
      };
    });
  }, []);

  const updateActiveContent = useCallback((content: string) => {
    setWorkspace((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === prev.activeFileId ? { ...f, content, updatedAt: Date.now() } : f
      ),
    }));
  }, []);

  const saveActiveFile = useCallback(() => {
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        files: prev.files.map((f) =>
          f.id === prev.activeFileId
            ? { ...f, savedContent: f.content, updatedAt: Date.now() }
            : f
        ),
      };
      const ok = saveWorkspace(next);
      setStorageWarning(
        ok
          ? null
          : 'Browser storage is full or unavailable. Download important files to avoid losing work.'
      );
      return next;
    });
    setJustSavedAt(Date.now());
  }, []);

  const createFile = useCallback(
    (nameInput: string, language: LanguageId, initialContent?: string): string | null => {
      const existingNames = workspace.files.map((f) => f.name);
      const trimmed = nameInput.trim();
      const finalName = trimmed
        ? ensureFileExtension(trimmed, language)
        : makeUniqueFileName(LANGUAGE_MAP[language].defaultFileName, existingNames);
      const error = validateFileName(finalName, existingNames);
      if (error) return error;

      const content = initialContent ?? getStarterCode(language);
      const newFile: CodeFile = {
        id: createFileId(),
        name: finalName,
        language,
        content,
        savedContent: content,
        updatedAt: Date.now(),
      };

      setWorkspace((prev) => ({
        ...prev,
        files: [newFile, ...prev.files],
        activeFileId: newFile.id,
      }));
      return null;
    },
    [workspace.files]
  );

  const renameFile = useCallback(
    (fileId: string, rawName: string): string | null => {
      const target = workspace.files.find((f) => f.id === fileId);
      if (!target) return 'File not found.';

      const error = validateFileName(
        rawName,
        workspace.files.map((f) => f.name),
        target.name
      );
      if (error) return error;

      const trimmed = rawName.trim();
      const detectedLang = detectLanguageFromFileName(trimmed) ?? target.language;
      setWorkspace((prev) => ({
        ...prev,
        files: prev.files.map((f) =>
          f.id === fileId ? { ...f, name: trimmed, language: detectedLang, updatedAt: Date.now() } : f
        ),
      }));
      return null;
    },
    [workspace.files]
  );

  const deleteFile = useCallback((fileId: string) => {
    setWorkspace((prev) => {
      const remaining = prev.files.filter((f) => f.id !== fileId);
      if (remaining.length === 0) {
        const fallback = createStarterFile(prev.files[0]?.language ?? 'javascript');
        return { ...prev, files: [fallback], activeFileId: fallback.id };
      }
      const nextActive = prev.activeFileId === fileId ? remaining[0].id : prev.activeFileId;
      return { ...prev, files: remaining, activeFileId: nextActive };
    });
  }, []);

  const resetActiveFile = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      files: prev.files.map((f) => {
        if (f.id !== prev.activeFileId) return f;
        const starter = getStarterCode(f.language);
        return { ...f, content: starter, savedContent: starter, updatedAt: Date.now() };
      }),
    }));
  }, []);

  const loadExample = useCallback(
    (language: LanguageId, code: string, title: string, asNewFile: boolean) => {
      if (!asNewFile) {
        setWorkspace((prev) => {
          const active = prev.files.find((f) => f.id === prev.activeFileId);
          if (active && active.language === language) {
            return {
              ...prev,
              files: prev.files.map((f) =>
                f.id === active.id
                  ? { ...f, content: code, savedContent: code, updatedAt: Date.now() }
                  : f
              ),
            };
          }
          const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          const desired = `${slug || 'example'}${LANGUAGE_MAP[language].extension}`;
          const name = makeUniqueFileName(
            desired,
            prev.files.map((f) => f.name)
          );
          const newFile: CodeFile = {
            id: createFileId(),
            name,
            language,
            content: code,
            savedContent: code,
            updatedAt: Date.now(),
          };
          return { ...prev, files: [newFile, ...prev.files], activeFileId: newFile.id };
        });
        return;
      }

      setWorkspace((prev) => {
        const slug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const desired = `${slug || 'example'}${LANGUAGE_MAP[language].extension}`;
        const name = makeUniqueFileName(
          desired,
          prev.files.map((f) => f.name)
        );
        const newFile: CodeFile = {
          id: createFileId(),
          name,
          language,
          content: code,
          savedContent: code,
          updatedAt: Date.now(),
        };
        return { ...prev, files: [newFile, ...prev.files], activeFileId: newFile.id };
      });
    },
    []
  );

  const importUploadedFile = useCallback((fileName: string, content: string) => {
    setWorkspace((prev) => {
      const detected = detectLanguageFromFileName(fileName) ?? 'javascript';
      const safeName = makeUniqueFileName(
        fileName.replace(/[\\/:*?"<>|]/g, '_'),
        prev.files.map((f) => f.name)
      );
      const newFile: CodeFile = {
        id: createFileId(),
        name: safeName,
        language: detected,
        content,
        savedContent: content,
        updatedAt: Date.now(),
      };
      return { ...prev, files: [newFile, ...prev.files], activeFileId: newFile.id };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<EditorSettings>) => {
    setWorkspace((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const markWelcomeSeen = useCallback(() => {
    setWorkspace((prev) => ({ ...prev, hasSeenWelcome: true }));
  }, []);

  return {
    files: workspace.files,
    activeFile,
    settings: workspace.settings,
    hasSeenWelcome: workspace.hasSeenWelcome,
    hasUnsavedChanges,
    isActiveFileDirty,
    justSavedAt,
    storageWarning,
    dismissStorageWarning: () => setStorageWarning(null),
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
  };
}
