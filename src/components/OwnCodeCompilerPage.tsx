import React, { useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Code2,
  Eraser,
  Eye,
  FolderOpen,
  Keyboard,
  Play,
  Save,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import type { CompileRunResult } from '../types/visualizer';
import { executeJavaProgram } from '../engine/javaInterpreter';
import { buildDefaultArgForType, compileJavaSource } from '../engine/javaAst';
import { suggestJavaFileName, type DirHandle, type SaveCodeResult } from '../utils/fileSystemVault';
import {
  activeLineField,
  compileErrorsField,
  lightJavaHighlight,
  setActiveLineEffect,
  setCompileErrorsEffect,
  studioDarkEditorTheme,
  studioLightEditorTheme,
  type ActiveLineMeta,
  type ThemeMode,
} from './CodeEditorPanel';
import { RightVisualizerPanel } from './RightVisualizerPanel';
import { BottomControlBar } from './BottomControlBar';

const EXAMPLE_TEMPLATES: Array<{ id: string; label: string; code: string; stdin: string }> = [
  {
    id: 'linked-list',
    label: 'Linked List Reversal',
    stdin: '',
    code: `public class Main {
    static class Node {
        int val;
        Node next;
        Node(int v) { val = v; }
    }

    public static void main(String[] args) {
        Node head = new Node(10);
        head.next = new Node(20);
        head.next.next = new Node(30);
        head.next.next.next = new Node(40);

        Node prev = null;
        Node curr = head;
        while (curr != null) {
            Node nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        head = prev;
        System.out.println("New head = " + head.val);
    }
}`,
  },
  {
    id: 'strings',
    label: 'Strings & StringBuilder',
    stdin: '',
    code: `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = "Java";
        String s3 = new String("Java");
        s1 = s1 + " 21";

        StringBuilder sb = new StringBuilder("Hello");
        sb.append(" World");
        sb.reverse();

        System.out.println("s1=" + s1 + " s2==s3:" + (s2 == s3));
        System.out.println("sb=" + sb.toString());
    }
}`,
  },
  {
    id: 'scanner',
    label: 'Scanner Input & Loop',
    stdin: '5',
    code: `import java.util.Scanner;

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
}`,
  },
  {
    id: 'classes',
    label: 'Classes & Inheritance',
    stdin: '',
    code: `class Animal {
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
    }
}`,
  },
  {
    id: 'collections',
    label: 'Queue, Heap & Map',
    stdin: '',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        PriorityQueue<Integer> minH = new PriorityQueue<>();
        minH.offer(30); minH.offer(10); minH.offer(20);

        HashMap<String, Integer> map = new HashMap<>();
        map.put("DSA", 100);
        map.put("Java", 95);

        System.out.println("MinHeap top=" + minH.poll());
        System.out.println("Map=" + map);
    }
}`,
  },
];

interface OwnCodeCompilerPageProps {
  theme: ThemeMode;
  maxDepth: number;
  ownCode: string;
  onOwnCodeChange: (code: string) => void;
  ownStdin: string;
  onOwnStdinChange: (stdin: string) => void;
  ownStandaloneCall: string;
  onOwnStandaloneCallChange: (call: string) => void;
  speed: number;
  onSpeedChange: (spd: number) => void;
  onBack: () => void;
  saveFolderName?: string;
  onChooseSaveFolder: () => Promise<DirHandle | null>;
  onSaveCodeToFolder: (code: string, fileName?: string) => Promise<SaveCodeResult>;
}

export const OwnCodeCompilerPage: React.FC<OwnCodeCompilerPageProps> = ({
  theme,
  maxDepth,
  ownCode,
  onOwnCodeChange,
  ownStdin,
  onOwnStdinChange,
  ownStandaloneCall,
  onOwnStandaloneCallChange,
  speed,
  onSpeedChange,
  onBack,
  saveFolderName,
  onChooseSaveFolder,
  onSaveCodeToFolder,
}) => {
  const isLight = theme === 'light';
  const viewRef = useRef<EditorView | null>(null);

  const [rightMode, setRightMode] = useState<'terminal' | 'visualizer'>('terminal');
  const [fastResult, setFastResult] = useState<CompileRunResult | null>(null);
  const [visualResult, setVisualResult] = useState<CompileRunResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [runKey, setRunKey] = useState<number>(1);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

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
      if (!ownStandaloneCall.trim().startsWith(`${sig.methodName}(`)) {
        const args = sig.params.map((p) => buildDefaultArgForType(p.type)).join(', ');
        return `${sig.methodName}(${args})`;
      }
    }
    return ownStandaloneCall;
  }, [astPreview, ownStandaloneCall]);

  const extensions = useMemo(
    () =>
      theme === 'light'
        ? [java(), studioLightEditorTheme, syntaxHighlighting(lightJavaHighlight), activeLineField, compileErrorsField]
        : [java(), oneDark, studioDarkEditorTheme, activeLineField, compileErrorsField],
    [theme]
  );

  const liveErrors = useMemo(() => {
    if (astPreview.errors.length > 0) return astPreview.errors;
    if (rightMode === 'visualizer') return visualResult?.errors ?? [];
    return fastResult?.errors ?? [];
  }, [astPreview.errors, rightMode, visualResult, fastResult]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: setCompileErrorsEffect.of({ errors: liveErrors, theme }) });
  }, [liveErrors, theme, ownCode]);

  const jumpToEditorLine = (lineNum: number) => {
    const view = viewRef.current;
    if (!view || lineNum < 1 || lineNum > view.state.doc.lines) return;
    const linePos = view.state.doc.line(lineNum).from;
    view.dispatch({
      selection: { anchor: linePos },
      effects: EditorView.scrollIntoView(linePos, { y: 'center' }),
    });
    view.focus();
  };

  const steps = visualResult?.steps ?? [];
  const currentStep = rightMode === 'visualizer' ? steps[currentStepIndex] : undefined;

  // Sync active line & inline variable decorations into Own Code editor when visualizing
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const meta: ActiveLineMeta | null =
      rightMode === 'visualizer' && currentStep?.line
        ? {
            line: currentStep.line,
            highlightType: currentStep.highlightType,
            inlineVars: currentStep.inlineVars,
            isPausedWaiting: currentStep.highlightType === 'recursive-call',
            theme,
          }
        : null;
    view.dispatch({ effects: setActiveLineEffect.of(meta) });
    if (meta && meta.line >= 1 && meta.line <= view.state.doc.lines) {
      const linePos = view.state.doc.line(meta.line).from;
      view.dispatch({ effects: EditorView.scrollIntoView(linePos, { y: 'nearest' }) });
    }
  }, [rightMode, currentStep, theme]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || rightMode !== 'visualizer' || steps.length === 0) return;
    const intervalMs = Math.max(90, Math.round(650 / speed));
    const timer = window.setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, rightMode, speed, steps.length]);

  // Arrow key stepping inside Own Code visualizer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        (e.target as HTMLElement)?.closest('.cm-editor');
      if (isEditable || rightMode !== 'visualizer' || steps.length === 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rightMode, steps.length]);

  const handleRunNormal = () => {
    setIsPlaying(false);
    const res = executeJavaProgram(ownCode, {
      mode: 'fast',
      maxDepth,
      stdinInput: ownStdin,
      standaloneCall: effectiveCall,
    });
    setFastResult(res);
    setRightMode('terminal');
  };

  const handleCompileAndVisualizeInPlace = () => {
    setIsPlaying(false);
    const res = executeJavaProgram(ownCode, {
      mode: 'visual',
      maxDepth,
      stdinInput: ownStdin,
      standaloneCall: effectiveCall,
    });
    setVisualResult(res);
    setCurrentStepIndex(0);
    setRunKey((k) => k + 1);
    setRightMode('visualizer');
  };

  return (
    <div
      className={`flex-1 min-h-0 p-3 flex flex-col gap-3 overflow-hidden ${
        isLight ? 'bg-[#EFF4FF]' : 'bg-[#070B14]'
      }`}
    >
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
        {/* Left: Own Code Editor (stays in place!) */}
        {!isExpanded && (
          <div
            className={`lg:col-span-5 flex flex-col h-full rounded-xl overflow-hidden border ${
              isLight
                ? 'bg-white border-[#DCE5F5] shadow-sm'
                : 'bg-[#0F172A] border-[#1E2B45] shadow-md'
            }`}
          >
            <div
              className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${
                isLight ? 'bg-[#F7FAFF] border-[#DCE5F5]' : 'bg-[#0B1120] border-[#1E2B45]'
              }`}
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={onBack}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    isLight
                      ? 'bg-white border-[#DCE5F5] text-slate-700 hover:bg-blue-50'
                      : 'bg-[#131E36] border-[#293A5C] text-slate-200 hover:bg-[#1B2B4B]'
                  }`}
                >
                  <ArrowLeft className="w-3 h-3" />
                  Back
                </button>
                <Code2 className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-sky-400'}`} />
                <span className={`text-xs font-bold tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {fileName || 'Main.java'}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    liveErrors.length === 0
                      ? isLight
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : isLight
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-rose-500/25 text-rose-200 border-rose-400/60'
                  }`}
                >
                  {liveErrors.length === 0
                    ? '✓ Ready'
                    : `✗ ${liveErrors.length} Error${liveErrors.length > 1 ? 's' : ''}`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value=""
                  onChange={(e) => {
                    const tpl = EXAMPLE_TEMPLATES.find((t) => t.id === e.target.value);
                    if (tpl) {
                      setIsPlaying(false);
                      onOwnCodeChange(tpl.code);
                      onOwnStdinChange(tpl.stdin);
                      setFastResult(null);
                      setVisualResult(null);
                    }
                  }}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer focus:outline-none ${
                    isLight
                      ? 'bg-white border-[#DCE5F5] text-slate-700'
                      : 'bg-[#131E36] border-[#293A5C] text-slate-200'
                  }`}
                >
                  <option value="" disabled>
                    Load Example...
                  </option>
                  {EXAMPLE_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => {
                    setIsPlaying(false);
                    onOwnCodeChange('');
                    setFastResult(null);
                    setVisualResult(null);
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    isLight
                      ? 'bg-white border-[#DCE5F5] text-rose-700 hover:bg-rose-50'
                      : 'bg-[#131E36] border-[#293A5C] text-rose-300 hover:bg-rose-950/50'
                  }`}
                >
                  <Eraser className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>

            {astPreview.detectedEntryMode === 'standalone' && astPreview.standaloneSignature && (
              <div
                className={`px-3 py-1.5 border-b flex items-center gap-2 text-xs shrink-0 ${
                  isLight ? 'bg-sky-50 border-sky-200' : 'bg-sky-950/35 border-sky-800'
                }`}
              >
                <span className={`font-semibold ${isLight ? 'text-sky-800' : 'text-sky-300'}`}>
                  Call:
                </span>
                <input
                  type="text"
                  value={effectiveCall}
                  onChange={(e) => onOwnStandaloneCallChange(e.target.value)}
                  className={`flex-1 max-w-xs px-2 py-0.5 rounded border font-mono text-xs ${
                    isLight
                      ? 'bg-white border-sky-300 text-zinc-900'
                      : 'bg-[#0D0F12] border-[#2C323F] text-amber-300'
                  }`}
                />
              </div>
            )}

            {/* Live Real-Time Compile / Runtime Diagnostics Banner */}
            {liveErrors.length > 0 && (
              <div
                className={`px-3 py-2 border-b flex items-start gap-2 shrink-0 max-h-28 overflow-y-auto ${
                  isLight
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                }`}
              >
                <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
                <div className="text-xs space-y-1 w-full">
                  {liveErrors.map((err, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => jumpToEditorLine(err.line)}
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

            <div className="flex-1 min-h-0 overflow-hidden">
              <CodeMirror
                value={ownCode}
                height="100%"
                theme="none"
                extensions={extensions}
                onChange={onOwnCodeChange}
                onCreateEditor={(view) => {
                  viewRef.current = view;
                }}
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
                isLight ? 'bg-[#F7FAFF] border-[#DCE5F5]' : 'bg-[#0B1120] border-[#1E2B45]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => void onChooseSaveFolder()}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                    saveFolderName
                      ? isLight
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : isLight
                      ? 'bg-white border-[#DCE5F5] text-slate-700 hover:bg-blue-50'
                      : 'bg-[#131E36] border-[#293A5C] text-slate-300 hover:bg-[#1B2B4B]'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  {saveFolderName ? `${saveFolderName}` : 'Folder'}
                </button>

                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="MySolution.java"
                  className={`w-32 px-2 py-1 rounded-md border font-mono text-xs ${
                    isLight
                      ? 'bg-white border-[#DCE5F5] text-slate-900'
                      : 'bg-[#070B14] border-[#293A5C] text-slate-100'
                  }`}
                />

                <button
                  onClick={() => void handleSaveToFolder()}
                  disabled={!ownCode.trim()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>

              {saveToast && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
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
              className={`px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 shrink-0 ${
                isLight ? 'bg-white border-[#DCE5F5]' : 'bg-[#0B1120] border-[#1E2B45]'
              }`}
            >
              <button
                onClick={handleRunNormal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Run Terminal
              </button>
              <button
                onClick={handleCompileAndVisualizeInPlace}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Compile &amp; Visualize
              </button>
            </div>
          </div>
        )}

        {/* Right: Integrated Terminal OR Live Visualizer (NEVER leaves Own Code!) */}
        <div
          className={`${
            isExpanded ? 'lg:col-span-12' : 'lg:col-span-7'
          } flex flex-col gap-2.5 min-h-0 h-full`}
        >
          {/* Mode Switcher Pill */}
          <div
            className={`px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 shrink-0 ${
              isLight ? 'bg-white border-[#DCE5F5]' : 'bg-[#0F172A] border-[#1E2B45]'
            }`}
          >
            <div className="flex items-center gap-1">
              <button
                onClick={() => setRightMode('visualizer')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  rightMode === 'visualizer'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-blue-50'
                    : 'text-slate-400 hover:bg-[#131E36]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Live Visualizer
              </button>
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setIsExpanded(false);
                  setRightMode('terminal');
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  rightMode === 'terminal'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-blue-50'
                    : 'text-slate-400 hover:bg-[#131E36]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Input &amp; Terminal
              </button>
            </div>
            <span className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {fileName || 'Main.java'}
            </span>
          </div>

          {rightMode === 'visualizer' ? (
            <div className="flex-1 min-h-0">
              <RightVisualizerPanel
                steps={steps}
                currentStepIndex={currentStepIndex}
                onJumpToStep={(idx) => {
                  setIsPlaying(false);
                  setCurrentStepIndex(idx);
                }}
                compileErrors={visualResult?.errors.length ? visualResult.errors : astPreview.errors}
                theme={theme}
                runKey={runKey}
                isExpanded={isExpanded}
                onToggleExpand={() => setIsExpanded((e) => !e)}
              />
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col gap-3">
              {/* Custom Input Box */}
              <div
                className={`h-40 rounded-xl border flex flex-col overflow-hidden shrink-0 ${
                  isLight ? 'bg-white border-[#E5E2DC]' : 'bg-[#13161B] border-[#262B36]'
                }`}
              >
                <div
                  className={`px-3 py-2 border-b flex items-center justify-between shrink-0 ${
                    isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#13161B] border-[#262B36]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Keyboard className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
                    <span className={`text-xs font-bold uppercase tracking-wide ${isLight ? 'text-zinc-800' : 'text-zinc-200'}`}>
                      Custom Input (stdin)
                    </span>
                  </div>
                  {ownStdin && (
                    <button
                      onClick={() => onOwnStdinChange('')}
                      className="text-[11px] text-zinc-500 hover:text-rose-500 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  value={ownStdin}
                  onChange={(e) => onOwnStdinChange(e.target.value)}
                  placeholder="Enter custom input here before running (used by Scanner / BufferedReader)..."
                  className={`flex-1 w-full p-3 font-mono text-xs resize-none focus:outline-none ${
                    isLight
                      ? 'bg-white text-zinc-900 placeholder:text-zinc-400'
                      : 'bg-[#0D0F12] text-zinc-100 placeholder:text-zinc-500'
                  }`}
                />
              </div>

              {/* Terminal Output */}
              <div
                className={`flex-1 min-h-0 rounded-xl border flex flex-col overflow-hidden ${
                  isLight ? 'bg-[#18181B] border-zinc-300' : 'bg-[#090B0E] border-[#262B36]'
                }`}
              >
                <div className="px-3 py-2 bg-[#13161B] border-b border-[#262B36] flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-teal-400" />
                    <span className="text-xs font-bold uppercase tracking-wide text-zinc-200">
                      Compiler Terminal
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    {fastResult && (
                      <span className="text-zinc-400">
                        Calls: <span className="text-amber-300 font-bold">{fastResult.totalCalls}</span> •
                        Depth: <span className="text-sky-300 font-bold">{fastResult.maxDepth}</span> •{' '}
                        <span className="text-teal-300">{fastResult.executionTimeMs}ms</span>
                      </span>
                    )}
                    {fastResult && (
                      <button
                        onClick={() => setFastResult(null)}
                        className="flex items-center gap-1 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                        title="Clear Terminal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 font-mono text-xs space-y-2">
                  {!fastResult ? (
                    <div className="text-zinc-500 italic">
                      Click &quot;Run Terminal&quot; or &quot;Compile &amp; Visualize&quot; to run your code right here.
                    </div>
                  ) : fastResult.errors.length > 0 ? (
                    <div className="space-y-1.5 text-rose-300">
                      <div className="flex items-center gap-1.5 font-bold text-rose-400">
                        <AlertCircle className="w-4 h-4" />
                        Compilation / Input Error:
                      </div>
                      {fastResult.errors.map((err, i) => (
                        <div key={i} className="pl-5">
                          Line {err.line}
                          {err.column ? `:${err.column}` : ''}: {err.message}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      {fastResult.stackOverflow && (
                        <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-500/50 text-rose-200 mb-2">
                          {fastResult.stackOverflowReason}
                        </div>
                      )}
                      <pre className="text-emerald-300 whitespace-pre-wrap break-words leading-relaxed">
                        {fastResult.consoleOutput || '(program finished with no stdout output)'}
                      </pre>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Playback Bar when visualizing inside Own Code */}
      {rightMode === 'visualizer' && (
        <BottomControlBar
          mode="visual"
          result={visualResult}
          currentStepIndex={currentStepIndex}
          isPlaying={isPlaying}
          speed={speed}
          onCompileAndRun={handleCompileAndVisualizeInPlace}
          onStepBack={() => {
            setIsPlaying(false);
            setCurrentStepIndex((i) => Math.max(0, i - 1));
          }}
          onStepForward={() => {
            setIsPlaying(false);
            setCurrentStepIndex((i) => Math.min(steps.length - 1, i + 1));
          }}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onReset={() => {
            setIsPlaying(false);
            setCurrentStepIndex(0);
          }}
          onScrub={(idx) => {
            setIsPlaying(false);
            setCurrentStepIndex(idx);
          }}
          onSpeedChange={onSpeedChange}
          theme={theme}
        />
      )}
    </div>
  );
};
