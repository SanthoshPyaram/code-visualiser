import React, { useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { tags as t } from '@lezer/highlight';
import { EditorView } from '@codemirror/view';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Boxes,
  Check,
  ChevronDown,
  ChevronRight,
  FileCode2,
  FilePlus2,
  Folder,
  FolderOpen,
  FolderPlus,
  Keyboard,
  Lock,
  Package,
  Play,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Star,
  Terminal,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { PACKAGE_PRESETS, type PackageProjectFile } from '../data/packagePresets';
import { compileJavaProject, type AccessModifier, type ClassIR } from '../engine/javaAst';
import { executeJavaProject } from '../engine/javaInterpreter';
import type { CompileRunResult } from '../types/visualizer';
import type { DirHandle, SaveCodeResult, SavePackageProjectResult } from '../utils/fileSystemVault';
import { compileErrorsField, setCompileErrorsEffect, type ThemeMode } from './CodeEditorPanel';

const STORAGE_KEY_FILES = 'packages_lab_files_v1';
const STORAGE_KEY_ACTIVE = 'packages_lab_active_v1';
const STORAGE_KEY_ENTRY = 'packages_lab_entry_v1';
const STORAGE_KEY_PRESET = 'packages_lab_preset_v1';

const lightJavaHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword], color: '#7C3AED', fontWeight: '600' },
  { tag: [t.typeName, t.className, t.standard(t.typeName)], color: '#0284C7', fontWeight: '600' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#2563EB', fontWeight: '600' },
  { tag: [t.string, t.character], color: '#047857' },
  { tag: [t.number, t.integer, t.float], color: '#B45309', fontWeight: '600' },
  { tag: [t.bool, t.null], color: '#DC2626', fontWeight: '600' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#64748B', fontStyle: 'italic' },
  { tag: [t.variableName, t.propertyName], color: '#0F172A' },
  { tag: [t.operator, t.punctuation, t.brace, t.bracket, t.paren], color: '#334155' },
]);

const lightThemeExt = EditorView.theme(
  {
    '&': { backgroundColor: '#FFFFFF', color: '#0F172A', height: '100%', fontSize: '13.5px' },
    '.cm-content': { padding: '12px 0' },
    '.cm-gutters': { backgroundColor: '#F7FAFF', color: '#64748B', borderRight: '1px solid #DCE5F5', minWidth: '44px' },
    '.cm-scroller': { overflow: 'auto', fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace", lineHeight: '1.6' },
  },
  { dark: false }
);

const darkThemeExt = EditorView.theme(
  {
    '&': { backgroundColor: '#0A101E', color: '#E2E8F0', height: '100%', fontSize: '13.5px' },
    '.cm-content': { padding: '12px 0' },
    '.cm-gutters': { backgroundColor: '#0F172A', color: '#64748B', borderRight: '1px solid #1E2B45', minWidth: '44px' },
    '.cm-scroller': { overflow: 'auto', fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace", lineHeight: '1.6' },
  },
  { dark: true }
);

function normalizePackageFolder(raw: string): string {
  return raw
    .trim()
    .replace(/\\/g, '/')
    .replace(/\.+/g, '/')
    .split('/')
    .map((s) => s.trim().replace(/[^A-Za-z0-9_]/g, ''))
    .filter(Boolean)
    .join('/');
}

function folderToPackageName(folderPath: string): string {
  return folderPath
    .split('/')
    .filter(Boolean)
    .join('.');
}

function getFolderOfPath(filePath: string): string {
  const parts = filePath.split('/');
  parts.pop();
  return parts.join('/');
}

function getFileBaseName(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] ?? filePath;
}

function buildJavaTemplate(folderPath: string, className: string, isMain = false): string {
  const pkg = folderToPackageName(folderPath);
  const pkgHeader = pkg ? `package ${pkg};\n\n` : '';
  if (isMain) {
    return `${pkgHeader}public class ${className} {
    public static void main(String[] args) {
        System.out.println("Running from ${pkg || 'default package'}!");
    }
}
`;
  }
  return `${pkgHeader}public class ${className} {
    public String info = "${className} in ${pkg || 'default'}";

    public void greet() {
        System.out.println("Hello from " + info);
    }
}
`;
}

function accessBadgeMeta(access: AccessModifier) {
  switch (access) {
    case 'public':
      return { symbol: '+', label: 'public', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' };
    case 'protected':
      return { symbol: '#', label: 'protected', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' };
    case 'private':
      return { symbol: '-', label: 'private', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' };
    default:
      return { symbol: '~', label: 'default', color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10 border-sky-500/30' };
  }
}

export interface PackagesLabPageProps {
  theme: ThemeMode;
  maxDepth: number;
  onBack: () => void;
  saveFolderName?: string;
  onChooseSaveFolder: () => Promise<DirHandle | null>;
  onSaveSinglePackageFile: (relativePath: string, code: string) => Promise<SaveCodeResult>;
  onSavePackageProject: (files: Array<{ path: string; code: string }>) => Promise<SavePackageProjectResult>;
}

export const PackagesLabPage: React.FC<PackagesLabPageProps> = ({
  theme,
  maxDepth,
  onBack,
  saveFolderName,
  onChooseSaveFolder,
  onSaveSinglePackageFile,
  onSavePackageProject,
}) => {
  const isLight = theme === 'light';
  const defaultPreset = PACKAGE_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_PRESET) ?? defaultPreset.id;
    } catch {
      return defaultPreset.id;
    }
  });

  const [files, setFiles] = useState<PackageProjectFile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FILES);
      if (saved) {
        const parsed = JSON.parse(saved) as PackageProjectFile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to default preset
    }
    return defaultPreset.files.map((f) => ({ ...f }));
  });

  const [emptyFolders, setEmptyFolders] = useState<string[]>([]);
  const [activeFilePath, setActiveFilePath] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (saved && files.some((f) => f.path === saved)) return saved;
    } catch {
      // ignore
    }
    return files[0]?.path ?? defaultPreset.entryFilePath;
  });
  const [entryFilePath, setEntryFilePath] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ENTRY);
      if (saved && files.some((f) => f.path === saved)) return saved;
    } catch {
      // ignore
    }
    const withMain = files.find((f) => /\bvoid\s+main\s*\(/.test(f.code));
    return withMain?.path ?? files[0]?.path ?? defaultPreset.entryFilePath;
  });

  const [openTabs, setOpenTabs] = useState<string[]>(() => files.map((f) => f.path));
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [stdinInput, setStdinInput] = useState<string>('');
  const [runResult, setRunResult] = useState<CompileRunResult | null>(null);
  const [rightTab, setRightTab] = useState<'console' | 'architecture'>('console');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Inline modal / creator states
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderInput, setNewFolderInput] = useState('');
  const [creatingFileInFolder, setCreatingFileInFolder] = useState<string | null>(null);
  const [newFileInput, setNewFileInput] = useState('');
  const [newFileIsMain, setNewFileIsMain] = useState(false);
  const [creatorError, setCreatorError] = useState<string | null>(null);

  // Sync localStorage state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
      localStorage.setItem(STORAGE_KEY_ACTIVE, activeFilePath);
      localStorage.setItem(STORAGE_KEY_ENTRY, entryFilePath);
      localStorage.setItem(STORAGE_KEY_PRESET, activePresetId);
    } catch {
      // ignore storage quota errors
    }
  }, [files, activeFilePath, entryFilePath, activePresetId]);

  const activeFile = useMemo(
    () => files.find((f) => f.path === activeFilePath) ?? files[0],
    [files, activeFilePath]
  );

  // Live package compiler inspection for Architecture Map + Package warnings
  const liveCompiled = useMemo(
    () => compileJavaProject(files, entryFilePath),
    [files, entryFilePath]
  );

  // Build folder tree groups
  const folderGroups = useMemo(() => {
    const map = new Map<string, PackageProjectFile[]>();
    for (const f of files) {
      const dir = getFolderOfPath(f.path);
      if (!map.has(dir)) map.set(dir, []);
      map.get(dir)!.push(f);
    }
    for (const ef of emptyFolders) {
      if (!map.has(ef)) map.set(ef, []);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [files, emptyFolders]);

  // Unique compiled classes for Architecture Map grouped by package
  const packageArchitecture = useMemo(() => {
    const unique = Array.from(new Set(Object.values(liveCompiled.classes))).filter(
      (c) => !c.name.startsWith('__Anon_') && c.name !== '__Entry'
    );
    const byPkg = new Map<string, ClassIR[]>();
    for (const cls of unique) {
      const pkgKey = cls.packageName || '(default package)';
      if (!byPkg.has(pkgKey)) byPkg.set(pkgKey, []);
      byPkg.get(pkgKey)!.push(cls);
    }
    return Array.from(byPkg.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [liveCompiled]);

  const editorViewRef = useRef<EditorView | null>(null);

  const extensions = useMemo(() => {
    const base = [java(), isLight ? lightThemeExt : darkThemeExt, compileErrorsField];
    if (isLight) base.push(syntaxHighlighting(lightJavaHighlight));
    else base.push(oneDark);
    return base;
  }, [isLight]);

  // Only surface file errors after compilation/running (`Run Packages Project`), never while typing
  const activeFileErrors = useMemo(() => {
    const all = runResult?.errors ?? [];
    if (!activeFile) return all;
    return all.filter((e) => !e.file || e.file === activeFile.path);
  }, [runResult, activeFile]);

  useEffect(() => {
    const view = editorViewRef.current;
    if (!view) return;
    view.dispatch({
      effects: setCompileErrorsEffect.of({
        errors: activeFileErrors,
        theme: isLight ? 'light' : 'dark',
      }),
    });
  }, [activeFileErrors, isLight, activeFile?.path]);

  const activePreset = useMemo(
    () => PACKAGE_PRESETS.find((p) => p.id === activePresetId),
    [activePresetId]
  );

  const loadPreset = (presetId: string) => {
    const p = PACKAGE_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    const cloned = p.files.map((f) => ({ ...f }));
    setActivePresetId(p.id);
    setFiles(cloned);
    setEmptyFolders([]);
    setOpenTabs(cloned.map((f) => f.path));
    setActiveFilePath(p.entryFilePath);
    setEntryFilePath(p.entryFilePath);
    setRunResult(null);
    setRightTab('console');
  };

  const handleResetEmptyProject = () => {
    const starter: PackageProjectFile[] = [
      { path: 'utils/Helper.java', code: buildJavaTemplate('utils', 'Helper', false) },
      {
        path: 'app/Main.java',
        code: `package app;\n\nimport utils.Helper;\n\npublic class Main {\n    public static void main(String[] args) {\n        Helper h = new Helper();\n        h.greet();\n    }\n}\n`,
      },
    ];
    setActivePresetId('custom');
    setFiles(starter);
    setEmptyFolders([]);
    setOpenTabs(starter.map((f) => f.path));
    setActiveFilePath('app/Main.java');
    setEntryFilePath('app/Main.java');
    setRunResult(null);
  };

  const handleOpenFile = (path: string) => {
    setActiveFilePath(path);
    if (!openTabs.includes(path)) {
      setOpenTabs((prev) => [...prev, path]);
    }
  };

  const handleCloseTab = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    if (openTabs.length <= 1) return;
    const nextTabs = openTabs.filter((tPath) => tPath !== path);
    setOpenTabs(nextTabs);
    if (activeFilePath === path) {
      setActiveFilePath(nextTabs[nextTabs.length - 1]);
    }
  };

  const handleUpdateActiveCode = (newCode: string) => {
    if (!activeFile) return;
    setFiles((prev) => prev.map((f) => (f.path === activeFile.path ? { ...f, code: newCode } : f)));
  };

  const handleConfirmNewFolder = () => {
    const norm = normalizePackageFolder(newFolderInput);
    if (!norm) {
      setCreatorError('Enter a valid package name (e.g. com.bank or models).');
      return;
    }
    setEmptyFolders((prev) => (prev.includes(norm) ? prev : [...prev, norm]));
    setCollapsedFolders((prev) => ({ ...prev, [norm]: false }));
    setCreatingFolder(false);
    setNewFolderInput('');
    setCreatorError(null);
  };

  const handleStartNewFile = (folderPath: string) => {
    setCreatingFileInFolder(folderPath);
    setNewFileInput('');
    setNewFileIsMain(false);
    setCreatorError(null);
  };

  const handleConfirmNewFile = () => {
    if (creatingFileInFolder === null) return;
    const rawName = newFileInput.trim().replace(/\.java$/i, '').replace(/[^A-Za-z0-9_]/g, '');
    if (!rawName) {
      setCreatorError('Enter a valid Java class name (e.g. Student).');
      return;
    }
    const clsName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    const relPath = creatingFileInFolder ? `${creatingFileInFolder}/${clsName}.java` : `${clsName}.java`;
    if (files.some((f) => f.path.toLowerCase() === relPath.toLowerCase())) {
      setCreatorError(`File "${relPath}" already exists.`);
      return;
    }
    const newCode = buildJavaTemplate(creatingFileInFolder, clsName, newFileIsMain);
    setFiles((prev) => [...prev, { path: relPath, code: newCode }]);
    setEmptyFolders((prev) => prev.filter((ef) => ef !== creatingFileInFolder));
    setOpenTabs((prev) => [...prev, relPath]);
    setActiveFilePath(relPath);
    if (newFileIsMain) setEntryFilePath(relPath);
    setCreatingFileInFolder(null);
    setNewFileInput('');
    setCreatorError(null);
  };

  const handleDeleteFile = (e: React.MouseEvent, targetPath: string) => {
    e.stopPropagation();
    if (files.length <= 1) return;
    const remaining = files.filter((f) => f.path !== targetPath);
    setFiles(remaining);
    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== targetPath);
      return next.length > 0 ? next : [remaining[0].path];
    });
    if (activeFilePath === targetPath) {
      setActiveFilePath(remaining[0].path);
    }
    if (entryFilePath === targetPath) {
      setEntryFilePath(remaining[0].path);
    }
  };

  const handleRunProject = () => {
    const res = executeJavaProject(files, {
      mode: 'fast',
      maxDepth,
      stdinInput,
      entryFilePath,
    });
    setRunResult(res);
    setRightTab('console');
  };

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 4000);
  };

  const handleSaveCurrentFile = async () => {
    if (!activeFile) return;
    const res = await onSaveSinglePackageFile(activeFile.path, activeFile.code);
    if (res.ok) {
      showToast(
        res.mode === 'folder'
          ? `Saved ${res.fileName} into "${res.folderName}"`
          : `Downloaded ${res.fileName}`
      );
    }
  };

  const handleSaveEntireProject = async () => {
    const res = await onSavePackageProject(files);
    if (res.ok) {
      showToast(
        res.mode === 'folder'
          ? `Saved all ${res.savedCount} package files & folders into "${res.folderName}"!`
          : `Downloaded ${res.savedCount} package files!`
      );
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#EFF4FF] text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      {/* Top IDE Banner & Presets + Shared Own-Code Folder Sync */}
      <div className="px-4 py-2.5 bg-white border-b border-[#DCE5F5] dark:bg-[#0F172A] dark:border-[#1E2B45] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Studio
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center shadow-sm">
              <Package className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  Java Packages & Access Lab
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-[10px] font-bold uppercase tracking-wide">
                  Multi-File JDoodle IDE
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Create folders & packages, test <code className="font-mono text-indigo-600 dark:text-indigo-300">import</code> &amp; 4 access levels, and sync directly to your Own Code folder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200 dark:border-slate-700/70 flex-wrap">
            {PACKAGE_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => loadPreset(p.id)}
                title={p.summary}
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  activePresetId === p.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {p.title}
              </button>
            ))}
            <button
              onClick={handleResetEmptyProject}
              className="px-2 py-1 rounded text-[11px] font-semibold text-emerald-700 hover:bg-white dark:text-emerald-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Start a fresh two-package scratch project"
            >
              + Blank Project
            </button>
          </div>
        </div>

        {/* Own-Code Folder Sync & Save Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {saveToast && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
              <Check className="w-3.5 h-3.5" /> {saveToast}
            </span>
          )}
          <button
            onClick={onChooseSaveFolder}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/30 transition-colors cursor-pointer"
            title="Select the same Own Code practice folder where package subfolders will be saved"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            {saveFolderName ? `Own Code Folder: ${saveFolderName}` : 'Choose Own Code Folder'}
          </button>
          <button
            onClick={handleSaveCurrentFile}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title="Save active .java file into its matching package subfolder inside your chosen folder"
          >
            <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            Save File
          </button>
          <button
            onClick={handleSaveEntireProject}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors cursor-pointer"
            title="Write every package folder and .java file in this project straight into your Own Code folder"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            Save All Packages ({files.length})
          </button>
        </div>
      </div>

      {/* Active Lesson Concept Callout */}
      {activePreset && (
        <div className="px-4 py-1.5 bg-indigo-50/80 dark:bg-indigo-950/30 border-b border-indigo-200/70 dark:border-indigo-900/50 flex items-center justify-between gap-4 text-[11px]">
          <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="font-bold">{activePreset.badge}:</span>
            <span>{activePreset.summary}</span>
          </div>
          <span className="text-indigo-700 dark:text-indigo-300 font-medium hidden lg:inline">
            Tip: {activePreset.conceptTip}
          </span>
        </div>
      )}

      {/* Main 3-Pane JDoodle Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANE: Package & File Explorer + Access Modifier Matrix */}
        <div className="w-full lg:w-[290px] xl:w-[310px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden max-h-[34vh] lg:max-h-none">
          <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-indigo-500" /> Packages Explorer
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setCreatingFolder((v) => !v);
                  setCreatingFileInFolder(null);
                  setCreatorError(null);
                }}
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 cursor-pointer"
                title="Create a new Java package folder (e.g. com.bank)"
              >
                <FolderPlus className="w-3 h-3" /> Pkg
              </button>
              <button
                onClick={() => handleStartNewFile(getFolderOfPath(activeFile?.path ?? ''))}
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 cursor-pointer"
                title="Create a new .java class inside selected package"
              >
                <FilePlus2 className="w-3 h-3" /> File
              </button>
            </div>
          </div>

          {/* Inline Create Package Form */}
          {creatingFolder && (
            <div className="p-2.5 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-200 dark:border-indigo-800/60 space-y-1.5">
              <label className="text-[11px] font-bold text-indigo-800 dark:text-indigo-200 block">
                New Package Folder (e.g. <code>com.bank</code> or <code>models</code>)
              </label>
              <div className="flex items-center gap-1">
                <input
                  value={newFolderInput}
                  onChange={(e) => setNewFolderInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleConfirmNewFolder()}
                  placeholder="com.demo.service"
                  autoFocus
                  className="flex-1 px-2 py-1 rounded text-xs font-mono bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 focus:outline-none"
                />
                <button
                  onClick={handleConfirmNewFolder}
                  className="px-2 py-1 rounded bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 cursor-pointer"
                >
                  Add
                </button>
                <button
                  onClick={() => setCreatingFolder(false)}
                  className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {creatorError && <p className="text-[10px] text-rose-600 dark:text-rose-400">{creatorError}</p>}
            </div>
          )}

          {/* Inline Create Java File Form */}
          {creatingFileInFolder !== null && (
            <div className="p-2.5 bg-emerald-50/70 dark:bg-emerald-950/30 border-b border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
              <label className="text-[11px] font-bold text-emerald-800 dark:text-emerald-200 block">
                New Class in{' '}
                <code className="underline">{creatingFileInFolder || '(default)'}</code>
              </label>
              <div className="flex items-center gap-1">
                <input
                  value={newFileInput}
                  onChange={(e) => setNewFileInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleConfirmNewFile()}
                  placeholder="AccountService"
                  autoFocus
                  className="flex-1 px-2 py-1 rounded text-xs font-mono bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 focus:outline-none"
                />
                <button
                  onClick={handleConfirmNewFile}
                  className="px-2 py-1 rounded bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 cursor-pointer"
                >
                  Create
                </button>
                <button
                  onClick={() => setCreatingFileInFolder(null)}
                  className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newFileIsMain}
                  onChange={(e) => setNewFileIsMain(e.target.checked)}
                />
                Include <code className="font-mono">public static void main</code>
              </label>
              {creatorError && <p className="text-[10px] text-rose-600 dark:text-rose-400">{creatorError}</p>}
            </div>
          )}

          {/* Folder Tree List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {folderGroups.map(([folderPath, groupFiles]) => {
              const isCollapsed = Boolean(collapsedFolders[folderPath]);
              const pkgDisplay = folderToPackageName(folderPath) || '(default package)';
              return (
                <div key={folderPath || '__root'} className="rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                  <div className="flex items-center justify-between px-2 py-1.5 bg-slate-50 dark:bg-slate-800/60">
                    <button
                      onClick={() =>
                        setCollapsedFolders((prev) => ({ ...prev, [folderPath]: !prev[folderPath] }))
                      }
                      className="flex items-center gap-1.5 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 truncate">
                        {pkgDisplay}
                      </span>
                    </button>
                    <button
                      onClick={() => handleStartNewFile(folderPath)}
                      className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-pointer"
                      title={`Add .java class to ${pkgDisplay}`}
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!isCollapsed && (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {groupFiles.length === 0 ? (
                        <div className="px-3 py-1.5 text-[11px] italic text-slate-400">
                          Empty package — click + to add a class
                        </div>
                      ) : (
                        groupFiles.map((f) => {
                          const isActive = activeFile?.path === f.path;
                          const isEntry = entryFilePath === f.path;
                          const hasError = runResult?.errors.some((e) => e.file === f.path);
                          const hasMainMethod = /\bvoid\s+main\s*\(/.test(f.code);
                          return (
                            <div
                              key={f.path}
                              onClick={() => handleOpenFile(f.path)}
                              className={`group flex items-center justify-between px-2.5 py-1.5 cursor-pointer transition-colors ${
                                isActive
                                  ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <FileCode2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    hasError
                                      ? 'text-rose-500'
                                      : isActive
                                      ? 'text-indigo-600 dark:text-indigo-400'
                                      : 'text-sky-600 dark:text-sky-400'
                                  }`}
                                />
                                <span className="text-xs font-mono truncate">{getFileBaseName(f.path)}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {hasMainMethod && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEntryFilePath(f.path);
                                    }}
                                    title={isEntry ? 'Entry runner (main)' : 'Set as entry runner file'}
                                    className={`px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 cursor-pointer ${
                                      isEntry
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    <Star className="w-2.5 h-2.5" />
                                    main
                                  </button>
                                )}
                                {files.length > 1 && (
                                  <button
                                    onClick={(e) => handleDeleteFile(e, f.path)}
                                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-100 text-rose-500 dark:hover:bg-rose-900/40 transition-opacity cursor-pointer"
                                    title="Delete file"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Access Modifier Quick Cheatsheet */}
          <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/95">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-500" /> Access Visibility Cheat Table
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="text-left py-1 pr-1">Modifier</th>
                    <th className="text-center py-1 px-1">Class</th>
                    <th className="text-center py-1 px-1">Pkg</th>
                    <th className="text-center py-1 px-1">Sub</th>
                    <th className="text-center py-1 pl-1">All</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono">
                  {[
                    { m: 'public', vals: [true, true, true, true], cls: 'text-emerald-600 dark:text-emerald-400' },
                    { m: 'protected', vals: [true, true, true, false], cls: 'text-amber-600 dark:text-amber-400' },
                    { m: 'default', vals: [true, true, false, false], cls: 'text-sky-600 dark:text-sky-400' },
                    { m: 'private', vals: [true, false, false, false], cls: 'text-rose-600 dark:text-rose-400' },
                  ].map((row) => (
                    <tr key={row.m}>
                      <td className={`py-1 pr-1 font-bold ${row.cls}`}>{row.m}</td>
                      {row.vals.map((ok, i) => (
                        <td key={i} className="text-center py-1">
                          <span className={ok ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-300 dark:text-slate-600'}>
                            {ok ? '✓' : '✕'}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* CENTER PANE: Multi-Tab CodeMirror Editor */}
        <div className="flex-1 flex flex-col min-w-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Open File Tabs & Run Controls */}
          <div className="px-2 pt-1.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 overflow-x-auto pb-1.5">
              {openTabs
                .filter((tp) => files.some((f) => f.path === tp))
                .map((tabPath) => {
                  const isActive = activeFile?.path === tabPath;
                  return (
                    <div
                      key={tabPath}
                      onClick={() => setActiveFilePath(tabPath)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-t-md text-xs font-mono cursor-pointer border transition-colors shrink-0 ${
                        isActive
                          ? 'bg-white text-indigo-700 border-slate-300 dark:bg-[#0B1120] dark:text-indigo-300 dark:border-slate-700 font-bold'
                          : 'bg-slate-200/70 text-slate-600 border-transparent hover:bg-white/70 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{tabPath}</span>
                      {openTabs.length > 1 && (
                        <button
                          onClick={(e) => handleCloseTab(e, tabPath)}
                          className="p-0.5 rounded hover:bg-slate-300/60 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
              {activePreset && (
                <button
                  onClick={() => loadPreset(activePreset.id)}
                  className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700 cursor-pointer"
                  title="Restore preset files"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
              <button
                onClick={handleRunProject}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Run Packages Project
              </button>
            </div>
          </div>

          {/* Current File Package Strip */}
          {activeFile && (
            <div className="px-3 py-1 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2 font-mono">
                <span>File: <strong className="text-slate-700 dark:text-slate-200">{activeFile.path}</strong></span>
                <span>•</span>
                <span>
                  Expected Header:{' '}
                  <code className="text-indigo-600 dark:text-indigo-300 font-semibold">
                    {folderToPackageName(getFolderOfPath(activeFile.path))
                      ? `package ${folderToPackageName(getFolderOfPath(activeFile.path))};`
                      : '(no package header)'}
                  </code>
                </span>
              </div>
              {activeFileErrors.length > 0 && (
                <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {activeFileErrors.length} error{activeFileErrors.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}

          {/* CodeMirror Canvas */}
          <div className="flex-1 overflow-hidden">
            {activeFile && (
              <CodeMirror
                value={activeFile.code}
                height="100%"
                theme="none"
                className="h-full"
                extensions={extensions}
                onChange={handleUpdateActiveCode}
                onCreateEditor={(view) => {
                  editorViewRef.current = view;
                }}
                basicSetup={{
                  lineNumbers: true,
                  highlightActiveLineGutter: true,
                  foldGutter: true,
                  autocompletion: true,
                  bracketMatching: true,
                  closeBrackets: true,
                  indentOnInput: true,
                }}
              />
            )}
          </div>
        </div>

        {/* RIGHT PANE: Stdin + Terminal Console / Package Dependency Architecture */}
        <div className="w-full lg:w-[370px] xl:w-[410px] shrink-0 bg-white dark:bg-slate-900 flex flex-col overflow-hidden max-h-[40vh] lg:max-h-none">
          {/* Stdin Box */}
          <div className="border-b border-slate-200 dark:border-slate-800">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-amber-500" /> Stdin Input (Optional)
              </span>
              <span className="text-[10px] text-slate-400">Used by Scanner</span>
            </div>
            <textarea
              value={stdinInput}
              onChange={(e) => setStdinInput(e.target.value)}
              placeholder="Optional input lines passed to Scanner(System.in)..."
              className="w-full h-16 p-2.5 text-xs font-mono bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-200 resize-none focus:outline-none"
            />
          </div>

          {/* Console / Architecture Toggle Tabs */}
          <div className="px-2 pt-1.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
            <button
              onClick={() => setRightTab('console')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-md text-xs font-bold transition-colors cursor-pointer ${
                rightTab === 'console'
                  ? 'bg-white text-indigo-700 border border-b-0 border-slate-200 dark:bg-slate-950 dark:text-indigo-300 dark:border-slate-800'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" /> Console Output
            </button>
            <button
              onClick={() => setRightTab('architecture')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-md text-xs font-bold transition-colors cursor-pointer ${
                rightTab === 'architecture'
                  ? 'bg-white text-indigo-700 border border-b-0 border-slate-200 dark:bg-slate-950 dark:text-indigo-300 dark:border-slate-800'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Live Package Map ({packageArchitecture.length})
            </button>
          </div>

          {/* Right Pane Content */}
          <div className="flex-1 overflow-y-auto p-3 bg-slate-50/40 dark:bg-slate-950">
            {rightTab === 'console' ? (
              !runResult ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 text-slate-400 dark:text-slate-500 space-y-2">
                  <Terminal className="w-8 h-8 opacity-40" />
                  <p className="text-xs font-semibold">Click &ldquo;Run Packages Project&rdquo; to compile &amp; run all files</p>
                  <p className="text-[11px] leading-relaxed">
                    Verifies <code className="font-mono">package</code> folder matches, resolves{' '}
                    <code className="font-mono">import</code> statements, and enforces{' '}
                    <code className="font-mono">public / protected / default / private</code> rules.
                  </p>
                </div>
              ) : !runResult.success ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Compilation / Access Error ({runResult.errors.length})
                  </div>
                  {runResult.errors.map((err, i) => (
                    <div
                      key={i}
                      onClick={() => err.file && handleOpenFile(err.file)}
                      className={`p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-xs font-mono text-rose-800 dark:text-rose-200 space-y-1 ${
                        err.file ? 'cursor-pointer hover:border-rose-400' : ''
                      }`}
                    >
                      {err.file && (
                        <div className="text-[10px] font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400 underline">
                          {err.file} : Line {err.line}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap leading-relaxed">{err.message}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-[11px] text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Compiled {files.length} files cleanly
                    </span>
                    <span className="font-mono">
                      {runResult.executionTimeMs}ms • {runResult.totalCalls} calls
                    </span>
                  </div>

                  <pre className="p-3 rounded-xl bg-slate-900 text-emerald-300 dark:bg-black/70 border border-slate-800 font-mono text-xs leading-relaxed whitespace-pre-wrap min-h-[140px]">
                    {runResult.consoleOutput || '(Program finished with no System.out output)'}
                  </pre>

                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                    Entry point executed: <code className="font-mono font-bold text-indigo-600 dark:text-indigo-300">{entryFilePath}</code>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-3">
                {packageArchitecture.map(([pkgName, pkgClasses]) => (
                  <div
                    key={pkgName}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                  >
                    <div className="px-3 py-2 bg-indigo-50/70 dark:bg-indigo-950/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> package {pkgName}
                      </span>
                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                        {pkgClasses.length} type{pkgClasses.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-2.5">
                      {pkgClasses.map((cls) => (
                        <div
                          key={cls.fqn ?? cls.name}
                          onClick={() => cls.sourceFile && handleOpenFile(cls.sourceFile)}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-indigo-400 transition-colors cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {cls.access === 'public' ? (
                                <Unlock className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Lock className="w-3 h-3 text-sky-500" />
                              )}
                              <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                                {cls.isInterface ? 'interface ' : cls.isAbstract ? 'abstract ' : ''}
                                {cls.name}
                              </span>
                            </div>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${
                                cls.access === 'public'
                                  ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300'
                                  : 'bg-sky-500/10 text-sky-700 border-sky-500/30 dark:text-sky-300'
                              }`}
                            >
                              {cls.access}
                            </span>
                          </div>

                          {(cls.superClass || cls.interfaces.length > 0) && (
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {cls.superClass && <span>extends {cls.superClass} </span>}
                              {cls.interfaces.length > 0 && <span>implements {cls.interfaces.join(', ')}</span>}
                            </div>
                          )}

                          {cls.imports && cls.imports.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {cls.imports.map((imp, idx) => (
                                <span
                                  key={idx}
                                  className="px-1.5 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-[10px] font-mono text-violet-700 dark:text-violet-300"
                                >
                                  import {imp.path}
                                  {imp.wildcard ? '.*' : ''}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="space-y-0.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                            {cls.fields.map((f, idx) => {
                              const meta = accessBadgeMeta(f.access);
                              return (
                                <div key={`f-${idx}`} className="text-[10px] font-mono flex items-center gap-1.5">
                                  <span className={`font-bold ${meta.color}`}>{meta.symbol}</span>
                                  <span className="text-slate-600 dark:text-slate-300">
                                    {f.isStatic ? 'static ' : ''}
                                    {f.type} {f.name}
                                  </span>
                                  <span className="ml-auto text-[9px] opacity-60">{meta.label}</span>
                                </div>
                              );
                            })}
                            {Object.values(cls.methods)
                              .flat()
                              .map((m, idx) => {
                                const meta = accessBadgeMeta(m.access);
                                return (
                                  <div key={`m-${idx}`} className="text-[10px] font-mono flex items-center gap-1.5">
                                    <span className={`font-bold ${meta.color}`}>{meta.symbol}</span>
                                    <span className="text-slate-700 dark:text-slate-200">
                                      {m.isStatic ? 'static ' : ''}
                                      {m.name}({m.params.map((p) => p.type).join(', ')})
                                    </span>
                                    <span className="ml-auto text-[9px] opacity-60">{meta.label}</span>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
