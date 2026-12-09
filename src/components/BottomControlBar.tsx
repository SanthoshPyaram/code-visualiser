import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Terminal,
  Zap,
} from 'lucide-react';
import type { CompileRunResult, ExecutionMode } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface BottomControlBarProps {
  mode: ExecutionMode;
  result: CompileRunResult | null;
  currentStepIndex: number;
  isPlaying: boolean;
  speed: number;
  onCompileAndRun: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onScrub: (idx: number) => void;
  onSpeedChange: (spd: number) => void;
  theme: ThemeMode;
}

export const BottomControlBar: React.FC<BottomControlBarProps> = ({
  mode,
  result,
  currentStepIndex,
  isPlaying,
  speed,
  onCompileAndRun,
  onStepBack,
  onStepForward,
  onTogglePlay,
  onReset,
  onScrub,
  onSpeedChange,
  theme,
}) => {
  const isLight = theme === 'light';
  const [expandedConsole, setExpandedConsole] = useState(false);

  const steps = result?.steps ?? [];
  const currentStep = steps[currentStepIndex];

  const liveMetrics =
    mode === 'visual' && currentStep
      ? currentStep.metrics
      : {
          totalCalls: result?.totalCalls ?? 0,
          maxDepth: result?.maxDepth ?? 0,
          baseCasesHit: result?.baseCasesHit ?? 0,
        };

  const consoleText =
    mode === 'visual' && currentStep
      ? currentStep.consoleOutput
      : result?.consoleOutput ?? '';

  const statusLabel = !result
    ? 'Ready'
    : result.errors.length > 0
    ? 'Compile / Input Error'
    : result.stackOverflow
    ? 'StackOverflowError'
    : mode === 'fast'
    ? `Executed (${result.executionTimeMs}ms)`
    : 'Compiled';

  const statusColor = !result
    ? 'text-slate-500'
    : result.errors.length > 0 || result.stackOverflow
    ? isLight
      ? 'text-rose-700'
      : 'text-rose-400'
    : isLight
    ? 'text-emerald-700'
    : 'text-emerald-400';

  const slower = () => {
    const step = speed <= 0.5 ? 0.05 : 0.25;
    onSpeedChange(Math.max(0.1, Number((speed - step).toFixed(2))));
  };

  const faster = () => {
    const step = speed < 0.5 ? 0.05 : 0.25;
    onSpeedChange(Math.min(4, Number((speed + step).toFixed(2))));
  };

  return (
    <div
      className={`border rounded-xl overflow-hidden shrink-0 ${
        isLight
          ? 'bg-white border-[#DCE5F5] shadow-sm'
          : 'bg-[#0F172A] border-[#1E2B45] shadow-md'
      }`}
    >
      {/* StackOverflowError Explained Banner */}
      {result?.stackOverflow && (
        <div
          className={`px-4 py-2 border-b flex items-start gap-3 ${
            isLight
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-rose-950/60 border-rose-500/40 text-rose-100'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`}
          />
          <div className="text-xs">
            <span className={`font-bold ${isLight ? 'text-rose-700' : 'text-rose-300'}`}>
              StackOverflowError:{' '}
            </span>
            {result.stackOverflowReason}
          </div>
        </div>
      )}

      {/* Playback & Scrubber Bar */}
      <div
        className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-3 ${
          isLight ? 'border-[#DCE5F5] bg-[#F7FAFF]' : 'border-[#1E2B45] bg-[#0B1120]'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            onClick={onCompileAndRun}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            {mode === 'visual' ? 'Compile & Visualize' : 'Compile & Run'}
          </button>

          {mode === 'visual' && (
            <>
              <div className={`h-5 w-px mx-1 ${isLight ? 'bg-[#DCE5F5]' : 'bg-[#1E2B45]'}`} />
              <button
                onClick={onStepBack}
                disabled={currentStepIndex <= 0 || steps.length === 0}
                className={`p-1.5 rounded-lg disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed ${
                  isLight
                    ? 'bg-white border border-[#DCE5F5] hover:bg-blue-50 text-slate-800'
                    : 'bg-[#131E36] border border-[#293A5C] hover:bg-[#1B2B4B] text-slate-200'
                }`}
                title="Step Backward (Left Arrow)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={onTogglePlay}
                disabled={steps.length === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-35 text-white font-bold text-xs transition shadow-xs cursor-pointer disabled:cursor-not-allowed"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                onClick={onStepForward}
                disabled={currentStepIndex >= steps.length - 1 || steps.length === 0}
                className={`p-1.5 rounded-lg disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed ${
                  isLight
                    ? 'bg-white border border-[#DCE5F5] hover:bg-blue-50 text-slate-800'
                    : 'bg-[#131E36] border border-[#293A5C] hover:bg-[#1B2B4B] text-slate-200'
                }`}
                title="Step Forward (Right Arrow)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReset}
                disabled={steps.length === 0}
                className={`p-1.5 rounded-lg disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed ${
                  isLight
                    ? 'bg-white border border-[#DCE5F5] hover:bg-blue-50 text-slate-700'
                    : 'bg-[#131E36] border border-[#293A5C] hover:bg-[#1B2B4B] text-slate-300'
                }`}
                title="Reset to Step 1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Scrubber */}
        {mode === 'visual' && (
          <div className="flex items-center gap-3 flex-1 min-w-[180px] max-w-md">
            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={steps.length > 0 ? currentStepIndex : 0}
              onChange={(e) => onScrub(Number(e.target.value))}
              disabled={steps.length === 0}
              className={`flex-1 accent-blue-600 h-1.5 rounded-lg cursor-pointer ${
                isLight ? 'bg-blue-100' : 'bg-[#1E2B45]'
              }`}
            />
            <span
              className={`font-mono text-[11px] font-bold tabular-nums shrink-0 min-w-[88px] text-right ${
                isLight ? 'text-slate-700' : 'text-slate-200'
              }`}
            >
              Step {steps.length > 0 ? currentStepIndex + 1 : 0} / {steps.length}
            </span>
          </div>
        )}

        {/* Speed Control: 0.1x minimum up to 4x */}
        {mode === 'visual' && (
          <div className="flex items-center gap-1.5 text-xs">
            <Gauge className={`w-3.5 h-3.5 ${isLight ? 'text-blue-600' : 'text-sky-400'}`} />
            <button
              onClick={() => onSpeedChange(0.1)}
              className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-bold transition cursor-pointer ${
                speed === 0.1
                  ? 'bg-blue-600 text-white border-blue-600'
                  : isLight
                  ? 'bg-white border-[#DCE5F5] text-slate-600 hover:bg-blue-50'
                  : 'bg-[#131E36] border-[#293A5C] text-slate-300 hover:text-white'
              }`}
              title="Set ultra-slow 0.1x speed"
            >
              0.1x
            </button>
            <button
              onClick={slower}
              disabled={speed <= 0.1}
              className={`w-6 h-6 rounded-md border flex items-center justify-center font-bold transition cursor-pointer disabled:opacity-35 ${
                isLight
                  ? 'bg-white border-[#DCE5F5] hover:bg-blue-50 text-slate-800'
                  : 'bg-[#131E36] border-[#293A5C] hover:bg-[#1B2B4B] text-slate-200'
              }`}
              title="Slower"
              aria-label="Decrease speed"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="range"
              min={0.1}
              max={4}
              step={0.05}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className={`w-20 accent-amber-500 h-1.5 rounded-lg cursor-pointer ${
                isLight ? 'bg-blue-100' : 'bg-[#1E2B45]'
              }`}
            />
            <button
              onClick={faster}
              disabled={speed >= 4}
              className={`w-6 h-6 rounded-md border flex items-center justify-center font-bold transition cursor-pointer disabled:opacity-35 ${
                isLight
                  ? 'bg-white border-[#DCE5F5] hover:bg-blue-50 text-slate-800'
                  : 'bg-[#131E36] border-[#293A5C] hover:bg-[#1B2B4B] text-slate-200'
              }`}
              title="Faster"
              aria-label="Increase speed"
            >
              <Plus className="w-3 h-3" />
            </button>
            <span
              className={`font-mono text-[11px] font-bold w-11 text-center tabular-nums ${
                isLight ? 'text-blue-700' : 'text-sky-300'
              }`}
            >
              {speed}x
            </span>
          </div>
        )}
      </div>

      {/* Metrics + Console Row */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x ${
          isLight ? 'divide-[#DCE5F5]' : 'divide-[#1E2B45]'
        }`}
      >
        <div className="lg:col-span-5 px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <div>
            <span className="text-slate-500">Calls: </span>
            <span className={`font-mono font-bold tabular-nums ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
              {liveMetrics.totalCalls}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Max Depth: </span>
            <span className={`font-mono font-bold tabular-nums ${isLight ? 'text-blue-700' : 'text-sky-300'}`}>
              {liveMetrics.maxDepth}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Base Hits: </span>
            <span className={`font-mono font-bold tabular-nums ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
              {liveMetrics.baseCasesHit}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Status: </span>
            <span className={`font-bold ${statusColor}`}>{statusLabel}</span>
          </div>
        </div>

        {/* Synchronized Console Output */}
        <div
          className={`lg:col-span-7 px-3 py-2 flex items-start gap-2.5 overflow-y-auto transition-all ${
            expandedConsole ? 'max-h-48' : 'max-h-20'
          } ${isLight ? 'bg-[#0F172A] text-emerald-300' : 'bg-[#050810] text-emerald-300'}`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400 shrink-0 pt-0.5">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            Console
          </div>
          <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap break-words flex-1 leading-relaxed">
            {consoleText ? consoleText : <span className="text-slate-500">(no output yet)</span>}
          </pre>
          <button
            onClick={() => setExpandedConsole((e) => !e)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 shrink-0 cursor-pointer"
            title={expandedConsole ? 'Collapse Console' : 'Expand Console'}
          >
            {expandedConsole ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
