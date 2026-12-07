import React, { useCallback, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import {
  CheckCircle2,
  FileCode2,
  GitBranch,
  Keyboard,
  Loader2,
  Play,
  Save,
  Terminal,
  X,
} from 'lucide-react';
import type { PlacementDay } from '../../types/placement';
import { executeJavaProgram } from '../../engine/javaInterpreter';
import { buildJavaFileName } from '../../utils/fileSystemVault';

const vsCodeDarkPlusHighlight = HighlightStyle.define([
  { tag: [t.controlKeyword, t.moduleKeyword], color: '#C586C0' },
  { tag: [t.keyword, t.modifier, t.operatorKeyword, t.bool, t.null], color: '#569CD6' },
  { tag: [t.typeName, t.className, t.standard(t.typeName)], color: '#4EC9B0' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#DCDCAA' },
  { tag: [t.string, t.character], color: '#CE9178' },
  { tag: [t.number, t.integer, t.float], color: '#B5CEA8' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#6A9955', fontStyle: 'italic' },
  { tag: [t.variableName, t.propertyName], color: '#9CDCFE' },
  { tag: [t.operator, t.punctuation, t.brace, t.bracket, t.paren], color: '#D4D4D4' },
]);

const vsCodeEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#1E1E1E',
      color: '#D4D4D4',
      height: '100%',
      fontSize: '15.5px',
      fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
    },
    '.cm-content': {
      caretColor: '#AEAFAD',
      padding: '12px 0',
    },
    '.cm-gutters': {
      backgroundColor: '#1E1E1E',
      color: '#858585',
      borderRight: '1px solid #2D2D2D',
      minWidth: '48px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#282828',
      color: '#C6C6C6',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: '#264F78 !important',
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.6',
      fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
    },
  },
  { dark: true }
);

interface VSCodeJavaWorkbenchProps {
  day: PlacementDay;
  code: string;
  stdin: string;
  onCodeChange: (val: string) => void;
  onStdinChange: (val: string) => void;
  onSaveJavaAndNotes: (code: string, stdin: string) => Promise<void> | void;
  onSendToVisualizer: (code: string, stdin: string) => void;
  onClose: () => void;
}

interface ConsoleOutputState {
  status: 'idle' | 'running' | 'success' | 'error';
  engineLabel?: string;
  stdout: string;
  stderr: string;
  metrics?: string;
}

async function runWithOpenJdkFallback(
  code: string,
  stdin: string
): Promise<ConsoleOutputState> {
  // Try Wandbox OpenJDK API first with short timeout; fall back cleanly to Piston -> Local Java AST Engine
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const resp = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        compiler: 'openjdk-jdk-22+36',
        code,
        stdin,
      }),
    });
    window.clearTimeout(timeout);
    if (resp.ok) {
      const data = await resp.json();
      const compErr = data.compiler_error || '';
      const progErr = data.program_error || '';
      const progOut = data.program_output || '';
      if (compErr || progErr) {
        return {
          status: 'error',
          engineLabel: 'OpenJDK Cloud (Wandbox)',
          stdout: progOut,
          stderr: compErr || progErr,
        };
      }
      return {
        status: 'success',
        engineLabel: 'OpenJDK Cloud (Wandbox)',
        stdout: progOut || '(finished with no stdout)',
        stderr: '',
      };
    }
  } catch {
    window.clearTimeout(timeout);
  }

  // Fallback to local browser Java AST Engine (works offline & instantaneously)
  const local = executeJavaProgram(code, { mode: 'fast', maxDepth: 45, stdinInput: stdin });
  if (!local.success || local.errors.length > 0) {
    const errText =
      local.errors.map((e) => `Line ${e.line}: ${e.message}`).join('\n') ||
      local.stackOverflowReason ||
      'Execution error';
    return {
      status: 'error',
      engineLabel: 'Local Java AST Engine',
      stdout: local.consoleOutput,
      stderr: errText,
      metrics: `Calls: ${local.totalCalls} • Depth: ${local.maxDepth} • ${local.executionTimeMs}ms`,
    };
  }
  return {
    status: 'success',
    engineLabel: 'Local Java AST Engine',
    stdout: local.consoleOutput || '(finished with no stdout)',
    stderr: '',
    metrics: `Calls: ${local.totalCalls} • Max Depth: ${local.maxDepth} • ${local.executionTimeMs}ms`,
  };
}

export const VSCodeJavaWorkbench: React.FC<VSCodeJavaWorkbenchProps> = ({
  day,
  code,
  stdin,
  onCodeChange,
  onStdinChange,
  onSaveJavaAndNotes,
  onSendToVisualizer,
  onClose,
}) => {
  const [consoleState, setConsoleState] = useState<ConsoleOutputState>({
    status: 'idle',
    stdout: '',
    stderr: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const fileName = useMemo(() => buildJavaFileName(day), [day]);

  const handleRun = useCallback(async () => {
    setConsoleState({ status: 'running', stdout: 'Compiling and running Java...', stderr: '' });
    const res = await runWithOpenJdkFallback(code, stdin);
    setConsoleState(res);
  }, [code, stdin]);

  const handleSave = async () => {
    setSaving(true);
    await onSaveJavaAndNotes(code, stdin);
    setSaving(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const extensions = useMemo(
    () => [
      java(),
      vsCodeEditorTheme,
      syntaxHighlighting(vsCodeDarkPlusHighlight),
      keymap.of([
        indentWithTab,
        {
          key: 'Ctrl-Enter',
          mac: 'Cmd-Enter',
          run: () => {
            void handleRun();
            return true;
          },
        },
      ]),
    ],
    [handleRun]
  );

  return (
    <div
      className="mt-4 rounded-xl overflow-hidden border border-[#3C3C3C] shadow-2xl flex flex-col bg-[#1E1E1E] text-[#D4D4D4]"
      style={{ minHeight: '620px' }}
    >
      {/* VS Code Titlebar */}
      <div className="bg-[#323233] px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#252526]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#CCCCCC]">
            <FileCode2 className="w-3.5 h-3.5 text-[#569CD6]" />
            <span>{fileName} — VS Code Java Workbench</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRun}
            disabled={consoleState.status === 'running'}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#0E639C] hover:bg-[#1177BB] disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
            title="Run Java (Ctrl + Enter)"
          >
            {consoleState.status === 'running' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            ▶ Run Java
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#107C41] hover:bg-[#159950] text-white text-xs font-bold transition cursor-pointer"
          >
            {savedNotice ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? 'Saved!' : '💾 Save Java + Notes'}
          </button>

          <button
            onClick={() => onSendToVisualizer(code, stdin)}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#6B21A8] hover:bg-[#7E22CE] text-white text-xs font-bold transition cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5" />
            🔄 Visualize in Recursion Engine
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1 rounded bg-[#C42B1C] hover:bg-[#E03B2B] text-white text-xs font-bold transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            ✖ Close Compiler
          </button>
        </div>
      </div>

      {/* Workbench Body: Editor + Sidebar Stdin/Console */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Explorer Tab + Code Editor */}
        <div className="lg:col-span-8 flex flex-col border-r border-[#2D2D2D] min-h-[400px]">
          <div className="bg-[#252526] border-b border-[#1E1E1E] flex items-center px-3">
            <div className="bg-[#1E1E1E] border-t-2 border-[#007ACC] px-3 py-1.5 text-xs font-mono text-[#FFFFFF] flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-[#4EC9B0]" />
              {fileName}
            </div>
            <span className="ml-auto text-[11px] text-[#858585] font-mono">
              Ctrl + Enter to Run • Tab to Indent
            </span>
          </div>

          <div className="flex-1 min-h-[420px] max-h-[480px] overflow-hidden">
            <CodeMirror
              value={code}
              height="100%"
              theme="none"
              extensions={extensions}
              onChange={onCodeChange}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                autocompletion: true,
                bracketMatching: true,
                indentOnInput: true,
              }}
              className="h-full"
            />
          </div>
        </div>

        {/* Right: Scanner Standard Input + Console Terminal */}
        <div className="lg:col-span-4 flex flex-col bg-[#252526]">
          {/* Stdin Box */}
          <div className="p-3 border-b border-[#333333] flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#CCCCCC]">
              <span className="flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-[#CE9178]" />
                Standard Input (Scanner stdin)
              </span>
            </div>
            <textarea
              value={stdin}
              onChange={(e) => onStdinChange(e.target.value)}
              rows={4}
              placeholder="Enter stdin values for Scanner..."
              className="w-full p-2.5 rounded bg-[#1E1E1E] border border-[#3C3C3C] font-mono text-xs text-[#D4D4D4] placeholder:text-[#6A6A6A] focus:outline-none focus:border-[#007ACC] resize-none"
            />
          </div>

          {/* Terminal Output */}
          <div className="flex-1 flex flex-col min-h-[260px]">
            <div className="px-3 py-2 border-b border-[#333333] flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#CCCCCC]">
                <Terminal className="w-3.5 h-3.5 text-[#4EC9B0]" />
                TERMINAL
              </span>
              {consoleState.engineLabel && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1E1E1E] text-[#9CDCFE] border border-[#3C3C3C]">
                  {consoleState.engineLabel}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-2 bg-[#181818]">
              {consoleState.status === 'idle' && (
                <p className="text-[#6A6A6A] italic">
                  Click &quot;▶ Run Java&quot; (or press Ctrl+Enter) to execute your code.
                </p>
              )}
              {consoleState.metrics && (
                <div className="text-[11px] text-[#B5CEA8] pb-1 border-b border-[#2A2A2A]">
                  {consoleState.metrics}
                </div>
              )}
              {consoleState.stdout && (
                <pre className="text-[#4EC9B0] whitespace-pre-wrap break-words leading-relaxed">
                  {consoleState.stdout}
                </pre>
              )}
              {consoleState.stderr && (
                <pre className="text-[#F48771] whitespace-pre-wrap break-words leading-relaxed">
                  {consoleState.stderr}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* VS Code Status Bar */}
      <div className="bg-[#007ACC] text-white px-3 py-1 text-[11px] font-mono flex items-center justify-between">
        <span>Day {day.day} • {day.csSubject} + Java DSA</span>
        <span>Java SE • UTF-8 • Dark+</span>
      </div>
    </div>
  );
};
