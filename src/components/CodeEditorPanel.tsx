import React, { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { tags as t } from '@lezer/highlight';
import {
  Decoration,
  EditorView,
  WidgetType,
  type DecorationSet,
} from '@codemirror/view';
import { StateField, StateEffect } from '@codemirror/state';
import { AlertCircle, Check, ChevronDown, ChevronUp, Code2, FolderOpen, Keyboard, Save } from 'lucide-react';
import type { CompileError, LineHighlightType } from '../types/visualizer';
import type { DirHandle, SaveCodeResult } from '../utils/fileSystemVault';

export type ThemeMode = 'light' | 'dark';

export interface ActiveLineMeta {
  line: number;
  highlightType: LineHighlightType;
  inlineVars: Record<string, string>;
  isPausedWaiting?: boolean;
  theme: ThemeMode;
}

class InlineVarsWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly highlightType: LineHighlightType,
    readonly isPausedWaiting: boolean,
    readonly theme: ThemeMode
  ) {
    super();
  }

  eq(other: InlineVarsWidget) {
    return (
      other.text === this.text &&
      other.highlightType === this.highlightType &&
      other.isPausedWaiting === this.isPausedWaiting &&
      other.theme === this.theme
    );
  }

  toDOM() {
    const wrap = document.createElement('span');
    wrap.className = 'inline-flex items-center gap-2 ml-4 select-none align-middle';
    const isLight = this.theme === 'light';

    if (this.isPausedWaiting) {
      const badge = document.createElement('span');
      badge.textContent = 'WAITING ON CALL';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#E0F2FE;color:#0369A1;border:1px solid #7DD3FC;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(56,189,248,0.2);color:#7DD3FC;border:1px solid rgba(56,189,248,0.45);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'base-case') {
      const badge = document.createElement('span');
      badge.textContent = 'BASE CASE';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#CCFBF1;color:#0F766E;border:1px solid #5EEAD4;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(45,212,191,0.2);color:#5EEAD4;border:1px solid rgba(45,212,191,0.45);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'return') {
      const badge = document.createElement('span');
      badge.textContent = 'RETURN';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#EDE9FE;color:#6D28D9;border:1px solid #C4B5FD;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(167,139,250,0.2);color:#C4B5FD;border:1px solid rgba(167,139,250,0.45);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'backtrack') {
      const badge = document.createElement('span');
      badge.textContent = 'BACKTRACK';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#FFE4E6;color:#BE123C;border:1px solid #FDA4AF;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(251,113,133,0.2);color:#FDA4AF;border:1px solid rgba(251,113,133,0.45);';
      wrap.appendChild(badge);
    }

    if (this.text) {
      const vars = document.createElement('span');
      vars.textContent = `// ${this.text}`;
      vars.style.cssText = isLight
        ? 'font-size:11px;font-weight:600;color:#92400E;background:#FEF3C7;padding:1px 8px;border-radius:4px;border:1px solid #FCD34D;'
        : 'font-size:11px;color:#FCD34D;background:#1A1E26;padding:1px 8px;border-radius:4px;border:1px solid rgba(245,158,11,0.35);';
      wrap.appendChild(vars);
    }

    return wrap;
  }
}

export const setActiveLineEffect = StateEffect.define<ActiveLineMeta | null>();

export interface CompileErrorMeta {
  errors: CompileError[];
  theme: ThemeMode;
}

class InlineErrorWidget extends WidgetType {
  constructor(readonly message: string, readonly theme: ThemeMode) {
    super();
  }

  eq(other: InlineErrorWidget) {
    return other.message === this.message && other.theme === this.theme;
  }

  toDOM() {
    const span = document.createElement('span');
    const isLight = this.theme === 'light';
    span.textContent = `⚠ ${this.message}`;
    span.className = 'inline-flex items-center ml-4 select-none align-middle';
    span.style.cssText = isLight
      ? 'font-size:11px;font-weight:700;color:#BE123C;background:#FFE4E6;padding:1px 9px;border-radius:6px;border:1px solid #FDA4AF;'
      : 'font-size:11px;font-weight:700;color:#FECDD3;background:rgba(136,19,55,0.75);padding:1px 9px;border-radius:6px;border:1px solid rgba(251,113,133,0.6);';
    return span;
  }
}

export const setCompileErrorsEffect = StateEffect.define<CompileErrorMeta | null>();

export const compileErrorsField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decos, tr) {
    for (const e of tr.effects) {
      if (e.is(setCompileErrorsEffect)) {
        if (!e.value || e.value.errors.length === 0) return Decoration.none;
        const { errors, theme } = e.value;
        const byLine = new Map<number, string>();
        for (const err of errors) {
          const lineNum = Math.min(Math.max(1, err.line || 1), tr.state.doc.lines);
          if (!byLine.has(lineNum)) {
            byLine.set(lineNum, err.message);
          }
        }
        const decs: Array<ReturnType<Decoration['range']>> = [];
        for (const [lineNum, msg] of Array.from(byLine.entries()).sort((a, b) => a[0] - b[0])) {
          const lineObj = tr.state.doc.line(lineNum);
          decs.push(Decoration.line({ attributes: { class: 'cm-line-error' } }).range(lineObj.from));
          decs.push(Decoration.widget({ widget: new InlineErrorWidget(msg, theme), side: 1 }).range(lineObj.to));
        }
        return Decoration.set(decs, true);
      }
    }
    return decos.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

export const activeLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decos, tr) {
    for (const e of tr.effects) {
      if (e.is(setActiveLineEffect)) {
        if (!e.value) return Decoration.none;
        const { line, highlightType, inlineVars, isPausedWaiting, theme } = e.value;
        if (line < 1 || line > tr.state.doc.lines) return Decoration.none;
        const lineObj = tr.state.doc.line(line);
        const classMap: Record<LineHighlightType, string> = {
          executing: 'cm-line-executing',
          'recursive-call': 'cm-line-recursive-call',
          'base-case': 'cm-line-base-case',
          return: 'cm-line-return',
          backtrack: 'cm-line-backtrack',
        };
        const entries = Object.entries(inlineVars)
          .slice(0, 5)
          .map(([k, v]) => `${k}=${v}`)
          .join(', ');

        const decs = [
          Decoration.line({ attributes: { class: classMap[highlightType] } }).range(lineObj.from),
          Decoration.widget({
            widget: new InlineVarsWidget(entries, highlightType, Boolean(isPausedWaiting), theme),
            side: 1,
          }).range(lineObj.to),
        ];
        return Decoration.set(decs, true);
      }
    }
    return decos.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

export const lightJavaHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword], color: '#7C3AED', fontWeight: '600' },
  { tag: [t.typeName, t.className, t.standard(t.typeName)], color: '#0F766E', fontWeight: '600' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#0284C7', fontWeight: '600' },
  { tag: [t.string, t.character], color: '#047857' },
  { tag: [t.number, t.integer, t.float], color: '#B45309', fontWeight: '600' },
  { tag: [t.bool, t.null], color: '#DC2626', fontWeight: '600' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#71717A', fontStyle: 'italic' },
  { tag: [t.variableName, t.propertyName], color: '#18181B' },
  { tag: [t.operator, t.punctuation, t.brace, t.bracket, t.paren], color: '#3F3F46' },
]);

export const studioLightEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      height: '100%',
      fontSize: '13.5px',
      fontFamily: "'JetBrains Mono', monospace",
    },
    '.cm-content': {
      caretColor: '#2563EB',
      padding: '10px 0',
    },
    '.cm-line': {
      color: '#0F172A',
    },
    '.cm-gutters': {
      backgroundColor: '#F7FAFF',
      color: '#64748B',
      borderRight: '1px solid #DCE5F5',
      minWidth: '44px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#FEF3C7',
      color: '#B45309',
      fontWeight: '700',
    },
    '.cm-activeLine': {
      backgroundColor: '#F4F7FE',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: '#BFDBFE !important',
    },
    '.cm-scroller': {
      overflow: 'auto',
      fontFamily: "'JetBrains Mono', monospace",
      lineHeight: '1.6',
    },
  },
  { dark: false }
);

export const studioDarkEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0A101E',
      color: '#E2E8F0',
      height: '100%',
      fontSize: '13.5px',
      fontFamily: "'JetBrains Mono', monospace",
    },
    '.cm-content': {
      caretColor: '#FBBF24',
      padding: '10px 0',
    },
    '.cm-gutters': {
      backgroundColor: '#0F172A',
      color: '#64748B',
      borderRight: '1px solid #1E2B45',
      minWidth: '44px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#16213B',
      color: '#FBBF24',
      fontWeight: '700',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(30, 43, 69, 0.4)',
    },
    '.cm-scroller': {
      overflow: 'auto',
      fontFamily: "'JetBrains Mono', monospace",
      lineHeight: '1.6',
    },
  },
  { dark: true }
);

interface CodeEditorPanelProps {
  code: string;
  onChange: (val: string) => void;
  activeLine?: number;
  highlightType?: LineHighlightType;
  inlineVars?: Record<string, string>;
  isPausedWaiting?: boolean;
  errors: CompileError[];
  detectedEntryMode: 'main' | 'standalone';
  theme: ThemeMode;
  usesInput: boolean;
  stdinInput: string;
  onStdinChange: (val: string) => void;
  saveFolderName?: string;
  onChooseSaveFolder?: () => Promise<DirHandle | null>;
  onSaveCodeToFolder?: (code: string, fileName?: string) => Promise<SaveCodeResult>;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  code,
  onChange,
  activeLine,
  highlightType = 'executing',
  inlineVars = {},
  isPausedWaiting = false,
  errors,
  detectedEntryMode,
  theme,
  usesInput,
  stdinInput,
  onStdinChange,
  saveFolderName,
  onChooseSaveFolder,
  onSaveCodeToFolder,
}) => {
  const viewRef = React.useRef<EditorView | null>(null);
  const [inputOpen, setInputOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleQuickSave = async () => {
    if (!onSaveCodeToFolder) return;
    const res = await onSaveCodeToFolder(code);
    if (res.ok) {
      setSavedNotice(res.folderName ? `${res.fileName} → ${res.folderName}` : res.fileName);
      window.setTimeout(() => setSavedNotice(null), 2600);
    }
  };

  useEffect(() => {
    if (usesInput) setInputOpen(true);
  }, [usesInput]);

  const extensions = useMemo(
    () =>
      theme === 'light'
        ? [java(), studioLightEditorTheme, syntaxHighlighting(lightJavaHighlight), activeLineField, compileErrorsField]
        : [java(), oneDark, studioDarkEditorTheme, activeLineField, compileErrorsField],
    [theme]
  );

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const meta: ActiveLineMeta | null = activeLine
      ? { line: activeLine, highlightType, inlineVars, isPausedWaiting, theme }
      : null;
    view.dispatch({
      effects: setActiveLineEffect.of(meta),
    });
    if (activeLine && activeLine >= 1 && activeLine <= view.state.doc.lines) {
      const linePos = view.state.doc.line(activeLine).from;
      view.dispatch({
        effects: EditorView.scrollIntoView(linePos, { y: 'nearest' }),
      });
    }
  }, [activeLine, highlightType, inlineVars, isPausedWaiting, theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: setCompileErrorsEffect.of({ errors, theme }),
    });
  }, [errors, theme, code]);

  const jumpToLine = (lineNum: number) => {
    const view = viewRef.current;
    if (!view || lineNum < 1 || lineNum > view.state.doc.lines) return;
    const lineObj = view.state.doc.line(lineNum);
    view.dispatch({
      selection: { anchor: lineObj.from },
      effects: EditorView.scrollIntoView(lineObj.from, { y: 'center' }),
    });
    view.focus();
  };

  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border ${
        isLight
          ? 'bg-white border-[#DCE5F5] shadow-sm'
          : 'bg-[#0F172A] border-[#1E2B45] shadow-md'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-3 py-2 border-b shrink-0 ${
          isLight ? 'bg-[#F7FAFF] border-[#DCE5F5]' : 'bg-[#0B1120] border-[#1E2B45]'
        }`}
      >
        <div className="flex items-center gap-2">
          <Code2 className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-sky-400'}`} />
          <span
            className={`text-xs font-bold tracking-wide uppercase ${
              isLight ? 'text-slate-800' : 'text-slate-200'
            }`}
          >
            Java Editor
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
              detectedEntryMode === 'main'
                ? isLight
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                : isLight
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-sky-500/15 text-sky-300 border-sky-400/35'
            }`}
          >
            {detectedEntryMode === 'main' ? 'main()' : 'Method'}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
              errors.length === 0
                ? isLight
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : isLight
                ? 'bg-rose-100 text-rose-800 border-rose-300'
                : 'bg-rose-500/25 text-rose-200 border-rose-400/60'
            }`}
          >
            {errors.length === 0 ? '✓ Compiled' : `✗ ${errors.length} Error${errors.length > 1 ? 's' : ''}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {onChooseSaveFolder && onSaveCodeToFolder && (
            <>
              <button
                onClick={() => void onChooseSaveFolder()}
                className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition cursor-pointer ${
                  saveFolderName
                    ? isLight
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : isLight
                    ? 'bg-white text-slate-600 border-[#DCE5F5] hover:bg-blue-50'
                    : 'bg-[#131E36] text-slate-300 border-[#293A5C] hover:bg-[#1B2B4B]'
                }`}
                title={saveFolderName ? `Saving into folder "${saveFolderName}" (click to change)` : 'Choose a local folder on your system'}
              >
                <FolderOpen className="w-3 h-3" />
                <span className="max-w-[85px] truncate">{saveFolderName || 'Folder'}</span>
              </button>
              <button
                onClick={() => void handleQuickSave()}
                className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer"
                title="Save current Java code into your chosen folder"
              >
                {savedNotice ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                <span>{savedNotice ? 'Saved' : 'Save'}</span>
              </button>
            </>
          )}

          <button
            onClick={() => setInputOpen((o) => !o)}
            className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition cursor-pointer ${
              usesInput
                ? isLight
                  ? 'bg-blue-100 text-blue-800 border-blue-300'
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : isLight
                ? 'bg-white text-slate-600 border-[#DCE5F5] hover:bg-blue-50'
                : 'bg-[#131E36] text-slate-300 border-[#293A5C] hover:bg-[#1B2B4B]'
            }`}
            title="Provide custom stdin input for Scanner(System.in)"
          >
            <Keyboard className="w-3 h-3" />
            <span>stdin</span>
            {inputOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {activeLine ? (
            <span
              className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
                isLight
                  ? 'text-amber-800 bg-amber-100 border-amber-300'
                  : 'text-amber-300 bg-amber-500/15 border-amber-400/35'
              }`}
            >
              L{activeLine}
            </span>
          ) : null}
        </div>
      </div>

      {/* Compile / Input Errors Banner */}
      {errors.length > 0 && (
        <div
          className={`px-3 py-2 border-b flex items-start gap-2 shrink-0 ${
            isLight
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
          }`}
        >
          <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
          <div className="text-xs space-y-1">
            {errors.map((err, i) => (
              <button
                key={i}
                type="button"
                onClick={() => jumpToLine(err.line)}
                className="block text-left w-full hover:underline cursor-pointer"
                title="Click to jump to error line"
              >
                <span className={`font-mono font-bold ${isLight ? 'text-rose-700' : 'text-rose-300'}`}>
                  Line {err.line}
                  {err.column ? `:${err.column}` : ''}:
                </span>{' '}
                {err.message}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CodeMirror Editor */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <CodeMirror
          value={code}
          height="100%"
          theme="none"
          extensions={extensions}
          onChange={onChange}
          onCreateEditor={(view) => {
            viewRef.current = view;
          }}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: false,
            autocompletion: true,
            bracketMatching: true,
          }}
          className="h-full"
        />
      </div>

      {/* Program Input (stdin) Drawer */}
      {inputOpen && (
        <div
          className={`p-2.5 border-t shrink-0 ${
            isLight ? 'bg-sky-50/70 border-sky-200' : 'bg-[#13161B] border-[#262B36]'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <label
              className={`text-[11px] font-bold flex items-center gap-1.5 ${
                isLight ? 'text-sky-900' : 'text-sky-300'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              Program Input (stdin)
            </label>
            <span className={`text-[10px] ${isLight ? 'text-sky-700' : 'text-zinc-400'}`}>
              Used by Scanner / BufferedReader
            </span>
          </div>
          <textarea
            value={stdinInput}
            onChange={(e) => onStdinChange(e.target.value)}
            rows={2}
            placeholder="Example: 5  (values separated by spaces or new lines)"
            className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-xs focus:outline-none resize-none ${
              isLight
                ? 'bg-white border-sky-300 text-zinc-900 placeholder:text-zinc-400 focus:border-sky-500'
                : 'bg-[#0D0F12] border-[#2C323F] text-zinc-100 placeholder:text-zinc-500 focus:border-sky-400'
            }`}
          />
        </div>
      )}

      {/* Color-Coded Execution State Legend */}
      <div
        className={`px-3 py-1.5 border-t flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium shrink-0 ${
          isLight
            ? 'bg-[#F7FAFF] border-[#DCE5F5] text-slate-600'
            : 'bg-[#0B1120] border-[#1E2B45] text-slate-400'
        }`}
      >
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Executing
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Call
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Base Case
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" /> Return
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Backtrack
        </span>
      </div>
    </div>
  );
};
