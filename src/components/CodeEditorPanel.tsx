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

interface ActiveLineMeta {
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
      badge.textContent = 'PAUSED — waiting for child call';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#DBEAFE;color:#1D4ED8;border:1px solid #93C5FD;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(59,130,246,0.25);color:#93C5FD;border:1px solid rgba(59,130,246,0.5);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'base-case') {
      const badge = document.createElement('span');
      badge.textContent = 'BASE CASE TRUE';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#D1FAE5;color:#047857;border:1px solid #6EE7B7;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(16,185,129,0.25);color:#6EE7B7;border:1px solid rgba(16,185,129,0.5);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'return') {
      const badge = document.createElement('span');
      badge.textContent = 'RETURNING UP';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#F3E8FF;color:#7E22CE;border:1px solid #D8B4FE;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(168,85,247,0.25);color:#D8B4FE;border:1px solid rgba(168,85,247,0.5);';
      wrap.appendChild(badge);
    } else if (this.highlightType === 'backtrack') {
      const badge = document.createElement('span');
      badge.textContent = 'BACKTRACK / UNDO';
      badge.style.cssText = isLight
        ? 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:#FFE4E6;color:#BE123C;border:1px solid #FDA4AF;'
        : 'font-size:10px;font-weight:700;padding:1px 8px;border-radius:9999px;background:rgba(239,68,68,0.25);color:#FCA5A5;border:1px solid rgba(239,68,68,0.5);';
      wrap.appendChild(badge);
    }

    if (this.text) {
      const vars = document.createElement('span');
      vars.textContent = `// ${this.text}`;
      vars.style.cssText = isLight
        ? 'font-size:11px;font-weight:600;color:#92400E;background:#FEF3C7;padding:1px 8px;border-radius:4px;border:1px solid #FCD34D;'
        : 'font-size:11px;color:#FCD34D;background:rgba(15,23,42,0.9);padding:1px 8px;border-radius:4px;border:1px solid rgba(245,158,11,0.35);';
      wrap.appendChild(vars);
    }

    return wrap;
  }
}

const setActiveLineEffect = StateEffect.define<ActiveLineMeta | null>();

const activeLineField = StateField.define<DecorationSet>({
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

const studioLightEditorTheme = EditorView.theme(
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
      backgroundColor: '#F8FAFC',
      color: '#64748B',
      borderRight: '1px solid #E2E8F0',
      minWidth: '44px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#FEF3C7',
      color: '#B45309',
      fontWeight: '700',
    },
    '.cm-activeLine': {
      backgroundColor: '#F8FAFC',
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

const studioDarkEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0B1120',
      color: '#E2E8F0',
      height: '100%',
      fontSize: '13.5px',
      fontFamily: "'JetBrains Mono', monospace",
    },
    '.cm-content': {
      caretColor: '#F59E0B',
      padding: '10px 0',
    },
    '.cm-gutters': {
      backgroundColor: '#0F172A',
      color: '#64748B',
      borderRight: '1px solid #1E293B',
      minWidth: '44px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#1E293B',
      color: '#F59E0B',
      fontWeight: '700',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(30, 41, 59, 0.35)',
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
        ? [java(), studioLightEditorTheme, syntaxHighlighting(lightJavaHighlight), activeLineField]
        : [java(), oneDark, studioDarkEditorTheme, activeLineField],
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

  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border shadow-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1E293B]/60 border-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-3 py-2 border-b shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <Code2 className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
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
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : isLight
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : 'bg-sky-500/10 text-sky-300 border-sky-500/30'
            }`}
          >
            {detectedEntryMode === 'main' ? 'Class + main()' : 'Standalone Method'}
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
                    ? 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
                title={saveFolderName ? `Saving into folder "${saveFolderName}" (click to change)` : 'Choose a local folder on your system'}
              >
                <FolderOpen className="w-3 h-3" />
                <span className="max-w-[85px] truncate">{saveFolderName || 'Folder'}</span>
              </button>
              <button
                onClick={() => void handleQuickSave()}
                className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white transition cursor-pointer"
                title="Save current Java code into your chosen folder"
              >
                {savedNotice ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                <span>{savedNotice ? 'Saved!' : 'Save'}</span>
              </button>
            </>
          )}

          <button
            onClick={() => setInputOpen((o) => !o)}
            className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition cursor-pointer ${
              usesInput
                ? isLight
                  ? 'bg-sky-100 text-sky-800 border-sky-300'
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : isLight
                ? 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Provide custom stdin input for Scanner(System.in)"
          >
            <Keyboard className="w-3 h-3" />
            <span>Input (stdin)</span>
            {inputOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {activeLine ? (
            <span
              className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
                isLight
                  ? 'text-amber-800 bg-amber-100 border-amber-300'
                  : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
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
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}
        >
          <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
          <div className="text-xs space-y-0.5">
            {errors.map((err, i) => (
              <div key={i}>
                <span className={`font-mono font-bold ${isLight ? 'text-rose-700' : 'text-rose-300'}`}>
                  Line {err.line}
                  {err.column ? `:${err.column}` : ''}:
                </span>{' '}
                {err.message}
              </div>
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

      {/* Program Input (stdin) Drawer for Scanner / BufferedReader */}
      {inputOpen && (
        <div
          className={`p-2.5 border-t shrink-0 ${
            isLight ? 'bg-sky-50/70 border-sky-200' : 'bg-sky-950/30 border-sky-800/60'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <label
              className={`text-[11px] font-bold flex items-center gap-1.5 ${
                isLight ? 'text-sky-900' : 'text-sky-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              Program Input (stdin for Scanner / System.in)
            </label>
            <span className={`text-[10px] ${isLight ? 'text-sky-700' : 'text-sky-400'}`}>
              Enter values before clicking Compile &amp; Visualize
            </span>
          </div>
          <textarea
            value={stdinInput}
            onChange={(e) => onStdinChange(e.target.value)}
            rows={2}
            placeholder="Example: 5  (or multiple values separated by spaces / new lines)"
            className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-xs focus:outline-none resize-none ${
              isLight
                ? 'bg-white border-sky-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-500'
                : 'bg-[#0B1120] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-400'
            }`}
          />
        </div>
      )}

      {/* Color-Coded Execution State Legend */}
      <div
        className={`px-3 py-1.5 border-t flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium shrink-0 ${
          isLight
            ? 'bg-slate-50 border-slate-200 text-slate-600'
            : 'bg-[#0F172A] border-slate-800 text-slate-400'
        }`}
      >
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Executing
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Recursive Call
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Base Case
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" /> Return
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Backtrack
        </span>
      </div>
    </div>
  );
};
