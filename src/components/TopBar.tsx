import React from 'react';
import {
  BookMarked,
  Bot,
  CalendarCheck2,
  Code2,
  Cpu,
  Package,
  Play,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import type { ExecutionMode, StandaloneSignature } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

export type WorkspaceKind = 'visualizer' | 'placement';
export type ActivePage = 'studio' | 'own-code' | 'packages' | 'library' | 'chatbot';

interface TopBarProps {
  workspace: WorkspaceKind;
  onWorkspaceChange: (ws: WorkspaceKind) => void;
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
  mode: ExecutionMode;
  onModeChange: (m: ExecutionMode) => void;
  maxDepth: number;
  onMaxDepthChange: (d: number) => void;
  onCompileAndRun: () => void;
  totalProblems: number;
  activeProblemTitle?: string;
  detectedEntryMode: 'main' | 'standalone';
  standaloneCall: string;
  onStandaloneCallChange: (val: string) => void;
  standaloneSignature?: StandaloneSignature;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const RecursionHelperLogo: React.FC = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 flex items-center justify-center shadow-sm shrink-0">
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 text-white"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="5" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="13.5" r="2" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="13.5" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="19.5" r="1.8" fill="#FDE047" stroke="none" />
      <path d="M12 7.2 L7.2 11.7" />
      <path d="M12 7.2 L16.8 11.7" />
      <path d="M7.8 15.1 L10.7 18.2" />
      <path d="M16.2 15.1 L13.3 18.2" />
    </svg>
  </div>
);

export const TopBar: React.FC<TopBarProps> = ({
  workspace,
  onWorkspaceChange,
  activePage,
  onPageChange,
  mode,
  onModeChange,
  maxDepth,
  onMaxDepthChange,
  onCompileAndRun,
  totalProblems,
  activeProblemTitle,
  detectedEntryMode,
  standaloneCall,
  onStandaloneCallChange,
  standaloneSignature,
  theme,
  onToggleTheme,
}) => {
  const isLight = theme === 'light';

  return (
    <header
      className={`border-b px-4 py-2 flex flex-col gap-2 shrink-0 ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand + Top-Level Workspace Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <RecursionHelperLogo />
            <div>
              <h1
                className={`text-sm font-extrabold tracking-tight leading-tight ${
                  isLight ? 'text-slate-900' : 'text-slate-100'
                }`}
              >
                Recursion Helper
              </h1>
              {workspace === 'visualizer' && activeProblemTitle && activePage === 'studio' ? (
                <p className={`text-[10px] font-semibold ${isLight ? 'text-indigo-700' : 'text-amber-300'}`}>
                  {activeProblemTitle}
                </p>
              ) : (
                <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {workspace === 'placement'
                    ? '100-Day Placement Studio'
                    : 'All-Java Visual Studio (OOPs, Strings & Recursion)'}
                </p>
              )}
            </div>
          </div>

          {/* Primary Workspace Switcher: Workspace A vs Workspace B */}
          <div
            className={`flex items-center p-0.5 rounded-xl border ${
              isLight ? 'bg-indigo-50/70 border-indigo-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <button
              onClick={() => onWorkspaceChange('visualizer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                workspace === 'visualizer'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isLight
                  ? 'text-indigo-800 hover:bg-white/60'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Workspace A: Recursion Visualizer
            </button>
            <button
              onClick={() => onWorkspaceChange('placement')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                workspace === 'placement'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight
                  ? 'text-emerald-800 hover:bg-white/60'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              Workspace B: 100-Day Placement Studio
            </button>
          </div>

          {/* Sub-navigation when inside Workspace A */}
          {workspace === 'visualizer' && (
            <nav
              className={`flex flex-wrap items-center p-0.5 rounded-xl border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <button
                onClick={() => onPageChange('studio')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activePage === 'studio'
                    ? isLight
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-slate-800 text-amber-300 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-amber-500" />
                Studio
              </button>

              <button
                onClick={() => onPageChange('own-code')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activePage === 'own-code'
                    ? isLight
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-slate-800 text-sky-300 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-sky-500" />
                Own Code
              </button>

              <button
                onClick={() => onPageChange('packages')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activePage === 'packages'
                    ? isLight
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'bg-slate-800 text-indigo-300 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-indigo-500" />
                Packages IDE
              </button>

              <button
                onClick={() => onPageChange('library')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activePage === 'library'
                    ? isLight
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-slate-800 text-emerald-300 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 text-emerald-500" />
                {totalProblems}+ Problems
              </button>

              <button
                onClick={() => onPageChange('chatbot')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activePage === 'chatbot'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : isLight
                    ? 'text-indigo-700 hover:bg-indigo-50'
                    : 'text-indigo-300 hover:text-indigo-200'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                Tutor Bot
              </button>
            </nav>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Theme Toggle (Moon / Sun) */}
          <button
            onClick={onToggleTheme}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            <span>{isLight ? '🌙' : '☀️'}</span>
            <span className="hidden sm:inline">{isLight ? 'Dark' : 'Light'}</span>
          </button>

          {workspace === 'visualizer' && activePage === 'studio' && (
            <>
              <div
                className={`flex items-center p-0.5 rounded-lg border ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#0B1120] border-slate-800'
                }`}
              >
                <button
                  onClick={() => onModeChange('visual')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'visual'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Visual
                </button>
                <button
                  onClick={() => onModeChange('fast')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'fast'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Fast
                </button>
              </div>

              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
                }`}
              >
                <ShieldAlert className={`w-3.5 h-3.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
                <select
                  value={maxDepth}
                  onChange={(e) => onMaxDepthChange(Number(e.target.value))}
                  className={`bg-transparent font-mono font-semibold focus:outline-none cursor-pointer ${
                    isLight ? 'text-slate-800' : 'text-slate-200'
                  }`}
                >
                  <option value={15} className={isLight ? 'bg-white' : 'bg-slate-900'}>15 frames</option>
                  <option value={30} className={isLight ? 'bg-white' : 'bg-slate-900'}>30 frames</option>
                  <option value={50} className={isLight ? 'bg-white' : 'bg-slate-900'}>50 frames</option>
                </select>
              </div>

              <button
                onClick={onCompileAndRun}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                {mode === 'visual' ? 'Compile & Visualize' : 'Compile & Run'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Standalone Method Sample Call Bar */}
      {workspace === 'visualizer' && activePage === 'studio' && detectedEntryMode === 'standalone' && (
        <div
          className={`flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-lg border ${
            isLight ? 'bg-sky-50 border-sky-200' : 'bg-sky-950/40 border-sky-500/35'
          }`}
        >
          <span className={`text-[11px] font-bold ${isLight ? 'text-sky-800' : 'text-sky-300'}`}>
            Standalone Method Detected
            {standaloneSignature
              ? ` (${standaloneSignature.returnType} ${standaloneSignature.methodName}(...))`
              : ''}
            :
          </span>
          <span className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Sample Call:
          </span>
          <input
            type="text"
            value={standaloneCall}
            onChange={(e) => onStandaloneCallChange(e.target.value)}
            placeholder="e.g. fact(4)"
            className={`flex-1 min-w-[180px] max-w-sm px-2.5 py-1 rounded border text-xs font-mono focus:outline-none ${
              isLight
                ? 'bg-white border-sky-300 text-slate-900 focus:border-sky-500'
                : 'bg-[#0B1120] border-slate-700 text-amber-300 focus:border-sky-400'
            }`}
          />
          <button
            onClick={onCompileAndRun}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
          >
            <Play className="w-3 h-3" />
            Run Call
          </button>
        </div>
      )}
    </header>
  );
};
