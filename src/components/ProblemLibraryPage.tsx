import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Search, Sparkles } from 'lucide-react';
import { MODULE_LIST, PROBLEMS_DATABASE } from '../data/problemsDatabase';
import type { ProblemDifficulty, RecursionProblem } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface ProblemLibraryPageProps {
  onSelectProblem: (problem: RecursionProblem) => void;
  onBack: () => void;
  activeProblemId?: string;
  theme: ThemeMode;
}

const DIFF_COLORS_LIGHT: Record<ProblemDifficulty, string> = {
  Beginner: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Intermediate: 'bg-amber-50 text-amber-800 border-amber-200',
  Advanced: 'bg-rose-50 text-rose-800 border-rose-200',
};

const DIFF_COLORS_DARK: Record<ProblemDifficulty, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Advanced: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const ProblemLibraryPage: React.FC<ProblemLibraryPageProps> = ({
  onSelectProblem,
  onBack,
  activeProblemId,
  theme,
}) => {
  const isLight = theme === 'light';
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');
  const [difficulty, setDifficulty] = useState<ProblemDifficulty | 'All'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS_DATABASE.filter((p) => {
      if (selectedModule !== 'all' && p.moduleId !== selectedModule) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.moduleTitle.toLowerCase().includes(q) ||
        String(p.number) === q
      );
    });
  }, [search, selectedModule, difficulty]);

  const diffColors = isLight ? DIFF_COLORS_LIGHT : DIFF_COLORS_DARK;

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col overflow-hidden ${
        isLight ? 'bg-slate-50' : 'bg-[#0B1120]'
      }`}
    >
      {/* Top Filter Banner */}
      <div
        className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
              isLight ? 'bg-amber-100 border-amber-300' : 'bg-amber-500/15 border-amber-500/30'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${isLight ? 'text-amber-700' : 'text-amber-400'}`} />
          </div>
          <div>
            <h2 className={`text-sm sm:text-base font-bold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
              All-Java Problem Library ({PROBLEMS_DATABASE.length} Visual Programs)
            </h2>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Click any problem to load &amp; visualize it immediately in the studio
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <div className="relative min-w-[230px] max-w-md flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems (e.g., N-Queens, Sudoku, Tree, Matrix, Graph)..."
              className={`w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-amber-500'
                  : 'bg-[#0B1120] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-amber-400'
              }`}
            />
          </div>

          <div className="flex items-center gap-1">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  difficulty === d
                    ? 'bg-amber-500 text-white border-amber-500'
                    : isLight
                    ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-slate-500">
            <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
              {filtered.length}
            </span>{' '}
            shown
          </span>
        </div>
      </div>

      {/* Main Content: Module Sidebar + Cards */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <aside
          className={`w-64 sm:w-72 border-r overflow-y-auto p-3 space-y-1 shrink-0 hidden md:block ${
            isLight ? 'border-slate-200 bg-white' : 'border-slate-800 bg-[#0F172A]/70'
          }`}
        >
          <button
            onClick={() => setSelectedModule('all')}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition cursor-pointer border ${
              selectedModule === 'all'
                ? isLight
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : isLight
                ? 'text-slate-700 hover:bg-slate-100 border-transparent'
                : 'text-slate-300 hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <span>All 10 Modules</span>
            <span className="font-mono text-[11px] opacity-80">{PROBLEMS_DATABASE.length}</span>
          </button>

          {MODULE_LIST.map((mod) => (
            <button
              key={mod.id}
              onClick={() => setSelectedModule(mod.id)}
              className={`w-full text-left px-3 py-2 rounded-lg transition border cursor-pointer ${
                selectedModule === mod.id
                  ? isLight
                    ? 'bg-sky-100 text-sky-900 border-sky-300'
                    : 'bg-sky-500/15 text-sky-200 border-sky-500/40'
                  : isLight
                  ? 'text-slate-700 hover:bg-slate-100 border-transparent'
                  : 'text-slate-300 hover:bg-slate-800/60 border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                  Module {mod.id}
                </span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                    isLight ? 'bg-slate-100 text-slate-600 border border-slate-200' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {mod.count}
                </span>
              </div>
              <div className="text-xs font-semibold mt-0.5 line-clamp-1">{mod.title}</div>
              <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{mod.subtitle}</div>
            </button>
          ))}
        </aside>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col justify-between gap-6">
          <div>
            {/* Mobile Module Selector */}
            <div className="md:hidden mb-3">
              <select
                value={String(selectedModule)}
                onChange={(e) =>
                  setSelectedModule(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className={`w-full px-3 py-2 rounded-lg border text-xs ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#0F172A] border-slate-700 text-slate-100'
                }`}
              >
                <option value="all">All 10 Modules ({PROBLEMS_DATABASE.length})</option>
                {MODULE_LIST.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {m.id}: {m.title} ({m.count})
                  </option>
                ))}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 text-slate-500 text-sm">
                No problems match your search &quot;{search}&quot;.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filtered.map((prob) => {
                  const isActive = prob.id === activeProblemId;
                  return (
                    <button
                      key={prob.id}
                      onClick={() => onSelectProblem(prob)}
                      className={`text-left p-3.5 rounded-xl border transition flex flex-col justify-between gap-2.5 cursor-pointer group ${
                        isActive
                          ? isLight
                            ? 'bg-amber-50 border-amber-400 shadow-xs'
                            : 'bg-amber-500/10 border-amber-400/70'
                          : isLight
                          ? 'bg-white border-slate-200 hover:border-sky-400 hover:shadow-md'
                          : 'bg-[#1E293B]/60 border-slate-800 hover:border-sky-500/50 hover:bg-[#1E293B]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-mono text-slate-500">
                            #{prob.number} • M{prob.moduleId}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${diffColors[prob.difficulty]}`}
                          >
                            {prob.difficulty}
                          </span>
                        </div>
                        <h3
                          className={`text-xs font-bold transition ${
                            isLight
                              ? 'text-slate-900 group-hover:text-sky-700'
                              : 'text-slate-100 group-hover:text-amber-300'
                          }`}
                        >
                          {prob.title}
                        </h3>
                        <p className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {prob.description}
                        </p>
                      </div>

                      <div
                        className={`flex items-center justify-between pt-2 border-t text-[10px] ${
                          isLight ? 'border-slate-100' : 'border-slate-800/80'
                        }`}
                      >
                        <span className={`font-mono font-semibold ${isLight ? 'text-sky-700' : 'text-sky-300/80'}`}>
                          {prob.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isLight ? 'text-amber-700' : 'text-amber-400'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <Check className="w-3 h-3" /> Loaded
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3 h-3" /> Visualize
                            </>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-center text-[11px] text-slate-500 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
            Independent educational recursion studio • Runs 100% client-side in your browser • Not affiliated with Oracle or any coding platform
          </div>
        </div>
      </div>
    </div>
  );
};
