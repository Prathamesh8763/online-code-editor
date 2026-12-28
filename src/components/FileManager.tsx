import {
  Check,
  Download,
  FilePlus2,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_MAP, LANGUAGES } from '../data/languages';
import { MAX_UPLOAD_BYTES } from '../lib/storage';
import type { CodeFile, LanguageId } from '../types';

const LANG_BADGE_CLASSES: Record<LanguageId, string> = {
  html: 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
  css: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300',
  javascript: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  python: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  sql: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
  java: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300',
  c: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  cpp: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};

interface FileManagerProps {
  open: boolean;
  files: CodeFile[];
  activeFileId: string;
  activeLanguage: LanguageId;
  showNewFileForm: boolean;
  onCloseNewFileForm: () => void;
  onOpenNewFileForm: () => void;
  onSelectFile: (fileId: string) => void;
  onCreateFile: (name: string, language: LanguageId) => string | null;
  onRenameFile: (fileId: string, name: string) => string | null;
  onRequestDelete: (file: CodeFile) => void;
  onUploadFile: (name: string, content: string) => void;
  onDownloadFile: (file: CodeFile) => void;
  onCloseMobile: () => void;
}

export function FileManager({
  open,
  files,
  activeFileId,
  activeLanguage,
  showNewFileForm,
  onCloseNewFileForm,
  onOpenNewFileForm,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onRequestDelete,
  onUploadFile,
  onDownloadFile,
  onCloseMobile,
}: FileManagerProps) {
  const [newName, setNewName] = useState('');
  const [newLang, setNewLang] = useState<LanguageId>(activeLanguage);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadRef = useRef<HTMLInputElement | null>(null);
  const newNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (showNewFileForm) {
      setNewLang(activeLanguage);
      setNewName('');
      setCreateError(null);
      window.setTimeout(() => newNameInputRef.current?.focus(), 0);
    }
  }, [showNewFileForm, activeLanguage]);

  if (!open) return null;

  const submitNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onCreateFile(newName, newLang);
    if (err) {
      setCreateError(err);
      return;
    }
    setCreateError(null);
    setNewName('');
    onCloseNewFileForm();
    onCloseMobile();
  };

  const startRename = (file: CodeFile) => {
    setEditingId(file.id);
    setRenameDraft(file.name);
    setRenameError(null);
  };

  const submitRename = (fileId: string) => {
    const err = onRenameFile(fileId, renameDraft);
    if (err) {
      setRenameError(err);
      return;
    }
    setEditingId(null);
    setRenameError(null);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('File is too large (max 512 KB). Please choose a smaller code file.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (reader.result.includes('\u0000')) {
          setUploadError('This file looks like a binary file. Please upload a plain text code file.');
          return;
        }
        onUploadFile(file.name, reader.result);
        onCloseMobile();
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read that file. Please try again.');
    };
    reader.readAsText(file);
  };

  return (
    <aside
      aria-label="Project files"
      className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Files ({files.length})
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenNewFileForm}
            title="New file"
            aria-label="New file"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            title="Upload a code file from your computer"
            aria-label="Upload file"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <input
            ref={uploadRef}
            type="file"
            accept=".html,.htm,.css,.js,.mjs,.py,.sql,.java,.c,.h,.cpp,.cc,.hpp,.txt"
            onChange={handleFileInput}
            className="hidden"
          />
          <button
            type="button"
            onClick={onCloseMobile}
            title="Close files sidebar"
            aria-label="Close files sidebar"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white md:hidden"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex items-start justify-between gap-2 border-b border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            aria-label="Dismiss upload error"
            className="shrink-0 hover:text-rose-900 dark:hover:text-rose-100"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Inline New File Form */}
      {showNewFileForm && (
        <form
          onSubmit={submitNewFile}
          className="space-y-2 border-b border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Create new file
            </span>
            <button
              type="button"
              onClick={onCloseNewFileForm}
              aria-label="Cancel new file"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <select
            value={newLang}
            onChange={(e) => setNewLang(e.target.value as LanguageId)}
            aria-label="New file language"
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} ({lang.extension})
              </option>
            ))}
          </select>
          <input
            ref={newNameInputRef}
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              setCreateError(null);
            }}
            placeholder={`e.g. ${LANGUAGE_MAP[newLang].defaultFileName}`}
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {createError && <p className="text-[11px] text-rose-600 dark:text-rose-400">{createError}</p>}
          <button
            type="submit"
            className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
          >
            Create file
          </button>
        </form>
      )}

      {/* File List */}
      <ul className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {files.map((file) => {
          const isActive = file.id === activeFileId;
          const isDirty = file.content !== file.savedContent;
          const meta = LANGUAGE_MAP[file.language];

          if (editingId === file.id) {
            return (
              <li key={file.id} className="rounded-lg bg-white p-1.5 shadow-sm dark:bg-slate-800">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    value={renameDraft}
                    onChange={(e) => {
                      setRenameDraft(e.target.value);
                      setRenameError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitRename(file.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    aria-label="Rename file"
                    className="min-w-0 flex-1 rounded border border-indigo-500 bg-white px-1.5 py-1 text-xs text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => submitRename(file.id)}
                    aria-label="Confirm rename"
                    className="rounded p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    aria-label="Cancel rename"
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {renameError && (
                  <p className="mt-1 px-1 text-[11px] text-rose-600 dark:text-rose-400">{renameError}</p>
                )}
              </li>
            );
          }

          return (
            <li
              key={file.id}
              className={`group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-sm ${
                isActive
                  ? 'bg-indigo-100/80 text-indigo-950 dark:bg-indigo-950/70 dark:text-indigo-100'
                  : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  onSelectFile(file.id);
                  onCloseMobile();
                }}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${LANG_BADGE_CLASSES[file.language]}`}
                >
                  {meta.shortLabel}
                </span>
                <span className={`truncate text-xs ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {file.name}
                </span>
                {isDirty && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
                    title="Unsaved checkpoint changes"
                  />
                )}
              </button>

              <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                <button
                  type="button"
                  onClick={() => startRename(file)}
                  title="Rename file"
                  aria-label={`Rename ${file.name}`}
                  className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onDownloadFile(file)}
                  title="Download file"
                  aria-label={`Download ${file.name}`}
                  className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <Download className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDelete(file)}
                  title="Delete file"
                  aria-label={`Delete ${file.name}`}
                  className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>Auto-saved locally</span>
        <span className="font-semibold text-neutral-700 dark:text-neutral-300">CodeKarle</span>
      </div>
    </aside>
  );
}
