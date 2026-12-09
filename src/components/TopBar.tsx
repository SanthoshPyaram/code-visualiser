import React from 'react';
import {
  BookMarked,
  Bot,
  CalendarCheck2,
  Code2,
  Cpu,
  Eye,
  Moon,
  Package,
  Play,
  ShieldAlert,
  Sun,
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

const JavaLensLogo: React.FC = () => (
  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-xs shrink-0">
    <svg
      viewBox="0 0 24 24"
      className="w-4.5 h-4.5 text-white"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="16" cy="8" r="2.2" fill="#FBBF24" stroke="none" />
      <circle cx="8" cy="16" r="2.2" fill="#34D399" stroke="none" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
      <path d="M10.2 8H13.8M8 10.2V13.8M16 10.2V13.8M10.2 16H13.8" />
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
        isLight
          ? 'bg-white border-[#DCE5F5] shadow-xs'
          : 'bg-[#0F172A] border-[#1E2B45]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand + Clean Workspace Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <JavaLensLogo />
            <div>
              <h1
                className={`text-sm font-extrabold tracking-tight leading-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                JavaLens
              </h1>
              {workspace === 'visualizer' && activeProblemTitle && activePage === 'studio' && (
                <p
                  className={`text-[10px] font-semibold truncate max-w-[220px] ${
                    isLight ? 'text-blue-700' : 'text-sky-300'
                  }`}
                >
                  {activeProblemTitle}
                </p>
              )}
            </div>
          </div>

          {/* Primary Workspace Switcher */}
          <div
            className={`flex items-center p-0.5 rounded-xl border ${
              isLight ? 'bg-[#F4F7FE] border-[#DCE5F5]' : 'bg-[#070B14] border-[#1E2B45]'
            }`}
          >
            <button
              onClick={() => onWorkspaceChange('visualizer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'visualizer'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-700 hover:bg-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Visual Studio
            </button>
            <button
              onClick={() => onWorkspaceChange('placement')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'placement'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-700 hover:bg-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              100-Day Placement
            </button>
          </div>

          {/* Sub-navigation inside Visual Studio */}
          {workspace === 'visualizer' && (
            <nav
              className={`flex flex-wrap items-center p-0.5 rounded-xl border ${
                isLight ? 'bg-[#F4F7FE] border-[#DCE5F5]' : 'bg-[#070B14] border-[#1E2B45]'
              }`}
            >
              <button
                onClick={() => onPageChange('studio')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'studio'
                    ? isLight
                      ? 'bg-white text-blue-700 shadow-xs border border-[#DCE5F5]'
                      : 'bg-[#131E36] text-amber-300 border border-[#293A5C]'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-amber-500" />
                Studio
              </button>

              <button
                onClick={() => onPageChange('own-code')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'own-code'
                    ? isLight
                      ? 'bg-white text-blue-700 shadow-xs border border-[#DCE5F5]'
                      : 'bg-[#131E36] text-sky-300 border border-[#293A5C]'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-sky-500" />
                Own Code
              </button>

              <button
                onClick={() => onPageChange('packages')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'packages'
                    ? isLight
                      ? 'bg-white text-blue-700 shadow-xs border border-[#DCE5F5]'
                      : 'bg-[#131E36] text-violet-300 border border-[#293A5C]'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-violet-500" />
                Packages IDE
              </button>

              <button
                onClick={() => onPageChange('library')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'library'
                    ? isLight
                      ? 'bg-white text-blue-700 shadow-xs border border-[#DCE5F5]'
                      : 'bg-[#131E36] text-emerald-300 border border-[#293A5C]'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 text-emerald-500" />
                {totalProblems}+ Problems
              </button>

              <button
                onClick={() => onPageChange('chatbot')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'chatbot'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                    ? 'text-blue-700 hover:bg-blue-50 border border-transparent'
                    : 'text-sky-300 hover:bg-[#131E36] border border-transparent'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                Tutor
              </button>
            </nav>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onToggleTheme}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-[#F4F7FE] hover:bg-blue-50 border-[#DCE5F5] text-slate-700'
                : 'bg-[#131E36] hover:bg-[#1B2B4B] border-[#293A5C] text-slate-200'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? <Moon className="w-3.5 h-3.5 text-blue-600" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden sm:inline">{isLight ? 'Dark' : 'Light'}</span>
          </button>

          {workspace === 'visualizer' && activePage === 'studio' && (
            <>
              <div
                className={`flex items-center p-0.5 rounded-lg border ${
                  isLight ? 'bg-[#F4F7FE] border-[#DCE5F5]' : 'bg-[#070B14] border-[#1E2B45]'
                }`}
              >
                <button
                  onClick={() => onModeChange('visual')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'visual'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Visual
                </button>
                <button
                  onClick={() => onModeChange('fast')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'fast'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Fast
                </button>
              </div>

              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                  isLight ? 'bg-[#F4F7FE] border-[#DCE5F5]' : 'bg-[#070B14] border-[#1E2B45]'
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
                  <option value={15} className={isLight ? 'bg-white' : 'bg-[#0F172A]'}>15 frames</option>
                  <option value={30} className={isLight ? 'bg-white' : 'bg-[#0F172A]'}>30 frames</option>
                  <option value={50} className={isLight ? 'bg-white' : 'bg-[#0F172A]'}>50 frames</option>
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
            isLight ? 'bg-sky-50 border-sky-200' : 'bg-sky-950/35 border-sky-500/35'
          }`}
        >
          <span className={`text-[11px] font-bold ${isLight ? 'text-sky-800' : 'text-sky-300'}`}>
            Standalone Method
            {standaloneSignature
              ? ` (${standaloneSignature.returnType} ${standaloneSignature.methodName}(...))`
              : ''}
            :
          </span>
          <span className={`text-[11px] ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
            Sample Call:
          </span>
          <input
            type="text"
            value={standaloneCall}
            onChange={(e) => onStandaloneCallChange(e.target.value)}
            placeholder="e.g. fact(4)"
            className={`flex-1 min-w-[180px] max-w-sm px-2.5 py-1 rounded border text-xs font-mono focus:outline-none ${
              isLight
                ? 'bg-white border-sky-300 text-zinc-900 focus:border-sky-500'
                : 'bg-[#0D0F12] border-[#2C323F] text-amber-300 focus:border-sky-400'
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
