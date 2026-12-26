import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookOpen, Columns2, Eye, GitBranch, Maximize2, Minimize2 } from 'lucide-react';
import type { CompileError, ExecutionStep } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';
import { RecursionTreeView } from './RecursionTreeView';
import { DataStructureView } from './DataStructureView';
import { TutorPanel } from './TutorPanel';

export type RightTab = 'split' | 'tree' | 'structures' | 'tutor';
type ViewTab = 'auto' | 'tree' | 'split' | 'tutor';

export function detectRecommendedVisualizerTab(steps: ExecutionStep[]): {
  tab: RightTab;
  reason?: string;
} {
  let hasOopOrStrings: string | undefined;
  for (const st of steps) {
    const ds = st.dataStructures;
    if (ds.graphs.length > 0) return { tab: 'structures', reason: 'Graph' };
    if (ds.binaryTrees.length > 0) return { tab: 'structures', reason: 'Binary Tree' };
    if (ds.linkedLists.length > 0) return { tab: 'structures', reason: 'Linked List' };
    if (ds.grids.length > 0) {
      const g = ds.grids[0];
      return {
        tab: 'structures',
        reason: g.isChessboard ? 'Chessboard' : g.isSudoku ? 'Sudoku Grid' : '2D Matrix',
      };
    }
    if (ds.classHierarchy.length > 0 || ds.heapObjects.length > 0) {
      hasOopOrStrings = 'Objects & Classes';
    }
    if (ds.stringBuilders.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'StringBuilder';
    }
    if (ds.strings.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'Strings';
    }
    if (ds.arrays.length > 0) return { tab: 'structures', reason: 'Array' };
    if (ds.memoTables.length > 0) return { tab: 'structures', reason: 'Map / Cache' };
    if (ds.lists.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'Collections';
    }
    if (
      st.consoleOutput.includes('Move disk ') ||
      st.callStack.some((f) => f.methodName.toLowerCase().includes('hanoi'))
    ) {
      return { tab: 'structures', reason: 'Tower of Hanoi' };
    }
  }
  if (hasOopOrStrings) {
    return { tab: 'structures', reason: hasOopOrStrings };
  }
  return { tab: 'tree', reason: 'Call Tree' };
}

interface RightVisualizerPanelProps {
  steps: ExecutionStep[];
  currentStepIndex: number;
  onJumpToStep: (idx: number) => void;
  compileErrors?: CompileError[];
  theme: ThemeMode;
  runKey: number;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const RightVisualizerPanel: React.FC<RightVisualizerPanelProps> = ({
  steps,
  currentStepIndex,
  onJumpToStep,
  compileErrors = [],
  theme,
  runKey,
  isExpanded = false,
  onToggleExpand,
}) => {
  const isLight = theme === 'light';
  const recommended = useMemo(() => detectRecommendedVisualizerTab(steps), [steps]);
  const [viewTab, setViewTab] = useState<ViewTab>('auto');

  const hasMultiNodeTree = useMemo(
    () => steps.some((st) => Object.keys(st.treeNodes).length > 1),
    [steps]
  );

  // Reset to smart auto-visual whenever user compiles new code
  useEffect(() => {
    setViewTab('auto');
  }, [runKey, recommended.tab]);

  const current = steps[currentStepIndex];

  const emptyDS = {
    arrays: [],
    grids: [],
    lists: [],
    linkedLists: [],
    binaryTrees: [],
    graphs: [],
    memoTables: [],
    strings: [],
    stringBuilders: [],
    heapObjects: [],
    classHierarchy: [],
  };

  const isHanoi =
    (current?.consoleOutput ?? '').includes('Move disk ') ||
    (current?.callStack ?? []).some((f) => f.methodName.toLowerCase().includes('hanoi'));

  const dsCount = current
    ? current.dataStructures.arrays.length +
      current.dataStructures.grids.length +
      current.dataStructures.lists.length +
      current.dataStructures.linkedLists.length +
      current.dataStructures.binaryTrees.length +
      current.dataStructures.graphs.length +
      current.dataStructures.memoTables.length +
      current.dataStructures.strings.length +
      current.dataStructures.stringBuilders.length +
      current.dataStructures.heapObjects.length
    : 0;

  const hasVisualStructures =
    dsCount > 0 || (current?.dataStructures.classHierarchy.length ?? 0) > 0 || isHanoi;

  // In 'auto' mode, pick the exact visual that matches the user's compiled code
  const autoShowsTree = recommended.tab === 'tree' && hasMultiNodeTree;

  const tabClass = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer ${
      active
        ? isLight
          ? 'bg-blue-600 text-white shadow-xs'
          : 'bg-sky-500/20 text-sky-300 border border-sky-400/50 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
        : isLight
        ? 'text-slate-600 hover:text-slate-900 hover:bg-blue-50/70 border border-transparent'
        : 'text-slate-400 hover:text-slate-100 hover:bg-[#162038] border border-transparent'
    }`;

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border ${
        isLight
          ? 'bg-white border-[#DCE5F5] shadow-sm'
          : 'bg-[#0F172A] border-[#1E2B45] shadow-md'
      }`}
    >
      {/* Clean Minimal View Bar */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-2.5 py-1.5 shrink-0 ${
          isLight ? 'bg-[#F7FAFF] border-[#DCE5F5]' : 'bg-[#0B1120] border-[#1E2B45]'
        }`}
      >
        <div className="flex items-center gap-1 overflow-x-auto">
          <button onClick={() => setViewTab('auto')} className={tabClass(viewTab === 'auto')}>
            <Eye className={`w-3.5 h-3.5 ${viewTab === 'auto' ? '' : isLight ? 'text-blue-600' : 'text-sky-400'}`} />
            Visual Output
          </button>

          <button onClick={() => setViewTab('tree')} className={tabClass(viewTab === 'tree')}>
            <GitBranch className={`w-3.5 h-3.5 ${viewTab === 'tree' ? '' : isLight ? 'text-amber-600' : 'text-amber-400'}`} />
            Call Tree
          </button>

          <button onClick={() => setViewTab('split')} className={tabClass(viewTab === 'split')}>
            <Columns2 className={`w-3.5 h-3.5 ${viewTab === 'split' ? '' : isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            Split
          </button>

          <button onClick={() => setViewTab('tutor')} className={tabClass(viewTab === 'tutor')}>
            <BookOpen className={`w-3.5 h-3.5 ${viewTab === 'tutor' ? '' : isLight ? 'text-violet-600' : 'text-violet-400'}`} />
            Step Trace
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {current && (
            <span
              className={`hidden sm:inline-block text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              }`}
            >
              L{current.line}
            </span>
          )}
          {onToggleExpand && (
            <button
              onClick={onToggleExpand}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isLight
                  ? 'bg-white border-[#DCE5F5] text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                  : 'bg-[#131E36] border-[#293A5C] text-slate-300 hover:text-sky-300 hover:bg-[#192745]'
              }`}
              title={isExpanded ? 'Restore Split View' : 'Expand Visualization Canvas'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {steps.length === 0 && compileErrors.length > 0 ? (
          <div className={`h-full overflow-y-auto p-5 ${isLight ? 'canvas-dots-light' : 'canvas-dots-dark'}`}>
            <div
              className={`rounded-2xl border-2 p-5 max-w-2xl mx-auto ${
                isLight
                  ? 'bg-rose-50 border-rose-400 text-rose-950 shadow-sm'
                  : 'bg-rose-950/60 border-rose-500/70 text-rose-100 shadow-lg'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isLight ? 'bg-rose-600 text-white' : 'bg-rose-500/30 text-rose-200 border border-rose-400'
                  }`}
                >
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold">
                    Compilation Failed ({compileErrors.length} error{compileErrors.length > 1 ? 's' : ''})
                  </h3>
                  <p className={`text-xs ${isLight ? 'text-rose-800' : 'text-rose-200/80'}`}>
                    Fix the compiler error{compileErrors.length > 1 ? 's' : ''} below to run and visualize your program.
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {compileErrors.map((err, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs ${
                      isLight
                        ? 'bg-white border-rose-300 text-rose-950'
                        : 'bg-[#0B1222] border-rose-500/50 text-rose-100'
                    }`}
                  >
                    <span className={`font-black mr-1.5 ${isLight ? 'text-rose-700' : 'text-rose-300'}`}>
                      Line {err.line}
                      {err.column ? `:${err.column}` : ''}:
                    </span>
                    <span>{err.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {viewTab === 'auto' &&
              (autoShowsTree ? (
                <RecursionTreeView
                  treeNodes={current?.treeNodes ?? {}}
                  rootNodeId={current?.rootNodeId}
                  activeNodeId={current?.activeNodeId}
                  theme={theme}
                />
              ) : (
                <DataStructureView
                  dataStructures={current?.dataStructures ?? emptyDS}
                  inlineVars={current?.inlineVars ?? {}}
                  consoleOutput={current?.consoleOutput ?? ''}
                  callStack={current?.callStack ?? []}
                  stepExplanation={current?.explanation}
                  currentLine={current?.line}
                  highlightType={current?.highlightType}
                  stepIndex={currentStepIndex}
                  theme={theme}
                />
              ))}

            {viewTab === 'tree' && (
              <RecursionTreeView
                treeNodes={current?.treeNodes ?? {}}
                rootNodeId={current?.rootNodeId}
                activeNodeId={current?.activeNodeId}
                theme={theme}
              />
            )}

            {viewTab === 'split' && (
              <div className="flex flex-col h-full">
                <div className="flex-1 min-h-0 overflow-hidden">
                  <RecursionTreeView
                    treeNodes={current?.treeNodes ?? {}}
                    rootNodeId={current?.rootNodeId}
                    activeNodeId={current?.activeNodeId}
                    theme={theme}
                  />
                </div>
                <div
                  className={`h-[48%] min-h-0 overflow-hidden border-t ${
                    isLight ? 'border-[#E5E2DC]' : 'border-[#262B36]'
                  }`}
                >
                  {hasVisualStructures || Object.keys(current?.inlineVars ?? {}).length > 0 ? (
                    <DataStructureView
                      dataStructures={current?.dataStructures ?? emptyDS}
                      inlineVars={current?.inlineVars ?? {}}
                      consoleOutput={current?.consoleOutput ?? ''}
                      callStack={current?.callStack ?? []}
                      stepExplanation={current?.explanation}
                      currentLine={current?.line}
                      highlightType={current?.highlightType}
                      stepIndex={currentStepIndex}
                      theme={theme}
                    />
                  ) : (
                    <TutorPanel
                      steps={steps}
                      currentStepIndex={currentStepIndex}
                      onJumpToStep={onJumpToStep}
                      theme={theme}
                    />
                  )}
                </div>
              </div>
            )}

            {viewTab === 'tutor' && (
              <TutorPanel
                steps={steps}
                currentStepIndex={currentStepIndex}
                onJumpToStep={onJumpToStep}
                theme={theme}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};
