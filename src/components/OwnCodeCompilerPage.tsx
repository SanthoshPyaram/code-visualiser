import React, { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { tags as t } from '@lezer/highlight';
import { EditorView } from '@codemirror/view';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Code2,
  Eraser,
  FileCode2,
  FolderOpen,
  Keyboard,
  Play,
  Save,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { CompileRunResult } from '../types/visualizer';
import { executeJavaProgram } from '../engine/javaInterpreter';
import { buildDefaultArgForType, compileJavaSource } from '../engine/javaAst';
import { suggestJavaFileName, type DirHandle, type SaveCodeResult } from '../utils/fileSystemVault';
import type { ThemeMode } from './CodeEditorPanel';

const STARTER_MAIN = `import java.util.Scanner;

public class Main {
    static int solve(int n) {
        if (n <= 1) return 1;
        return n * solve(n - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.hasNextInt() ? sc.nextInt() : 4;
        System.out.println("Result = " + solve(n));
    }
}`;

const STARTER_OOPS = `class Animal {
    String name;
    Animal(String name) { this.name = name; }
    String speak() { return name + " speaks"; }
}

class Dog extends Animal {
    String breed;
    Dog(String name, String breed) {
        super(name);
        this.breed = breed;
    }
    String speak() { return super.speak() + " -> Woof!"; }
}

public class Main {
    public static void main(String[] args) {
        Animal pet = new Dog("Bruno", "Beagle");
        System.out.println(pet.speak());
        System.out.println("instanceof Dog: " + (pet instanceof Dog));
    }
}`;

const STARTER_STRINGS = `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = new String("Java");
        s1 = s1 + " 21"; // immutable copy!

        StringBuilder sb = new StringBuilder("Hello");
        sb.append(" Studio");
        sb.insert(5, ",");
        sb.reverse();

        System.out.println("String: " + s1 + " | equals=" + s1.equals(s2));
        System.out.println("StringBuilder: " + sb.toString() + " cap=" + sb.capacity());
    }
}`;

const STARTER_COLLECTIONS = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        PriorityQueue<Integer> minH = new PriorityQueue<>();
        minH.offer(30); minH.offer(10); minH.offer(20);

        HashMap<String, Integer> map = new HashMap<>();
        map.put("DSA", 100);
        map.put("OOP", 95);

        System.out.println("MinHeap top=" + minH.poll());
        System.out.println("Map=" + map);
    }
}`;

const STARTER_BLANK = `public class Main {
    public static void main(String[] args) {
        // Write or paste your Java recursion code here
        System.out.println("Hello, Recursion!");
    }
}`;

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
    '.cm-gutters': { backgroundColor: '#F8FAFC', color: '#64748B', borderRight: '1px solid #E2E8F0', minWidth: '44px' },
    '.cm-scroller': { overflow: 'auto', fontFamily: "'Cascadia Code', 'JetBrains Mono', Consolas, monospace", lineHeight: '1.6' },
  },
  { dark: false }
);

const darkThemeExt = EditorView.theme(
  {
    '&': { backgroundColor: '#0B1120', color: '#E2E8F0', height: '100%', fontSize: '13.5px' },
    '.cm-content': { padding: '12px 0' },
    '.cm-gutters': { backgroundColor: '#0F172A', color: '#64748B', borderRight: '1px solid #1E293B', minWidth: '44px' },
    '.cm-scroller': { overflow: 'auto', fontFamily: "'Cascadia Code', 'JetBrains Mono', Consolas, monospace", lineHeight: '1.6' },
  },
  { dark: true }
);

interface OwnCodeCompilerPageProps {
  theme: ThemeMode;
  maxDepth: number;
  onBack: () => void;
  onVisualizeInStudio: (code: string, stdinInput: string, standaloneCall: string) => void;
  saveFolderName?: string;
  onChooseSaveFolder: () => Promise<DirHandle | null>;
  onSaveCodeToFolder: (code: string, fileName?: string) => Promise<SaveCodeResult>;
}

export const OwnCodeCompilerPage: React.FC<OwnCodeCompilerPageProps> = ({
  theme,
  maxDepth,
  onBack,
  onVisualizeInStudio,
  saveFolderName,
  onChooseSaveFolder,
  onSaveCodeToFolder,
}) => {
  const isLight = theme === 'light';
  const [ownCode, setOwnCode] = useState<string>(STARTER_BLANK);
  const [customInput, setCustomInput] = useState<string>('');
  const [standaloneCall, setStandaloneCall] = useState<string>('fact(4)');
  const [runResult, setRunResult] = useState<CompileRunResult | null>(null);
  const [fileName, setFileName] = useState<string>('Main.java');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const handleSaveToFolder = async () => {
    const targetName = fileName.trim() || suggestJavaFileName(ownCode);
    const res = await onSaveCodeToFolder(ownCode, targetName);
    if (res.ok) {
      setFileName(res.fileName);
      setSaveToast(
        res.mode === 'folder' && res.folderName
          ? `Saved ${res.fileName} into "${res.folderName}/"`
          : `Downloaded ${res.fileName}`
      );
      window.setTimeout(() => setSaveToast(null), 3500);
    }
  };

  const astPreview = useMemo(() => compileJavaSource(ownCode), [ownCode]);

  const effectiveCall = useMemo(() => {
    if (astPreview.detectedEntryMode === 'standalone' && astPreview.standaloneSignature) {
      const sig = astPreview.standaloneSignature;
      if (!standaloneCall.trim().startsWith(`${sig.methodName}(`)) {
        const args = sig.params.map((p) => buildDefaultArgForType(p.type)).join(', ');
        return `${sig.methodName}(${args})`;
      }
    }
    return standaloneCall;
  }, [astPreview, standaloneCall]);

  const extensions = useMemo(
    () =>
      theme === 'light'
        ? [java(), lightThemeExt, syntaxHighlighting(lightJavaHighlight)]
        : [java(), oneDark, darkThemeExt],
    [theme]
  );

  const handleRunNormal = () => {
    const res = executeJavaProgram(ownCode, {
      mode: 'fast',
      maxDepth,
      stdinInput: customInput,
      standaloneCall: effectiveCall,
    });
    setRunResult(res);
  };

  return (
    <div
      className={`flex-1 min-h-0 p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden ${
        isLight ? 'bg-slate-100' : 'bg-[#0B1120]'
      }`}
    >
      {/* Left: Code Editor */}
      <div
        className={`lg:col-span-7 flex flex-col h-full rounded-xl overflow-hidden border shadow-sm ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#1E293B]/60 border-slate-800'
        }`}
      >
        <div
          className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <ArrowLeft className="w-3 h-3" />
              Back
            </button>
            <Code2 className={`w-4 h-4 ${isLight ? 'text-sky-600' : 'text-sky-400'}`} />
            <span className={`text-xs font-bold uppercase tracking-wide ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
              Write / Paste Your Own Java Code
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => {
                setOwnCode(STARTER_MAIN);
                setCustomInput('5');
                setRunResult(null);
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <FileCode2 className="w-3 h-3" />
              Scanner
            </button>
            <button
              onClick={() => {
                setOwnCode(STARTER_OOPS);
                setCustomInput('');
                setRunResult(null);
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                isLight
                  ? 'bg-violet-50 border-violet-300 text-violet-800 hover:bg-violet-100'
                  : 'bg-violet-950/40 border-violet-500/40 text-violet-300 hover:bg-violet-900/40'
              }`}
            >
              OOPs
            </button>
            <button
              onClick={() => {
                setOwnCode(STARTER_STRINGS);
                setCustomInput('');
                setRunResult(null);
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                isLight
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40'
              }`}
            >
              String / SB
            </button>
            <button
              onClick={() => {
                setOwnCode(STARTER_COLLECTIONS);
                setCustomInput('');
                setRunResult(null);
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                isLight
                  ? 'bg-sky-50 border-sky-300 text-sky-800 hover:bg-sky-100'
                  : 'bg-sky-950/40 border-sky-500/40 text-sky-300 hover:bg-sky-900/40'
              }`}
            >
              Collections
            </button>
            <button
              onClick={() => {
                setOwnCode('');
                setRunResult(null);
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-rose-700 hover:bg-rose-50'
                  : 'bg-slate-800 border-slate-700 text-rose-300 hover:bg-slate-700'
              }`}
            >
              <Eraser className="w-3 h-3" />
              Clear Code
            </button>
          </div>
        </div>

        {astPreview.detectedEntryMode === 'standalone' && astPreview.standaloneSignature && (
          <div
            className={`px-3 py-1.5 border-b flex items-center gap-2 text-xs shrink-0 ${
              isLight ? 'bg-sky-50 border-sky-200' : 'bg-sky-950/40 border-sky-800'
            }`}
          >
            <span className={`font-semibold ${isLight ? 'text-sky-800' : 'text-sky-300'}`}>
              Standalone Call:
            </span>
            <input
              type="text"
              value={effectiveCall}
              onChange={(e) => setStandaloneCall(e.target.value)}
              className={`flex-1 max-w-xs px-2 py-0.5 rounded border font-mono text-xs ${
                isLight
                  ? 'bg-white border-sky-300 text-slate-900'
                  : 'bg-[#0B1120] border-slate-700 text-amber-300'
              }`}
            />
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          <CodeMirror
            value={ownCode}
            height="100%"
            theme="none"
            extensions={extensions}
            onChange={setOwnCode}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              autocompletion: true,
              bracketMatching: true,
            }}
            className="h-full"
          />
        </div>

        {/* Save to Chosen System Folder Bar */}
        <div
          className={`px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            isLight ? 'bg-amber-50/60 border-amber-200/80' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void onChooseSaveFolder()}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                saveFolderName
                  ? isLight
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900 hover:bg-emerald-200'
                    : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
                  : isLight
                  ? 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                  : 'bg-slate-800 border-amber-500/40 text-amber-300 hover:bg-slate-700'
              }`}
              title="Choose a local folder on your computer where your .java files will be saved"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              {saveFolderName ? `Folder: ${saveFolderName}` : 'Choose Save Folder'}
            </button>

            <div className="flex items-center gap-1">
              <span className={`text-[11px] font-semibold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                File:
              </span>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="MySolution.java"
                className={`w-36 sm:w-44 px-2 py-1 rounded-md border font-mono text-xs ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900'
                    : 'bg-[#0B1120] border-slate-700 text-slate-100'
                }`}
              />
            </div>

            <button
              onClick={() => void handleSaveToFolder()}
              disabled={!ownCode.trim()}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold text-xs transition shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Code
            </button>
          </div>

          {saveToast && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                isLight
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              <Check className="w-3 h-3" />
              {saveToast}
            </span>
          )}
        </div>

        {/* Action Footer */}
        <div
          className={`px-3 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <span className="text-[11px] text-slate-500">
            Supports <code className="font-mono">Scanner(System.in)</code>, arrays, matrices, trees, graphs &amp; standalone methods
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRunNormal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Run Normal Compiler
            </button>
            <button
              onClick={() => onVisualizeInStudio(ownCode, customInput, effectiveCall)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Compile &amp; Visualize
            </button>
          </div>
        </div>
      </div>

      {/* Right: Custom Input (stdin) + Empty Terminal */}
      <div className="lg:col-span-5 flex flex-col gap-3 min-h-0 h-full">
        {/* Custom Input Box */}
        <div
          className={`h-44 rounded-xl border shadow-sm flex flex-col overflow-hidden shrink-0 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#1E293B]/60 border-slate-800'
          }`}
        >
          <div
            className={`px-3 py-2 border-b flex items-center justify-between shrink-0 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Keyboard className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <span className={`text-xs font-bold uppercase tracking-wide ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                Custom Input (stdin)
              </span>
            </div>
            {customInput && (
              <button
                onClick={() => setCustomInput('')}
                className="text-[11px] text-slate-500 hover:text-rose-500 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Enter custom input here before running (used by Scanner / BufferedReader)..."
            className={`flex-1 w-full p-3 font-mono text-xs resize-none focus:outline-none ${
              isLight
                ? 'bg-white text-slate-900 placeholder:text-slate-400'
                : 'bg-[#0B1120] text-slate-100 placeholder:text-slate-500'
            }`}
          />
        </div>

        {/* Terminal Output (Empty until run) */}
        <div
          className={`flex-1 min-h-0 rounded-xl border shadow-sm flex flex-col overflow-hidden ${
            isLight ? 'bg-slate-950 border-slate-300' : 'bg-[#0B1120] border-slate-800'
          }`}
        >
          <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wide text-slate-200">
                Compiler Terminal
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              {runResult && (
                <span className="text-slate-400">
                  Calls: <span className="text-amber-300 font-bold">{runResult.totalCalls}</span> •
                  Depth: <span className="text-sky-300 font-bold">{runResult.maxDepth}</span> •{' '}
                  <span className="text-emerald-300">{runResult.executionTimeMs}ms</span>
                </span>
              )}
              {runResult && (
                <button
                  onClick={() => setRunResult(null)}
                  className="flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                  title="Clear Terminal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 font-mono text-xs space-y-2">
            {!runResult ? (
              <div className="text-slate-500 italic">
                Terminal is empty. Click &quot;Run Normal Compiler&quot; or &quot;Compile &amp; Visualize&quot;.
              </div>
            ) : runResult.errors.length > 0 ? (
              <div className="space-y-1.5 text-rose-300">
                <div className="flex items-center gap-1.5 font-bold text-rose-400">
                  <AlertCircle className="w-4 h-4" />
                  Compilation / Input Error:
                </div>
                {runResult.errors.map((err, i) => (
                  <div key={i} className="pl-5">
                    Line {err.line}
                    {err.column ? `:${err.column}` : ''}: {err.message}
                  </div>
                ))}
              </div>
            ) : (
              <>
                {runResult.stackOverflow && (
                  <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-500/50 text-rose-200 mb-2">
                    {runResult.stackOverflowReason}
                  </div>
                )}
                <pre className="text-emerald-300 whitespace-pre-wrap break-words leading-relaxed">
                  {runResult.consoleOutput || '(program finished with no stdout output)'}
                </pre>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
