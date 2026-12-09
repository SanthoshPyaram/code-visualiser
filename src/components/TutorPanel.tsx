import React from 'react';
import { BookOpen, CheckCircle2, CornerUpLeft, GitCommitHorizontal, RotateCcw, Terminal } from 'lucide-react';
import type { ExecutionStep, LineHighlightType } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface TutorPanelProps {
  steps: ExecutionStep[];
  currentStepIndex: number;
  onJumpToStep: (idx: number) => void;
  theme: ThemeMode;
}

const BADGE_MAP: Record<
  LineHighlightType,
  { label: string; lightColor: string; darkColor: string; lightBg: string; darkBg: string; icon: React.ReactNode }
> = {
  executing: {
    label: 'Executing Line',
    lightColor: 'text-amber-800',
    darkColor: 'text-amber-300',
    lightBg: 'bg-amber-50 border-amber-300',
    darkBg: 'bg-amber-500/15 border-amber-400/40',
    icon: <Terminal className="w-3.5 h-3.5 text-amber-500" />,
  },
  'recursive-call': {
    label: 'Method Call (Waiting on Child)',
    lightColor: 'text-sky-800',
    darkColor: 'text-sky-300',
    lightBg: 'bg-sky-50 border-sky-300',
    darkBg: 'bg-sky-500/15 border-sky-400/40',
    icon: <GitCommitHorizontal className="w-3.5 h-3.5 text-sky-500" />,
  },
  'base-case': {
    label: 'Base Case Triggered',
    lightColor: 'text-teal-800',
    darkColor: 'text-teal-300',
    lightBg: 'bg-teal-50 border-teal-300',
    darkBg: 'bg-teal-500/15 border-teal-400/40',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />,
  },
  return: {
    label: 'Returning Value Upward',
    lightColor: 'text-violet-800',
    darkColor: 'text-violet-300',
    lightBg: 'bg-violet-50 border-violet-300',
    darkBg: 'bg-violet-500/15 border-violet-400/40',
    icon: <CornerUpLeft className="w-3.5 h-3.5 text-violet-500" />,
  },
  backtrack: {
    label: 'Backtracking / Undo Choice',
    lightColor: 'text-rose-800',
    darkColor: 'text-rose-300',
    lightBg: 'bg-rose-50 border-rose-300',
    darkBg: 'bg-rose-500/15 border-rose-400/40',
    icon: <RotateCcw className="w-3.5 h-3.5 text-rose-500" />,
  },
};

export const TutorPanel: React.FC<TutorPanelProps> = ({
  steps,
  currentStepIndex,
  onJumpToStep,
  theme,
}) => {
  const isLight = theme === 'light';
  const current = steps[currentStepIndex];

  if (!current) {
    return (
      <div
        className={`flex flex-col items-center justify-center h-full text-center p-6 ${
          isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
        }`}
      >
        <BookOpen className="w-8 h-8 text-zinc-400 mb-2" />
        <p className={`text-sm font-semibold ${isLight ? 'text-zinc-800' : 'text-zinc-200'}`}>
          Step-by-Step Execution Trace
        </p>
        <p className="text-xs text-zinc-500 mt-1 max-w-xs">
          Compile and step through your code to read clear plain-English explanations for every line.
        </p>
      </div>
    );
  }

  const badge = BADGE_MAP[current.highlightType];
  const recentStart = Math.max(0, currentStepIndex - 14);
  const recent = steps.slice(recentStart, currentStepIndex + 1).reverse();

  return (
    <div
      className={`flex flex-col h-full overflow-hidden ${
        isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
      }`}
    >
      {/* Current Step Highlight Card */}
      <div
        className={`p-3 border-b shrink-0 ${
          isLight ? 'border-[#DCE5F5] bg-white' : 'border-[#1E2B45] bg-[#0F172A]'
        }`}
      >
        <div className={`rounded-xl border p-3.5 ${isLight ? badge.lightBg : badge.darkBg}`}>
          <div className="flex items-center justify-between mb-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                isLight ? badge.lightColor : badge.darkColor
              }`}
            >
              {badge.icon}
              {badge.label}
            </span>
            <span className="text-[11px] font-mono text-slate-500">
              Step {currentStepIndex + 1} / {steps.length}
            </span>
          </div>
          <p
            className={`text-sm leading-relaxed font-medium ${
              isLight ? 'text-slate-900' : 'text-slate-100'
            }`}
          >
            {current.explanation}
          </p>
        </div>
      </div>

      {/* Scrollable Execution Story */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Execution Timeline
        </div>
        {recent.map((st) => {
          const isCur = st.stepIndex === currentStepIndex;
          return (
            <button
              key={st.stepIndex}
              onClick={() => onJumpToStep(st.stepIndex)}
              className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition cursor-pointer ${
                isCur
                  ? isLight
                    ? 'bg-amber-50 border-amber-400 text-slate-900 shadow-xs'
                    : 'bg-[#131E36] border-amber-400/70 text-white shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                  : isLight
                  ? 'bg-white border-[#DCE5F5] text-slate-600 hover:bg-blue-50/40 hover:text-slate-900'
                  : 'bg-[#0F172A] border-[#1E2B45] text-slate-400 hover:bg-[#131E36] hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-0.5">
                <span>Step {st.stepIndex + 1} • Line {st.line}</span>
                <span className="uppercase">{st.highlightType}</span>
              </div>
              <div className="line-clamp-2">{st.explanation}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
