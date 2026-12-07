import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Box, Boxes, Cpu, Crown, GitFork, Grid3X3, Layers, List, Network, Sparkles, Table, Type, Wrench } from 'lucide-react';
import type {
  BinaryTreeNodeSnapshot,
  BinaryTreeSnapshot,
  DataStructureSnapshot,
  GraphSnapshot,
  GridSnapshot,
  StackFrameState,
} from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface DataStructureViewProps {
  dataStructures: DataStructureSnapshot;
  inlineVars: Record<string, string>;
  consoleOutput?: string;
  callStack?: StackFrameState[];
  theme: ThemeMode;
}

const HANOI_COLORS = [
  'bg-amber-400 text-slate-950 border-amber-500',
  'bg-sky-400 text-slate-950 border-sky-500',
  'bg-emerald-400 text-slate-950 border-emerald-500',
  'bg-purple-400 text-white border-purple-500',
  'bg-rose-400 text-white border-rose-500',
];

const GRAPH_PALETTE_LIGHT = [
  { fill: '#FFFFFF', stroke: '#64748B', text: '#0F172A' },
  { fill: '#FEE2E2', stroke: '#DC2626', text: '#991B1B' }, // color 1: Red
  { fill: '#DBEAFE', stroke: '#2563EB', text: '#1E3A8A' }, // color 2: Blue
  { fill: '#D1FAE5', stroke: '#059669', text: '#065F46' }, // color 3: Green
  { fill: '#FEF3C7', stroke: '#D97706', text: '#92400E' }, // color 4: Amber
  { fill: '#F3E8FF', stroke: '#9333EA', text: '#6B21A8' }, // color 5: Purple
];

const GRAPH_PALETTE_DARK = [
  { fill: '#0F172A', stroke: '#64748B', text: '#E2E8F0' },
  { fill: '#7F1D1D', stroke: '#F87171', text: '#FEE2E2' },
  { fill: '#1E3A8A', stroke: '#60A5FA', text: '#DBEAFE' },
  { fill: '#064E3B', stroke: '#34D399', text: '#D1FAE5' },
  { fill: '#78350F', stroke: '#FBBF24', text: '#FEF3C7' },
  { fill: '#581C87', stroke: '#C084FC', text: '#F3E8FF' },
];

const SvgBinaryTreeRenderer: React.FC<{ bt: BinaryTreeSnapshot; isLight: boolean }> = ({
  bt,
  isLight,
}) => {
  const layout = useMemo(() => {
    if (!bt.root) return null;
    const nodes: Array<{
      id: string;
      val: string;
      x: number;
      y: number;
      active?: boolean;
      parentX?: number;
      parentY?: number;
    }> = [];
    let maxD = 0;
    const countLeaves = (n?: BinaryTreeNodeSnapshot): number => {
      if (!n) return 0;
      if (!n.left && !n.right) return 1;
      return Math.max(1, countLeaves(n.left) + countLeaves(n.right));
    };
    const totalLeaves = Math.max(2, countLeaves(bt.root));
    const width = Math.max(320, totalLeaves * 68);
    const walk = (
      n: BinaryTreeNodeSnapshot | undefined,
      depth: number,
      xMin: number,
      xMax: number,
      px?: number,
      py?: number
    ) => {
      if (!n) return;
      maxD = Math.max(maxD, depth);
      const x = (xMin + xMax) / 2;
      const y = 32 + depth * 64;
      nodes.push({ id: n.id, val: n.val, x, y, active: n.active, parentX: px, parentY: py });
      const mid = (xMin + xMax) / 2;
      if (n.left) walk(n.left, depth + 1, xMin, mid, x, y);
      if (n.right) walk(n.right, depth + 1, mid, xMax, x, y);
    };
    walk(bt.root, 0, 16, width - 16);
    const height = Math.max(150, (maxD + 1) * 64 + 28);
    return { nodes, width, height };
  }, [bt]);

  if (!layout) return null;

  return (
    <div
      className={`border rounded-xl p-3 ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <GitFork className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            Binary Tree: {bt.name}
          </span>
        </div>
        <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          {layout.nodes.length} nodes
        </span>
      </div>
      <div className="overflow-x-auto flex justify-center">
        <svg
          width="100%"
          height={Math.min(280, layout.height)}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="max-w-full"
        >
          {layout.nodes.map((n) =>
            n.parentX !== undefined && n.parentY !== undefined ? (
              <line
                key={`e-${n.id}`}
                x1={n.parentX}
                y1={n.parentY}
                x2={n.x}
                y2={n.y}
                stroke={isLight ? '#94A3B8' : '#475569'}
                strokeWidth={2}
              />
            ) : null
          )}
          {layout.nodes.map((n) => (
            <g key={`n-${n.id}`} transform={`translate(${n.x}, ${n.y})`}>
              <circle
                r={18}
                fill={
                  n.active
                    ? isLight
                      ? '#FEF3C7'
                      : '#78350F'
                    : isLight
                    ? '#EEF2FF'
                    : '#1E1B4B'
                }
                stroke={n.active ? '#D97706' : isLight ? '#4F46E5' : '#818CF8'}
                strokeWidth={n.active ? 3 : 2}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fill={
                  n.active
                    ? isLight
                      ? '#92400E'
                      : '#FEF3C7'
                    : isLight
                    ? '#312E81'
                    : '#E0E7FF'
                }
                fontSize={12}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={700}
              >
                {n.val}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

const SvgGraphRenderer: React.FC<{ graph: GraphSnapshot; isLight: boolean }> = ({
  graph,
  isLight,
}) => {
  const n = graph.nodes.length;
  const cx = 180;
  const cy = 120;
  const radius = Math.min(86, Math.max(58, n * 16));
  const palette = isLight ? GRAPH_PALETTE_LIGHT : GRAPH_PALETTE_DARK;

  const coords = graph.nodes.map((_, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(1, n) - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  return (
    <div
      className={`border rounded-xl p-3 ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Network className={`w-3.5 h-3.5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            Graph: {graph.name}
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {n} vertices • {graph.edges.length} edges
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <svg width="100%" height={230} viewBox="0 0 360 240" className="max-w-sm">
          <defs>
            <marker
              id={`arrow-${graph.name}`}
              viewBox="0 0 10 10"
              refX="22"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={isLight ? '#64748B' : '#94A3B8'} />
            </marker>
          </defs>

          {/* Edges */}
          {graph.edges.map((e, i) => {
            const p1 = coords[e.from];
            const p2 = coords[e.to];
            if (!p1 || !p2) return null;
            return (
              <line
                key={`ge-${i}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isLight ? '#94A3B8' : '#475569'}
                strokeWidth={2}
                markerEnd={e.directed ? `url(#arrow-${graph.name})` : undefined}
              />
            );
          })}

          {/* Vertices */}
          {graph.nodes.map((node, idx) => {
            const pos = coords[idx];
            const cIdx = node.colorId && node.colorId > 0 ? node.colorId % palette.length : 0;
            const style = palette[cIdx];
            const isVisitedNoColor = cIdx === 0 && node.visited;
            const fill = isVisitedNoColor ? (isLight ? '#DBEAFE' : '#1E3A8A') : style.fill;
            const stroke = node.active
              ? '#D97706'
              : isVisitedNoColor
              ? '#2563EB'
              : style.stroke;

            return (
              <g key={`gv-${node.id}`} transform={`translate(${pos.x}, ${pos.y})`}>
                <circle
                  r={18}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={node.active ? 3.5 : 2}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={style.text}
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={700}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const HanoiPegsRenderer: React.FC<{
  consoleOutput: string;
  callStack: StackFrameState[];
  isLight: boolean;
}> = ({ consoleOutput, callStack, isLight }) => {
  const state = useMemo(() => {
    const moves: Array<{ disk: number; from: string; to: string }> = [];
    const regex = /Move disk (\d+) from ([A-Za-z0-9]+) -> ([A-Za-z0-9]+)/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(consoleOutput)) !== null) {
      moves.push({ disk: Number(m[1]), from: m[2], to: m[3] });
    }
    const maxDiskFromStack = callStack.reduce((mx, f) => {
      const n = Number(f.args.n);
      return Number.isFinite(n) ? Math.max(mx, n) : mx;
    }, 0);
    const maxDiskFromMoves = moves.reduce((mx, mv) => Math.max(mx, mv.disk), 0);
    const totalDisks = Math.max(maxDiskFromStack, maxDiskFromMoves);
    if (totalDisks === 0) return null;

    const pegs: Record<string, number[]> = { A: [], B: [], C: [] };
    for (let d = totalDisks; d >= 1; d--) pegs.A.push(d);
    for (const mv of moves) {
      if (!pegs[mv.from]) pegs[mv.from] = [];
      if (!pegs[mv.to]) pegs[mv.to] = [];
      const idx = pegs[mv.from].lastIndexOf(mv.disk);
      if (idx !== -1) pegs[mv.from].splice(idx, 1);
      pegs[mv.to].push(mv.disk);
    }
    return { pegs, totalDisks, lastMove: moves[moves.length - 1] };
  }, [consoleOutput, callStack]);

  if (!state) return null;

  return (
    <div
      className={`border rounded-xl p-3 ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            Tower of Hanoi Pegs ({state.totalDisks} Disks)
          </span>
        </div>
        {state.lastMove && (
          <span
            className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
              isLight
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
            }`}
          >
            Disk {state.lastMove.disk}: {state.lastMove.from} → {state.lastMove.to}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2">
        {(['A', 'B', 'C'] as const).map((pegName) => {
          const disks = state.pegs[pegName] ?? [];
          return (
            <div key={pegName} className="flex flex-col items-center">
              <div
                className={`relative w-full h-32 flex flex-col-reverse items-center justify-start pb-1 border-b-4 rounded-b ${
                  isLight ? 'border-slate-400' : 'border-slate-600'
                }`}
              >
                <div
                  className={`absolute bottom-0 w-1.5 h-28 rounded-t ${
                    isLight ? 'bg-slate-300' : 'bg-slate-700'
                  }`}
                />
                {disks.map((d) => {
                  const widthPct = 28 + (d / Math.max(1, state.totalDisks)) * 64;
                  const color = HANOI_COLORS[(d - 1) % HANOI_COLORS.length];
                  return (
                    <motion.div
                      key={`disk-${d}`}
                      layout
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      style={{ width: `${widthPct}%` }}
                      className={`relative z-10 h-5 mb-0.5 rounded-md border font-mono text-[10px] font-bold flex items-center justify-center shadow-xs ${color}`}
                    >
                      {d}
                    </motion.div>
                  );
                })}
              </div>
              <span className={`mt-1.5 font-mono text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Peg {pegName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const GridRenderer: React.FC<{ grid: GridSnapshot; isLight: boolean }> = ({ grid, isLight }) => {
  const numCols = grid.rows[0]?.length ?? 0;

  return (
    <div
      className={`border rounded-xl p-3 ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <Grid3X3 className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            {grid.name}
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {grid.rows.length}×{numCols}
            {grid.isChessboard ? ' Chessboard' : grid.isSudoku ? ' Sudoku' : ' Matrix'}
          </span>
        </div>
        {grid.currentCell && (
          <span className={`text-[10px] font-mono font-semibold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
            Cell ({grid.currentCell[0]}, {grid.currentCell[1]})
          </span>
        )}
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div
          className={`inline-grid gap-0.5 p-1.5 rounded-lg border ${
            isLight ? 'bg-slate-200 border-slate-300' : 'bg-slate-800 border-slate-700'
          }`}
          style={{ gridTemplateColumns: `repeat(${numCols}, minmax(26px, 34px))` }}
        >
          {grid.rows.map((row, r) =>
            row.map((cell, c) => {
              const key = `${r},${c}`;
              const st = grid.cellStates[key];
              const isDarkSquare = (r + c) % 2 === 1;

              let bg = isLight
                ? 'bg-white text-slate-900'
                : 'bg-slate-900 text-slate-200';
              if (grid.isChessboard) {
                bg = isLight
                  ? isDarkSquare
                    ? 'bg-slate-300 text-slate-900'
                    : 'bg-amber-50 text-slate-900'
                  : isDarkSquare
                  ? 'bg-slate-800 text-slate-200'
                  : 'bg-slate-700/70 text-slate-100';
              }
              if (st === 'queen') {
                bg = isLight
                  ? 'bg-amber-200 text-amber-900 ring-1 ring-amber-500'
                  : 'bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/70';
              } else if (st === 'active') {
                bg = isLight
                  ? 'bg-amber-200 text-amber-900 ring-1 ring-amber-500'
                  : 'bg-amber-500/30 text-amber-200 ring-1 ring-amber-400';
              } else if (st === 'backtrack') {
                bg = isLight
                  ? 'bg-rose-200 text-rose-900 ring-1 ring-rose-500'
                  : 'bg-rose-500/30 text-rose-200 ring-1 ring-rose-400';
              } else if (st === 'visited') {
                bg = isLight
                  ? 'bg-sky-100 text-sky-900 border border-sky-300'
                  : 'bg-sky-500/25 text-sky-200 border border-sky-500/40';
              } else if (st === 'blocked') {
                bg = isLight ? 'bg-slate-700 text-slate-300' : 'bg-slate-950 text-slate-600';
              }

              const sudokuRightBorder =
                grid.isSudoku && (c === 2 || c === 5)
                  ? isLight
                    ? 'border-r-2 border-r-slate-800'
                    : 'border-r-2 border-r-amber-400/60'
                  : '';
              const sudokuBottomBorder =
                grid.isSudoku && (r === 2 || r === 5)
                  ? isLight
                    ? 'border-b-2 border-b-slate-800'
                    : 'border-b-2 border-b-amber-400/60'
                  : '';

              return (
                <motion.div
                  key={key}
                  animate={st === 'active' || st === 'backtrack' ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`h-8 flex items-center justify-center font-mono text-xs font-bold rounded-[3px] ${bg} ${sudokuRightBorder} ${sudokuBottomBorder}`}
                >
                  {cell === 'Q' || (grid.isChessboard && cell === true) ? (
                    <Crown className={`w-4 h-4 ${isLight ? 'text-amber-700' : 'text-amber-300'}`} />
                  ) : cell === true ? (
                    'T'
                  ) : cell === false ? (
                    '·'
                  ) : cell === 0 && grid.isSudoku ? (
                    ''
                  ) : (
                    String(cell)
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const DataStructureView: React.FC<DataStructureViewProps> = ({
  dataStructures,
  inlineVars,
  consoleOutput = '',
  callStack = [],
  theme,
}) => {
  const isLight = theme === 'light';
  const {
    arrays,
    grids,
    lists,
    linkedLists,
    binaryTrees,
    graphs,
    memoTables,
    strings = [],
    stringBuilders = [],
    heapObjects = [],
    classHierarchy = [],
  } = dataStructures;
  const isHanoi =
    consoleOutput.includes('Move disk ') ||
    callStack.some((f) => f.methodName.toLowerCase().includes('hanoi'));
  const hasAny =
    isHanoi ||
    arrays.length > 0 ||
    grids.length > 0 ||
    lists.length > 0 ||
    linkedLists.length > 0 ||
    binaryTrees.length > 0 ||
    graphs.length > 0 ||
    memoTables.length > 0 ||
    strings.length > 0 ||
    stringBuilders.length > 0 ||
    heapObjects.length > 0 ||
    classHierarchy.length > 0;

  return (
    <div
      className={`h-full overflow-y-auto p-3 space-y-3 ${
        isLight ? 'bg-slate-50/70' : 'bg-[#0B1120]/50'
      }`}
    >
      {/* OOP Class Hierarchy & Polymorphism Blueprint */}
      {classHierarchy.length > 0 && (
        <div
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Boxes className={`w-4 h-4 ${isLight ? 'text-violet-600' : 'text-violet-400'}`} />
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                Java OOP Class Hierarchy &amp; Polymorphism
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              {classHierarchy.length} types
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {classHierarchy.map((cls) => (
              <motion.div
                key={cls.name}
                animate={cls.activeExecution ? { scale: [1, 1.02, 1] } : { scale: 1 }}
                className={`rounded-xl border p-2.5 transition ${
                  cls.activeExecution
                    ? isLight
                      ? 'bg-violet-50 border-violet-500 ring-1 ring-violet-300'
                      : 'bg-violet-950/35 border-violet-400 ring-1 ring-violet-500/40'
                    : isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded uppercase ${
                        cls.isInterface
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : cls.isAbstract
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {cls.isInterface ? 'interface' : cls.isAbstract ? 'abstract' : 'class'}
                    </span>
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                      {cls.name}
                    </span>
                  </div>
                  {cls.activeExecution && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-600 text-white">
                      ACTIVE
                    </span>
                  )}
                </div>

                {(cls.superClass || cls.interfaces.length > 0) && (
                  <div className="flex flex-wrap gap-1 mb-1.5 text-[10px] font-mono">
                    {cls.superClass && (
                      <span className={`px-1.5 py-0.5 rounded border ${
                        isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                      }`}>
                        extends {cls.superClass}
                      </span>
                    )}
                    {cls.interfaces.length > 0 && (
                      <span className={`px-1.5 py-0.5 rounded border ${
                        isLight ? 'bg-sky-50 border-sky-200 text-sky-800' : 'bg-sky-950/30 border-sky-500/30 text-sky-300'
                      }`}>
                        implements {cls.interfaces.join(', ')}
                      </span>
                    )}
                  </div>
                )}

                {cls.fields.length > 0 && (
                  <div className="text-[10px] font-mono text-slate-600 dark:text-slate-400 truncate">
                    Fields: {cls.fields.join(', ')}
                  </div>
                )}
                {cls.methods.length > 0 && (
                  <div className="text-[10px] font-mono text-indigo-700 dark:text-indigo-300 truncate mt-0.5">
                    Methods: {cls.methods.join(', ')}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* JVM Heap Objects & Stack Reference Map */}
      {heapObjects.length > 0 && (
        <div
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Box className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                JVM Heap Objects &amp; Stack References
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              {heapObjects.length} live instance{heapObjects.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {heapObjects.map((obj) => (
              <motion.div
                key={obj.id}
                layout
                className={`rounded-xl border p-2.5 ${
                  obj.isActiveThis
                    ? isLight
                      ? 'bg-amber-50/80 border-amber-500 ring-1 ring-amber-300'
                      : 'bg-amber-950/30 border-amber-400 ring-1 ring-amber-500/40'
                    : isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                      {obj.label}
                    </span>
                    {obj.inheritanceChain.length > 1 && (
                      <span className="text-[10px] font-mono text-slate-500">
                        ({obj.inheritanceChain.join(' → ')})
                      </span>
                    )}
                  </div>
                  {obj.isActiveThis && (
                    <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                      this
                    </span>
                  )}
                </div>

                {/* Stack References */}
                {obj.referencedBy.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {obj.referencedBy.map((ref) => (
                      <span
                        key={ref}
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          isLight
                            ? 'bg-sky-50 border-sky-200 text-sky-800'
                            : 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                        }`}
                      >
                        ref: {ref} →
                      </span>
                    ))}
                  </div>
                )}

                {/* Fields */}
                {obj.fields.length === 0 ? (
                  <div className="text-[10px] font-mono text-slate-500 italic">(no instance fields)</div>
                ) : (
                  <div className="space-y-1">
                    {obj.fields.map((f) => (
                      <div
                        key={f.name}
                        className={`flex items-center justify-between px-2 py-1 rounded border text-[11px] font-mono ${
                          isLight ? 'bg-white border-slate-200' : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>{f.name}</span>
                        <span className={`font-bold ${f.isRef ? 'text-violet-600 dark:text-violet-300' : isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                          {f.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* StringBuilder Mutable Buffer Visualizer */}
      {stringBuilders.length > 0 && (
        <div
          className={`border rounded-xl p-3 space-y-2.5 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                StringBuilder Mutable char[] Buffers
              </span>
            </div>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
              Mutates In-Place (Same Heap Address)
            </span>
          </div>
          {stringBuilders.map((sb) => {
            const pct = Math.min(100, Math.round((sb.length / Math.max(1, sb.capacity)) * 100));
            const previewSlots = Math.min(sb.capacity, Math.max(sb.length + 3, 12));
            return (
              <div
                key={`${sb.varName}-${sb.addressLabel}`}
                className={`rounded-xl border p-2.5 space-y-2 ${
                  isLight ? 'bg-emerald-50/40 border-emerald-200' : 'bg-emerald-950/15 border-emerald-500/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                      {sb.varName}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold">
                      {sb.addressLabel}
                    </span>
                    {sb.lastOp && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        isLight ? 'bg-white border-emerald-300 text-emerald-800' : 'bg-slate-900 border-emerald-500/40 text-emerald-300'
                      }`}>
                        last: {sb.lastOp}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">
                    len = {sb.length} / cap = {sb.capacity} ({pct}%)
                  </span>
                </div>

                {/* Capacity bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Indexed Char Array Cells */}
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {Array.from({ length: Math.min(previewSlots, 32) }).map((_, i) => {
                    const ch = i < sb.length ? sb.text[i] : null;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-xs font-bold ${
                            ch !== null
                              ? isLight
                                ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                                : 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : isLight
                              ? 'bg-white/70 border-dashed border-slate-300 text-slate-400'
                              : 'bg-slate-900/50 border-dashed border-slate-700 text-slate-600'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch ?? '·'}
                        </div>
                        <span className="text-[9px] font-mono text-slate-500">{i}</span>
                      </div>
                    );
                  })}
                  {sb.capacity > 32 && (
                    <span className="self-center text-[10px] font-mono text-slate-500 ml-1">
                      +{sb.capacity - 32} more slots
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Immutable String Pool & Heap String Visualizer */}
      {strings.length > 0 && (
        <div
          className={`border rounded-xl p-3 space-y-2.5 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                String Constant Pool vs. Heap Strings (Immutable)
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              {strings.length} String ref{strings.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="space-y-2">
            {strings.map((st, idx) => (
              <div
                key={`${st.varName}-${idx}`}
                className={`rounded-xl border p-2.5 space-y-1.5 ${
                  st.location === 'heap'
                    ? isLight
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-rose-950/15 border-rose-500/30'
                    : isLight
                    ? 'bg-indigo-50/40 border-indigo-200'
                    : 'bg-indigo-950/15 border-indigo-500/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                      {st.varName}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        st.location === 'heap'
                          ? 'bg-rose-600 text-white'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {st.addressLabel} • {st.location === 'heap' ? 'Heap (new String)' : 'String Pool'}
                    </span>
                    {st.reassignedFrom !== undefined && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/40">
                        <Sparkles className="w-3 h-3" />
                        Immutable Copy: &quot;{st.reassignedFrom}&quot; → &quot;{st.value}&quot;
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    length = {st.value.length}
                  </span>
                </div>

                {st.value.length === 0 ? (
                  <span className="text-[11px] font-mono text-slate-500">&quot;&quot; (empty string)</span>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {st.value.slice(0, 28).split('').map((ch, cIdx) => (
                      <div key={cIdx} className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded border flex items-center justify-center font-mono text-[11px] font-bold ${
                            isLight
                              ? 'bg-white border-indigo-300 text-indigo-950'
                              : 'bg-slate-900 border-indigo-500/40 text-indigo-200'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch}
                        </div>
                        <span className="text-[8px] font-mono text-slate-500">{cIdx}</span>
                      </div>
                    ))}
                    {st.value.length > 28 && (
                      <span className="self-center text-[10px] font-mono text-slate-500 ml-1">
                        +{st.value.length - 28} chars
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tower of Hanoi Pegs */}
      {isHanoi && (
        <HanoiPegsRenderer
          consoleOutput={consoleOutput}
          callStack={callStack}
          isLight={isLight}
        />
      )}

      {/* Graphs (Adjacency Matrix / List) */}
      {graphs.map((g, i) => (
        <SvgGraphRenderer key={`graph-${g.name}-${i}`} graph={g} isLight={isLight} />
      ))}

      {/* Binary Trees (SVG) */}
      {binaryTrees.map((bt, idx) => (
        <SvgBinaryTreeRenderer key={`bt-${bt.name}-${idx}`} bt={bt} isLight={isLight} />
      ))}

      {/* 2D Grids / Matrices / Chessboards / Sudoku */}
      {grids.map((grid, i) => (
        <GridRenderer key={`grid-${grid.name}-${i}`} grid={grid} isLight={isLight} />
      ))}

      {/* 1D Arrays with Pointer Badges */}
      {arrays.map((arr, idx) => (
        <div
          key={`arr-${arr.name}-${idx}`}
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Table className={`w-3.5 h-3.5 ${isLight ? 'text-sky-600' : 'text-sky-400'}`} />
              <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                {arr.name}[]
              </span>
              <span className="text-[10px] font-mono text-slate-500">len = {arr.values.length}</span>
            </div>
            {Object.keys(arr.pointers).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {Object.entries(arr.pointers).map(([pName, pIdx]) => (
                  <span
                    key={pName}
                    className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border ${
                      isLight
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {pName}={pIdx}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-4 pb-1">
            {arr.values.map((val, cIdx) => {
              const h = arr.highlights[cIdx];
              const ptrsHere = Object.entries(arr.pointers)
                .filter(([, pIdx]) => pIdx === cIdx)
                .map(([pName]) => pName);

              let cellClass = isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900'
                : 'bg-slate-900 border-slate-700 text-slate-100';
              if (h === 'active') {
                cellClass = isLight
                  ? 'bg-amber-100 border-amber-500 text-amber-900'
                  : 'bg-amber-500/20 border-amber-400 text-amber-200';
              } else if (h === 'backtrack') {
                cellClass = isLight
                  ? 'bg-rose-100 border-rose-500 text-rose-900'
                  : 'bg-rose-500/20 border-rose-400 text-rose-200';
              } else if (h === 'pivot') {
                cellClass = isLight
                  ? 'bg-purple-100 border-purple-500 text-purple-900'
                  : 'bg-purple-500/20 border-purple-400 text-purple-200';
              } else if (h === 'sorted') {
                cellClass = isLight
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                  : 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
              }

              return (
                <div key={cIdx} className="relative flex flex-col items-center">
                  {ptrsHere.length > 0 && (
                    <div className="absolute -top-5 flex gap-0.5">
                      {ptrsHere.map((pn) => (
                        <span
                          key={pn}
                          className="text-[9px] font-mono font-bold px-1 rounded bg-sky-600 text-white"
                        >
                          {pn}
                        </span>
                      ))}
                    </div>
                  )}
                  <motion.div
                    animate={h ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                    className={`min-w-[36px] h-9 px-2 rounded-lg border flex items-center justify-center font-mono text-xs font-bold ${cellClass}`}
                  >
                    {String(val)}
                  </motion.div>
                  <span className="text-[9px] font-mono text-slate-500 mt-0.5">{cIdx}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* ArrayLists, Stacks, Sets & StringBuilders */}
      {lists.map((list, idx) => (
        <div
          key={`list-${list.name}-${idx}`}
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <List className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
              {list.name}
            </span>
            <span className="text-[10px] font-mono text-slate-500">({list.items.length})</span>
          </div>
          {list.items.length === 0 ? (
            <span className="text-xs font-mono text-slate-500">[ empty ]</span>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {list.items.map((item, i) => (
                <span
                  key={i}
                  className={`px-2 py-1 rounded-md border font-mono text-xs font-semibold ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                  }`}
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Memoization / DP Cache Tables */}
      {memoTables.map((memo, idx) => (
        <div
          key={`memo-${memo.name}-${idx}`}
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <Cpu className={`w-3.5 h-3.5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
            <span className={`font-mono text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
              Memoization Cache: {memo.name}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {memo.entries.map((e, i) => (
              <div
                key={i}
                className={`flex items-center justify-between px-2 py-1 rounded border text-[11px] font-mono ${
                  isLight
                    ? 'bg-purple-50 border-purple-200'
                    : 'bg-purple-950/30 border-purple-500/30'
                }`}
              >
                <span className={isLight ? 'text-purple-800' : 'text-purple-300'}>[{e.key}]</span>
                <span className={`font-bold ${isLight ? 'text-amber-800' : 'text-amber-200'}`}>{e.value}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Linked Lists */}
      {linkedLists.map((ll, idx) => (
        <div
          key={`ll-${ll.name}-${idx}`}
          className={`border rounded-xl p-3 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className={`font-mono text-xs font-bold mb-2 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            Linked List: {ll.name}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {ll.nodes.map((n, i) => (
              <React.Fragment key={n.id}>
                <div
                  className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold ${
                    n.active
                      ? isLight
                        ? 'bg-amber-100 border-amber-500 text-amber-900'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : isLight
                      ? 'bg-sky-50 border-sky-300 text-sky-900'
                      : 'bg-sky-950/60 border-sky-400/50 text-sky-200'
                  }`}
                >
                  {n.val}
                </div>
                {i < ll.nodes.length - 1 && <span className="text-slate-500 font-mono text-xs">→</span>}
              </React.Fragment>
            ))}
            <span className="text-slate-500 font-mono text-xs">→ null</span>
          </div>
        </div>
      ))}

      {/* Scalar Variables Summary if no complex structures detected */}
      {!hasAny && (
        <div
          className={`border rounded-xl p-4 ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <p className={`text-xs font-bold mb-2 ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>
            Active Primitive Variables
          </p>
          {Object.keys(inlineVars).length === 0 ? (
            <p className="text-xs text-slate-500">
              Step forward to inspect Arrays, Matrices, Trees, Graphs, and Variables automatically!
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(inlineVars).map(([k, v]) => (
                <div
                  key={k}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border font-mono text-xs ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <span className={isLight ? 'text-sky-700 font-semibold' : 'text-sky-300'}>{k}</span>
                  <span className={`font-bold ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
