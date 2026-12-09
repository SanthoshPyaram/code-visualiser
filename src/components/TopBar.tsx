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
  <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center shadow-2xs shrink-0 border border-teal-600/50">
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
      <circle cx="8" cy="16" r="2.2" fill="currentColor" stroke="none" />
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
          ? 'bg-white border-[#E5E2DC] shadow-2xs'
          : 'bg-[#13161B] border-[#262B36]'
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
                  isLight ? 'text-zinc-900' : 'text-zinc-100'
                }`}
              >
                JavaLens
              </h1>
              {workspace === 'visualizer' && activeProblemTitle && activePage === 'studio' && (
                <p
                  className={`text-[10px] font-semibold truncate max-w-[220px] ${
                    isLight ? 'text-teal-700' : 'text-teal-300'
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
              isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#0D0F12] border-[#262B36]'
            }`}
          >
            <button
              onClick={() => onWorkspaceChange('visualizer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'visualizer'
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : isLight
                  ? 'text-zinc-700 hover:bg-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Visual Studio
            </button>
            <button
              onClick={() => onWorkspaceChange('placement')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'placement'
                  ? 'bg-amber-500 text-zinc-950 shadow-2xs'
                  : isLight
                  ? 'text-zinc-700 hover:bg-white'
                  : 'text-zinc-400 hover:text-zinc-100'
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
                isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#0D0F12] border-[#262B36]'
              }`}
            >
              <button
                onClick={() => onPageChange('studio')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'studio'
                    ? isLight
                      ? 'bg-white text-zinc-900 shadow-2xs border border-[#E5E2DC]'
                      : 'bg-[#1A1E26] text-amber-300 border border-[#2C323F]'
                    : isLight
                    ? 'text-zinc-600 hover:text-zinc-900 border border-transparent'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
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
                      ? 'bg-white text-zinc-900 shadow-2xs border border-[#E5E2DC]'
                      : 'bg-[#1A1E26] text-teal-300 border border-[#2C323F]'
                    : isLight
                    ? 'text-zinc-600 hover:text-zinc-900 border border-transparent'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-teal-500" />
                Own Code
              </button>

              <button
                onClick={() => onPageChange('packages')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'packages'
                    ? isLight
                      ? 'bg-white text-zinc-900 shadow-2xs border border-[#E5E2DC]'
                      : 'bg-[#1A1E26] text-sky-300 border border-[#2C323F]'
                    : isLight
                    ? 'text-zinc-600 hover:text-zinc-900 border border-transparent'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-sky-500" />
                Packages IDE
              </button>

              <button
                onClick={() => onPageChange('library')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'library'
                    ? isLight
                      ? 'bg-white text-zinc-900 shadow-2xs border border-[#E5E2DC]'
                      : 'bg-[#1A1E26] text-emerald-300 border border-[#2C323F]'
                    : isLight
                    ? 'text-zinc-600 hover:text-zinc-900 border border-transparent'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 text-emerald-500" />
                {totalProblems}+ Problems
              </button>

              <button
                onClick={() => onPageChange('chatbot')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activePage === 'chatbot'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : isLight
                    ? 'text-teal-700 hover:bg-teal-50 border border-transparent'
                    : 'text-teal-300 hover:bg-[#1A1E26] border border-transparent'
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
                ? 'bg-[#FAF9F6] hover:bg-zinc-100 border-[#E5E2DC] text-zinc-700'
                : 'bg-[#1A1E26] hover:bg-[#222732] border-[#2C323F] text-zinc-200'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? <Moon className="w-3.5 h-3.5 text-zinc-600" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden sm:inline">{isLight ? 'Dark' : 'Light'}</span>
          </button>

          {workspace === 'visualizer' && activePage === 'studio' && (
            <>
              <div
                className={`flex items-center p-0.5 rounded-lg border ${
                  isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#0D0F12] border-[#262B36]'
                }`}
              >
                <button
                  onClick={() => onModeChange('visual')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'visual'
                      ? 'bg-amber-500 text-zinc-950 shadow-2xs'
                      : isLight
                      ? 'text-zinc-600 hover:text-zinc-900'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Visual
                </button>
                <button
                  onClick={() => onModeChange('fast')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    mode === 'fast'
                      ? 'bg-sky-600 text-white shadow-2xs'
                      : isLight
                      ? 'text-zinc-600 hover:text-zinc-900'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Fast
                </button>
              </div>

              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                  isLight ? 'bg-[#FAF9F6] border-[#E5E2DC]' : 'bg-[#0D0F12] border-[#262B36]'
                }`}
              >
                <ShieldAlert className={`w-3.5 h-3.5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
                <select
                  value={maxDepth}
                  onChange={(e) => onMaxDepthChange(Number(e.target.value))}
                  className={`bg-transparent font-mono font-semibold focus:outline-none cursor-pointer ${
                    isLight ? 'text-zinc-800' : 'text-zinc-200'
                  }`}
                >
                  <option value={15} className={isLight ? 'bg-white' : 'bg-[#13161B]'}>15 frames</option>
                  <option value={30} className={isLight ? 'bg-white' : 'bg-[#13161B]'}>30 frames</option>
                  <option value={50} className={isLight ? 'bg-white' : 'bg-[#13161B]'}>50 frames</option>
                </select>
              </div>

              <button
                onClick={onCompileAndRun}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition shadow-2xs cursor-pointer"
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
