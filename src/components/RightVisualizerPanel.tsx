import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Columns2, GitBranch, LayoutGrid } from 'lucide-react';
import type { ExecutionStep } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';
import { RecursionTreeView } from './RecursionTreeView';
import { DataStructureView } from './DataStructureView';
import { TutorPanel } from './TutorPanel';

export type RightTab = 'split' | 'tree' | 'structures' | 'tutor';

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
      hasOopOrStrings = 'Java OOPs & Heap';
    }
    if (ds.stringBuilders.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'StringBuilder Buffer';
    }
    if (ds.strings.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'String Pool & Chars';
    }
    if (ds.arrays.length > 0) return { tab: 'structures', reason: 'Array' };
    if (ds.memoTables.length > 0) return { tab: 'structures', reason: 'DP / Map Cache' };
    if (ds.lists.length > 0 && !hasOopOrStrings) {
      hasOopOrStrings = 'Java Collections';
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
  return { tab: 'tree', reason: 'Recursion Tree' };
}

interface RightVisualizerPanelProps {
  steps: ExecutionStep[];
  currentStepIndex: number;
  onJumpToStep: (idx: number) => void;
  theme: ThemeMode;
  runKey: number;
}

export const RightVisualizerPanel: React.FC<RightVisualizerPanelProps> = ({
  steps,
  currentStepIndex,
  onJumpToStep,
  theme,
  runKey,
}) => {
  const isLight = theme === 'light';
  const recommended = useMemo(() => detectRecommendedVisualizerTab(steps), [steps]);
  const [activeTab, setActiveTab] = useState<RightTab>(recommended.tab);

  // Automatically jump to Matrix/Array/Tree/Graph view when a matching program runs
  useEffect(() => {
    setActiveTab(recommended.tab);
  }, [runKey, recommended.tab]);

  const current = steps[currentStepIndex];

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

  const isHanoi =
    (current?.consoleOutput ?? '').includes('Move disk ') ||
    (current?.callStack ?? []).some((f) => f.methodName.toLowerCase().includes('hanoi'));

  const hasVisualStructures =
    dsCount > 0 || (current?.dataStructures.classHierarchy.length ?? 0) > 0 || isHanoi;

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

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border shadow-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1E293B]/60 border-slate-800'
      }`}
    >
      {/* Tab Bar */}
      <div
        className={`flex items-center overflow-x-auto border-b px-2 pt-1.5 gap-1 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
        }`}
      >
        <button
          onClick={() => setActiveTab('tree')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-t-lg border-b-2 transition shrink-0 cursor-pointer ${
            activeTab === 'tree'
              ? isLight
                ? 'text-amber-700 border-amber-500 bg-white'
                : 'text-amber-300 border-amber-400 bg-[#1E293B]/80'
              : isLight
              ? 'text-slate-600 border-transparent hover:text-slate-900'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          Recursion Tree
        </button>

        <button
          onClick={() => setActiveTab('structures')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-t-lg border-b-2 transition shrink-0 cursor-pointer ${
            activeTab === 'structures'
              ? isLight
                ? 'text-sky-700 border-sky-500 bg-white'
                : 'text-sky-300 border-sky-400 bg-[#1E293B]/80'
              : isLight
              ? 'text-slate-600 border-transparent hover:text-slate-900'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          All-Java Visuals (OOP / Strings / DS)
          {dsCount > 0 && (
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                isLight ? 'bg-sky-100 text-sky-800' : 'bg-sky-500/20 text-sky-300'
              }`}
            >
              {dsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('split')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-t-lg border-b-2 transition shrink-0 cursor-pointer ${
            activeTab === 'split'
              ? isLight
                ? 'text-indigo-700 border-indigo-500 bg-white'
                : 'text-indigo-300 border-indigo-400 bg-[#1E293B]/80'
              : isLight
              ? 'text-slate-600 border-transparent hover:text-slate-900'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          <Columns2 className="w-3.5 h-3.5" />
          Split View
        </button>

        <button
          onClick={() => setActiveTab('tutor')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-t-lg border-b-2 transition shrink-0 cursor-pointer ${
            activeTab === 'tutor'
              ? isLight
                ? 'text-emerald-700 border-emerald-500 bg-white'
                : 'text-emerald-300 border-emerald-400 bg-[#1E293B]/80'
              : isLight
              ? 'text-slate-600 border-transparent hover:text-slate-900'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Explain Like I&apos;m 10
        </button>

        {recommended.reason && recommended.tab === 'structures' && (
          <span
            className={`ml-auto mr-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
              isLight ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'bg-sky-500/15 text-sky-300'
            }`}
          >
            Auto: {recommended.reason}
          </span>
        )}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'split' && (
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
              className={`h-[46%] min-h-0 overflow-hidden border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              {hasVisualStructures ? (
                <DataStructureView
                  dataStructures={current?.dataStructures ?? emptyDS}
                  inlineVars={current?.inlineVars ?? {}}
                  consoleOutput={current?.consoleOutput ?? ''}
                  callStack={current?.callStack ?? []}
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

        {activeTab === 'tree' && (
          <RecursionTreeView
            treeNodes={current?.treeNodes ?? {}}
            rootNodeId={current?.rootNodeId}
            activeNodeId={current?.activeNodeId}
            theme={theme}
          />
        )}

        {activeTab === 'structures' && (
          <DataStructureView
            dataStructures={current?.dataStructures ?? emptyDS}
            inlineVars={current?.inlineVars ?? {}}
            consoleOutput={current?.consoleOutput ?? ''}
            callStack={current?.callStack ?? []}
            theme={theme}
          />
        )}

        {activeTab === 'tutor' && (
          <TutorPanel
            steps={steps}
            currentStepIndex={currentStepIndex}
            onJumpToStep={onJumpToStep}
            theme={theme}
          />
        )}
      </div>
    </div>
  );
};
