import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Columns2, Eye, GitBranch, Maximize2, Minimize2 } from 'lucide-react';
import type { ExecutionStep } from '../types/visualizer';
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
  theme: ThemeMode;
  runKey: number;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const RightVisualizerPanel: React.FC<RightVisualizerPanelProps> = ({
  steps,
  currentStepIndex,
  onJumpToStep,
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
          ? 'bg-white text-zinc-900 shadow-2xs border border-[#E5E2DC]'
          : 'bg-[#1A1E26] text-teal-300 border border-[#2C323F]'
        : isLight
        ? 'text-zinc-600 hover:text-zinc-900 hover:bg-white/60 border border-transparent'
        : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1A1E26]/50 border border-transparent'
    }`;

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border ${
        isLight
          ? 'bg-white border-[#E5E2DC] shadow-2xs'
          : 'bg-[#13161B] border-[#262B36] shadow-sm'
      }`}
    >
      {/* Clean Minimal View Bar (No Recursion/OOPs topic headings) */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-2.5 py-1.5 shrink-0 ${
          isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#0F1217] border-[#262B36]'
        }`}
      >
        <div className="flex items-center gap-1 overflow-x-auto">
          <button onClick={() => setViewTab('auto')} className={tabClass(viewTab === 'auto')}>
            <Eye className={`w-3.5 h-3.5 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
            Visual Output
          </button>

          <button onClick={() => setViewTab('tree')} className={tabClass(viewTab === 'tree')}>
            <GitBranch className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
            Call Tree
          </button>

          <button onClick={() => setViewTab('split')} className={tabClass(viewTab === 'split')}>
            <Columns2 className={`w-3.5 h-3.5 ${isLight ? 'text-sky-700' : 'text-sky-400'}`} />
            Split
          </button>

          <button onClick={() => setViewTab('tutor')} className={tabClass(viewTab === 'tutor')}>
            <BookOpen className={`w-3.5 h-3.5 ${isLight ? 'text-violet-700' : 'text-violet-400'}`} />
            Step Trace
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {current && (
            <span
              className={`hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded-md border ${
                isLight
                  ? 'bg-white border-[#E5E2DC] text-zinc-600'
                  : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400'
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
                  ? 'bg-white border-[#E5E2DC] text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400 hover:text-zinc-100 hover:bg-[#222732]'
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
      </div>
    </div>
  );
};
