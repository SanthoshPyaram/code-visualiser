import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROBLEMS_DATABASE } from './data/problemsDatabase';
import { buildDefaultArgForType, compileJavaSource, detectUsesInput } from './engine/javaAst';
import { executeJavaProgram } from './engine/javaInterpreter';
import type { CompileRunResult, ExecutionMode, RecursionProblem } from './types/visualizer';
import { TopBar, type ActivePage, type ThemePalette, type WorkspaceKind } from './components/TopBar';
import { CodeEditorPanel, type ThemeMode } from './components/CodeEditorPanel';
import { RightVisualizerPanel } from './components/RightVisualizerPanel';
import { BottomControlBar } from './components/BottomControlBar';
import { ProblemLibraryPage } from './components/ProblemLibraryPage';
import { OwnCodeCompilerPage } from './components/OwnCodeCompilerPage';
import { PackagesLabPage } from './components/PackagesLabPage';
import { RecursionChatbotPage } from './components/RecursionChatbotPage';
import { PlacementStudio } from './components/placement/PlacementStudio';
import {
  loadDirHandleFromIdb,
  pickLocalDirectory,
  saveDirHandleToIdb,
  saveJavaCodeToChosenFolder,
  savePackageProjectToChosenFolder,
  saveSinglePackageFileToChosenFolder,
  suggestJavaFileName,
  supportsDirectoryPicker,
  type DirHandle,
  type SaveCodeResult,
  type SavePackageProjectResult,
} from './utils/fileSystemVault';

const INITIAL_PROBLEM =
  PROBLEMS_DATABASE.find((p) => p.id === 'm9-p1') ?? PROBLEMS_DATABASE[0];

const DEFAULT_OWN_CODE = `public class Main {
    public static void main(String[] args) {
        // Write or paste your Java code here and click Compile & Visualize
        System.out.println("Hello, JavaLens!");
    }
}`;

const OWN_CODE_STORAGE_KEY = 'jl_own_code_v1';
const OWN_STDIN_STORAGE_KEY = 'jl_own_stdin_v1';
const PALETTE_STORAGE_KEY = 'jl_theme_palette_v1';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [palette, setPalette] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
      if (saved === 'cobalt' || saved === 'emerald' || saved === 'violet' || saved === 'amber') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'cobalt';
  });
  const [workspace, setWorkspace] = useState<WorkspaceKind>('visualizer');
  const [activePage, setActivePage] = useState<ActivePage>('studio');
  const [previousPage, setPreviousPage] = useState<ActivePage>('studio');
  const [isVisualizerExpanded, setIsVisualizerExpanded] = useState<boolean>(false);

  const [code, setCode] = useState<string>(INITIAL_PROBLEM.code);
  const [activeProblem, setActiveProblem] = useState<RecursionProblem | undefined>(
    INITIAL_PROBLEM
  );
  const [mode, setMode] = useState<ExecutionMode>('visual');
  const [maxDepth, setMaxDepth] = useState<number>(30);
  const [standaloneCall, setStandaloneCall] = useState<string>('fact(4)');
  const [stdinInput, setStdinInput] = useState<string>('4');
  const [runKey, setRunKey] = useState<number>(1);
  const [result, setResult] = useState<CompileRunResult | null>(() =>
    executeJavaProgram(INITIAL_PROBLEM.code, { mode: 'visual', maxDepth: 30, stdinInput: '4' })
  );
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [ownCodeDir, setOwnCodeDir] = useState<DirHandle | null>(null);

  // Persistent Own Code sandbox state (stays in Own Code, never jumps away)
  const [ownCode, setOwnCode] = useState<string>(() => {
    try {
      return localStorage.getItem(OWN_CODE_STORAGE_KEY) ?? DEFAULT_OWN_CODE;
    } catch {
      return DEFAULT_OWN_CODE;
    }
  });
  const [ownStdin, setOwnStdin] = useState<string>(() => {
    try {
      return localStorage.getItem(OWN_STDIN_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [ownStandaloneCall, setOwnStandaloneCall] = useState<string>('solve(4)');

  useEffect(() => {
    try {
      localStorage.setItem(OWN_CODE_STORAGE_KEY, ownCode);
      localStorage.setItem(OWN_STDIN_STORAGE_KEY, ownStdin);
      localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      // ignore storage quota
    }
  }, [ownCode, ownStdin, palette]);

  useEffect(() => {
    void loadDirHandleFromIdb('own-java-code-folder').then((saved) => {
      if (saved) setOwnCodeDir(saved);
    });
  }, []);

  const handleChooseOwnCodeFolder = useCallback(async (): Promise<DirHandle | null> => {
    const picked = await pickLocalDirectory();
    if (picked) {
      setOwnCodeDir(picked);
      await saveDirHandleToIdb('own-java-code-folder', picked);
    }
    return picked;
  }, []);

  const handleSaveCodeToChosenFolder = useCallback(
    async (targetCode: string, customFileName?: string): Promise<SaveCodeResult> => {
      let activeDir = ownCodeDir;
      if (!activeDir && supportsDirectoryPicker()) {
        const picked = await pickLocalDirectory();
        if (picked) {
          activeDir = picked;
          setOwnCodeDir(picked);
          await saveDirHandleToIdb('own-java-code-folder', picked);
        }
      }
      const fname = customFileName?.trim() || suggestJavaFileName(targetCode);
      return saveJavaCodeToChosenFolder(activeDir, fname, targetCode);
    },
    [ownCodeDir]
  );

  const resolveOrPickOwnCodeDir = useCallback(async (): Promise<DirHandle | null> => {
    if (ownCodeDir) return ownCodeDir;
    if (supportsDirectoryPicker()) {
      const picked = await pickLocalDirectory();
      if (picked) {
        setOwnCodeDir(picked);
        await saveDirHandleToIdb('own-java-code-folder', picked);
        return picked;
      }
    }
    return null;
  }, [ownCodeDir]);

  const handleSaveSinglePackageFile = useCallback(
    async (relativePath: string, fileCode: string): Promise<SaveCodeResult> => {
      const activeDir = await resolveOrPickOwnCodeDir();
      return saveSinglePackageFileToChosenFolder(activeDir, relativePath, fileCode);
    },
    [resolveOrPickOwnCodeDir]
  );

  const handleSavePackageProject = useCallback(
    async (projectFiles: Array<{ path: string; code: string }>): Promise<SavePackageProjectResult> => {
      const activeDir = await resolveOrPickOwnCodeDir();
      return savePackageProjectToChosenFolder(activeDir, projectFiles);
    },
    [resolveOrPickOwnCodeDir]
  );

  const astPreview = useMemo(() => compileJavaSource(code), [code]);
  // Show errors strictly after compilation (before running), never while editing
  const compiledErrors = result?.errors ?? [];
  const usesInput = useMemo(() => detectUsesInput(code), [code]);

  useEffect(() => {
    if (astPreview.detectedEntryMode === 'standalone' && astPreview.standaloneSignature) {
      const sig = astPreview.standaloneSignature;
      if (!standaloneCall.trim().startsWith(`${sig.methodName}(`)) {
        const defaultArgs = sig.params.map((p) => buildDefaultArgForType(p.type)).join(', ');
        setStandaloneCall(`${sig.methodName}(${defaultArgs})`);
      }
    }
  }, [astPreview, standaloneCall]);

  const navigateTo = useCallback(
    (nextPage: ActivePage) => {
      setIsPlaying(false);
      setWorkspace('visualizer');
      if (nextPage !== activePage) {
        setPreviousPage(activePage);
        setActivePage(nextPage);
      }
    },
    [activePage]
  );

  const runCompilation = useCallback(
    (
      targetCode: string,
      targetMode: ExecutionMode,
      targetDepth: number,
      targetCall: string,
      targetStdin: string
    ) => {
      setIsPlaying(false);
      const res = executeJavaProgram(targetCode, {
        mode: targetMode,
        maxDepth: targetDepth,
        standaloneCall: targetCall,
        stdinInput: targetStdin,
      });
      setResult(res);
      setCurrentStepIndex(0);
      setRunKey((k) => k + 1);
    },
    []
  );

  const handleCompileAndRun = useCallback(() => {
    runCompilation(code, mode, maxDepth, standaloneCall, stdinInput);
  }, [code, mode, maxDepth, standaloneCall, stdinInput, runCompilation]);

  const handleModeChange = (newMode: ExecutionMode) => {
    setMode(newMode);
    runCompilation(code, newMode, maxDepth, standaloneCall, stdinInput);
  };

  const handleSelectProblem = (problem: RecursionProblem) => {
    setActiveProblem(problem);
    setCode(problem.code);
    const callToUse = problem.defaultCall ?? standaloneCall;
    if (problem.defaultCall) setStandaloneCall(problem.defaultCall);
    setWorkspace('visualizer');
    setActivePage('studio');
    setMode('visual');
    runCompilation(problem.code, 'visual', maxDepth, callToUse, stdinInput);
  };

  const handleSendFromPlacementToVisualizer = (customCode: string, customStdin: string) => {
    setActiveProblem(undefined);
    setCode(customCode);
    setStdinInput(customStdin);
    setMode('visual');
    setWorkspace('visualizer');
    setActivePage('studio');
    runCompilation(customCode, 'visual', maxDepth, standaloneCall, customStdin);
  };

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    if (activeProblem && newCode !== activeProblem.code) {
      setActiveProblem(undefined);
    }
  };

  const steps = result?.steps ?? [];
  const currentStep = mode === 'visual' ? steps[currentStepIndex] : undefined;

  useEffect(() => {
    if (
      !isPlaying ||
      mode !== 'visual' ||
      steps.length === 0 ||
      workspace !== 'visualizer' ||
      activePage !== 'studio'
    ) {
      return;
    }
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
  }, [isPlaying, mode, speed, steps.length, workspace, activePage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        (e.target as HTMLElement)?.closest('.cm-editor');
      if (
        isEditable ||
        mode !== 'visual' ||
        steps.length === 0 ||
        workspace !== 'visualizer' ||
        activePage !== 'studio'
      ) {
        return;
      }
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
  }, [mode, steps.length, workspace, activePage]);

  const isLight = theme === 'light';

  return (
    <div
      data-accent={palette}
      className={`h-screen w-screen flex flex-col overflow-hidden transition-colors duration-200 ${
        isLight
          ? 'theme-light app-shell-light text-[#0F172A]'
          : 'theme-dark app-shell-dark text-[#F1F5F9]'
      }`}
    >
      {/* Top Navigation & Workspace Switcher */}
      <TopBar
        workspace={workspace}
        onWorkspaceChange={(ws) => {
          setIsPlaying(false);
          setWorkspace(ws);
        }}
        activePage={activePage}
        onPageChange={navigateTo}
        mode={mode}
        onModeChange={handleModeChange}
        maxDepth={maxDepth}
        onMaxDepthChange={setMaxDepth}
        onCompileAndRun={handleCompileAndRun}
        totalProblems={PROBLEMS_DATABASE.length}
        activeProblemTitle={activeProblem?.title}
        detectedEntryMode={astPreview.detectedEntryMode}
        standaloneCall={standaloneCall}
        onStandaloneCallChange={setStandaloneCall}
        standaloneSignature={astPreview.standaloneSignature}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        palette={palette}
        onPaletteChange={setPalette}
      />

      {/* ==================== WORKSPACE A: VISUAL STUDIO ==================== */}
      <AnimatePresence mode="wait">
        {workspace === 'visualizer' && (
          <motion.div
            key={`vis-${activePage}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            {activePage === 'studio' && (
              <>
                <main className="flex-1 min-h-0 p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
                  {!isVisualizerExpanded && (
                    <section className="lg:col-span-5 min-h-0 h-full">
                      <CodeEditorPanel
                        code={code}
                        onChange={handleCodeChange}
                        activeLine={currentStep?.line}
                        highlightType={currentStep?.highlightType}
                        inlineVars={currentStep?.inlineVars}
                        isPausedWaiting={currentStep?.highlightType === 'recursive-call'}
                        errors={compiledErrors}
                        detectedEntryMode={astPreview.detectedEntryMode}
                        theme={theme}
                        usesInput={usesInput}
                        stdinInput={stdinInput}
                        onStdinChange={setStdinInput}
                        saveFolderName={ownCodeDir?.name}
                        onChooseSaveFolder={handleChooseOwnCodeFolder}
                        onSaveCodeToFolder={handleSaveCodeToChosenFolder}
                      />
                    </section>
                  )}

                  <section
                    className={`${
                      isVisualizerExpanded ? 'lg:col-span-12' : 'lg:col-span-7'
                    } min-h-0 h-full`}
                  >
                    <RightVisualizerPanel
                      steps={steps}
                      currentStepIndex={currentStepIndex}
                      onJumpToStep={(idx) => {
                        setIsPlaying(false);
                        setCurrentStepIndex(idx);
                      }}
                      compileErrors={compiledErrors}
                      theme={theme}
                      runKey={runKey}
                      isExpanded={isVisualizerExpanded}
                      onToggleExpand={() => setIsVisualizerExpanded((e) => !e)}
                    />
                  </section>
                </main>

                <footer className="px-3 pb-3 shrink-0">
                  <BottomControlBar
                    mode={mode}
                    result={result}
                    currentStepIndex={currentStepIndex}
                    isPlaying={isPlaying}
                    speed={speed}
                    onCompileAndRun={handleCompileAndRun}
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
                    onSpeedChange={setSpeed}
                    theme={theme}
                  />
                </footer>
              </>
            )}

            {activePage === 'own-code' && (
              <OwnCodeCompilerPage
                theme={theme}
                maxDepth={maxDepth}
                ownCode={ownCode}
                onOwnCodeChange={setOwnCode}
                ownStdin={ownStdin}
                onOwnStdinChange={setOwnStdin}
                ownStandaloneCall={ownStandaloneCall}
                onOwnStandaloneCallChange={setOwnStandaloneCall}
                speed={speed}
                onSpeedChange={setSpeed}
                onBack={() => setActivePage('studio')}
                saveFolderName={ownCodeDir?.name}
                onChooseSaveFolder={handleChooseOwnCodeFolder}
                onSaveCodeToFolder={handleSaveCodeToChosenFolder}
              />
            )}

            {activePage === 'packages' && (
              <PackagesLabPage
                theme={theme}
                maxDepth={maxDepth}
                onBack={() => setActivePage('studio')}
                saveFolderName={ownCodeDir?.name}
                onChooseSaveFolder={handleChooseOwnCodeFolder}
                onSaveSinglePackageFile={handleSaveSinglePackageFile}
                onSavePackageProject={handleSavePackageProject}
              />
            )}

            {activePage === 'library' && (
              <ProblemLibraryPage
                onSelectProblem={handleSelectProblem}
                onBack={() => setActivePage('studio')}
                activeProblemId={activeProblem?.id}
                theme={theme}
              />
            )}

            {activePage === 'chatbot' && (
              <RecursionChatbotPage
                onBack={() => setActivePage(previousPage !== 'chatbot' ? previousPage : 'studio')}
                onClose={() => setActivePage('studio')}
                code={code}
                result={result}
                currentStep={currentStep}
                onSelectProblem={handleSelectProblem}
                theme={theme}
              />
            )}
          </motion.div>
        )}

        {/* ==================== WORKSPACE B: 100-DAY PLACEMENT ==================== */}
        {workspace === 'placement' && (
          <motion.div
            key="placement"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            <PlacementStudio
              theme={theme}
              onSendCodeToVisualizer={handleSendFromPlacementToVisualizer}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
