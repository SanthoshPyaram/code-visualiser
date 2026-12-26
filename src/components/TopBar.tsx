import React from 'react';
import { motion } from 'framer-motion';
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
export type ThemePalette = 'cobalt' | 'emerald' | 'violet' | 'amber';

const PALETTE_SWATCHES: Array<{ id: ThemePalette; label: string; swatch: string }> = [
  { id: 'cobalt', label: 'Cobalt Indigo', swatch: '#2563EB' },
  { id: 'emerald', label: 'Emerald Mint', swatch: '#059669' },
  { id: 'violet', label: 'Royal Violet', swatch: '#7C3AED' },
  { id: 'amber', label: 'Amber Rose', swatch: '#D97706' },
];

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
  palette: ThemePalette;
  onPaletteChange: (p: ThemePalette) => void;
}

const JavaLensLogo: React.FC = () => (
  <motion.div
    whileHover={{ rotate: 6, scale: 1.06 }}
    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
    className="w-8 h-8 rounded-xl jl-cta-btn flex items-center justify-center shrink-0"
  >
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
  </motion.div>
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
  palette,
  onPaletteChange,
}) => {
  const isLight = theme === 'light';

  return (
    <header
      className={`border-b px-4 py-2 flex flex-col gap-2 shrink-0 backdrop-blur-md transition-colors ${
        isLight
          ? 'bg-white/90 border-[#B8C7E2] shadow-xs'
          : 'bg-[#0C1427]/90 border-[#24365B]'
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
              isLight ? 'bg-[#ECF2FC] border-[#B8C7E2]' : 'bg-[#070B14] border-[#25375C]'
            }`}
          >
            <button
              onClick={() => onWorkspaceChange('visualizer')}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'visualizer'
                  ? 'text-white'
                  : isLight
                  ? 'text-slate-700 hover:text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {workspace === 'visualizer' && (
                <motion.span
                  layoutId="workspace-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg jl-cta-btn"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                Visual Studio
              </span>
            </button>
            <button
              onClick={() => onWorkspaceChange('placement')}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                workspace === 'placement'
                  ? 'text-white'
                  : isLight
                  ? 'text-slate-700 hover:text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {workspace === 'placement' && (
                <motion.span
                  layoutId="workspace-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <CalendarCheck2 className="w-3.5 h-3.5" />
                100-Day Placement
              </span>
            </button>
          </div>

          {/* Sub-navigation inside Visual Studio */}
          {workspace === 'visualizer' && (
            <nav
              className={`flex flex-wrap items-center p-0.5 rounded-xl border ${
                isLight ? 'bg-[#ECF2FC] border-[#B8C7E2]' : 'bg-[#070B14] border-[#25375C]'
              }`}
            >
              {(
                [
                  { id: 'studio', label: 'Studio', icon: Code2, iconCls: 'text-amber-500' },
                  { id: 'own-code', label: 'Own Code', icon: Terminal, iconCls: 'text-sky-500' },
                  { id: 'packages', label: 'Packages IDE', icon: Package, iconCls: 'text-violet-500' },
                  { id: 'library', label: `${totalProblems}+ Problems`, icon: BookMarked, iconCls: 'text-emerald-500' },
                  { id: 'chatbot', label: 'Tutor', icon: Bot, iconCls: activePage === 'chatbot' ? 'text-white' : 'text-blue-500' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPageChange(item.id)}
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? item.id === 'chatbot'
                          ? 'text-white'
                          : isLight
                          ? 'text-slate-950 font-bold'
                          : 'text-white font-bold'
                        : isLight
                        ? 'text-slate-600 hover:text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="topbar-subnav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={`absolute inset-0 rounded-lg ${
                          item.id === 'chatbot'
                            ? 'jl-cta-btn'
                            : isLight
                            ? 'bg-white border border-[#B8C7E2] shadow-xs'
                            : 'bg-[#162340] border border-[#324A77] shadow-sm'
                        }`}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${item.iconCls}`} />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Curated Accent Palette Picker */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${
              isLight ? 'bg-[#ECF2FC] border-[#B8C7E2]' : 'bg-[#070B14] border-[#25375C]'
            }`}
            title="Select accent theme"
          >
            {PALETTE_SWATCHES.map((sw) => {
              const selected = palette === sw.id;
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => onPaletteChange(sw.id)}
                  title={sw.label}
                  aria-label={`Theme ${sw.label}`}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                    selected
                      ? 'scale-115 ring-2 ring-offset-1 ring-slate-900 dark:ring-white'
                      : 'opacity-70 hover:opacity-100 hover:scale-110'
                  }`}
                  style={{ backgroundColor: sw.swatch }}
                />
              );
            })}
          </div>

          <button
            onClick={onToggleTheme}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-[#ECF2FC] hover:bg-blue-100 border-[#B8C7E2] text-slate-800'
                : 'bg-[#131E36] hover:bg-[#1B2B4B] border-[#2B406B] text-slate-100'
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
                  isLight ? 'bg-[#ECF2FC] border-[#B8C7E2]' : 'bg-[#070B14] border-[#25375C]'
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
                  isLight ? 'bg-[#ECF2FC] border-[#B8C7E2]' : 'bg-[#070B14] border-[#25375C]'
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
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl jl-cta-btn text-white font-bold text-xs cursor-pointer"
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
