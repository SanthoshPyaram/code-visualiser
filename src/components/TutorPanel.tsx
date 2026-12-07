import React from 'react';
import { BookOpen, CheckCircle2, CornerUpLeft, GitCommitHorizontal, RotateCcw, Sparkles } from 'lucide-react';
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
    darkBg: 'bg-amber-500/15 border-amber-500/40',
    icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" />,
  },
  'recursive-call': {
    label: 'Recursive Call (Pausing Parent)',
    lightColor: 'text-sky-800',
    darkColor: 'text-sky-300',
    lightBg: 'bg-sky-50 border-sky-300',
    darkBg: 'bg-sky-500/15 border-sky-500/40',
    icon: <GitCommitHorizontal className="w-3.5 h-3.5 text-sky-500" />,
  },
  'base-case': {
    label: 'Base Case Triggered!',
    lightColor: 'text-emerald-800',
    darkColor: 'text-emerald-300',
    lightBg: 'bg-emerald-50 border-emerald-300',
    darkBg: 'bg-emerald-500/15 border-emerald-500/40',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />,
  },
  return: {
    label: 'Returning Value Upward',
    lightColor: 'text-purple-800',
    darkColor: 'text-purple-300',
    lightBg: 'bg-purple-50 border-purple-300',
    darkBg: 'bg-purple-500/15 border-purple-500/40',
    icon: <CornerUpLeft className="w-3.5 h-3.5 text-purple-500" />,
  },
  backtrack: {
    label: 'Backtracking / Undo Choice',
    lightColor: 'text-rose-800',
    darkColor: 'text-rose-300',
    lightBg: 'bg-rose-50 border-rose-300',
    darkBg: 'bg-rose-500/15 border-rose-500/40',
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
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <BookOpen className="w-8 h-8 text-slate-400 mb-2" />
        <p className={`text-sm font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
          &quot;Explain Like I&apos;m 10&quot; Live Narrator
        </p>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Compile and step through your Java code to get plain-English explanations for every line.
        </p>
      </div>
    );
  }

  const badge = BADGE_MAP[current.highlightType];
  const recentStart = Math.max(0, currentStepIndex - 12);
  const recent = steps.slice(recentStart, currentStepIndex + 1).reverse();

  return (
    <div
      className={`flex flex-col h-full overflow-hidden ${
        isLight ? 'bg-slate-50/70' : 'bg-[#0B1120]/50'
      }`}
    >
      {/* Current Step Highlight Card */}
      <div
        className={`p-3 border-b shrink-0 ${
          isLight ? 'border-slate-200 bg-white' : 'border-slate-800'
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
          Execution Timeline Story
        </div>
        {recent.map((st) => {
          const isCur = st.stepIndex === currentStepIndex;
          return (
            <button
              key={st.stepIndex}
              onClick={() => onJumpToStep(st.stepIndex)}
              className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition cursor-pointer ${
                isCur
                  ? isLight
                    ? 'bg-amber-50 border-amber-400 text-slate-900 shadow-xs'
                    : 'bg-slate-800/90 border-amber-500/50 text-slate-100'
                  : isLight
                  ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  : 'bg-[#0F172A]/70 border-slate-800/80 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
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
