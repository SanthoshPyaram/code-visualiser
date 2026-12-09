import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Box,
  Boxes,
  Cpu,
  Crown,
  GitFork,
  Grid3X3,
  Layers,
  Link2,
  List,
  Network,
  RefreshCw,
  Table,
  Type,
  Variable,
  Wrench,
} from 'lucide-react';
import type {
  BinaryTreeNodeSnapshot,
  BinaryTreeSnapshot,
  DataStructureSnapshot,
  GraphSnapshot,
  GridSnapshot,
  LinkedListSnapshot,
  StackFrameState,
  StringVarSnapshot,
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
  'bg-amber-400 text-zinc-950 border-amber-500',
  'bg-sky-400 text-zinc-950 border-sky-500',
  'bg-emerald-400 text-zinc-950 border-emerald-500',
  'bg-violet-400 text-white border-violet-500',
  'bg-rose-400 text-white border-rose-500',
];

const GRAPH_PALETTE_LIGHT = [
  { fill: '#FFFFFF', stroke: '#78716C', text: '#18181B' },
  { fill: '#FEE2E2', stroke: '#DC2626', text: '#991B1B' },
  { fill: '#DBEAFE', stroke: '#2563EB', text: '#1E3A8A' },
  { fill: '#CCFBF1', stroke: '#0D9488', text: '#115E59' },
  { fill: '#FEF3C7', stroke: '#D97706', text: '#92400E' },
  { fill: '#EDE9FE', stroke: '#7C3AED', text: '#5B21B6' },
];

const GRAPH_PALETTE_DARK = [
  { fill: '#1A1E26', stroke: '#64748B', text: '#F1F5F9' },
  { fill: '#450A0A', stroke: '#FB7185', text: '#FFE4E6' },
  { fill: '#0C2D48', stroke: '#38BDF8', text: '#E0F2FE' },
  { fill: '#042F2E', stroke: '#2DD4BF', text: '#CCFBF1' },
  { fill: '#451A03', stroke: '#FBBF24', text: '#FEF3C7' },
  { fill: '#2E1065', stroke: '#A78BFA', text: '#EDE9FE' },
];

function cardSurface(isLight: boolean): string {
  return isLight
    ? 'bg-white border-[#E5E2DC] shadow-2xs'
    : 'bg-[#13161B] border-[#262B36] shadow-sm';
}

function pointerPillStyle(name: string, isLight: boolean): string {
  const low = name.toLowerCase();
  if (low === 'head' || low === 'root' || low === 'low' || low === 'lo' || low === 'left' || low === 'l' || low === 'start') {
    return isLight
      ? 'bg-teal-600 text-white'
      : 'bg-teal-500/25 text-teal-200 border border-teal-400/50';
  }
  if (low === 'prev' || low === 'high' || low === 'hi' || low === 'right' || low === 'r' || low === 'end' || low === 'fast') {
    return isLight
      ? 'bg-rose-600 text-white'
      : 'bg-rose-500/25 text-rose-200 border border-rose-400/50';
  }
  if (low === 'mid' || low === 'pivot' || low === 'curr' || low === 'cur' || low === 'slow') {
    return isLight
      ? 'bg-amber-500 text-zinc-950'
      : 'bg-amber-500/25 text-amber-200 border border-amber-400/50';
  }
  return isLight
    ? 'bg-sky-600 text-white'
    : 'bg-sky-500/25 text-sky-200 border border-sky-400/50';
}

/* ==================== LINKED LIST VISUALIZER ==================== */
const LinkedListRenderer: React.FC<{ ll: LinkedListSnapshot; isLight: boolean }> = ({
  ll,
  isLight,
}) => {
  return (
    <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Link2 className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            {ll.name}
          </span>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              isLight
                ? 'bg-[#FAF9F6] border-[#E5E2DC] text-zinc-600'
                : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400'
            }`}
          >
            {ll.isDoubly ? 'Doubly Linked' : 'Singly Linked'} • {ll.nodes.length} node
            {ll.nodes.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ll.cycleToId && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                isLight
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              Cycle → Node#{ll.cycleToId}
            </span>
          )}
          {ll.nullPointers && ll.nullPointers.length > 0 && (
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                isLight
                  ? 'bg-zinc-100 border-zinc-300 text-zinc-700'
                  : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400'
              }`}
            >
              null: {ll.nullPointers.join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Node Chain with Pointer Labels & Memory Cells [ val | next ] */}
      <div className="overflow-x-auto pb-2 pt-1">
        <div className="inline-flex items-end gap-1.5 min-w-max">
          {ll.nodes.map((node, i) => {
            const isLast = i === ll.nodes.length - 1;
            const ptrs = node.pointers ?? [];
            const isActive = Boolean(node.active);

            return (
              <React.Fragment key={node.id}>
                <motion.div
                  layout
                  animate={isActive ? { y: -2 } : { y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="flex flex-col items-center"
                >
                  {/* Pointer Badges Row above node */}
                  <div className="min-h-[26px] flex flex-col items-center justify-end mb-1">
                    {ptrs.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-1">
                        {ptrs.map((p) => (
                          <span
                            key={p}
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md shadow-2xs ${pointerPillStyle(
                              p,
                              isLight
                            )}`}
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                    {ptrs.length > 0 && (
                      <span
                        className={`text-[10px] leading-none mt-0.5 ${
                          isLight ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        ↓
                      </span>
                    )}
                  </div>

                  {/* Two-Compartment Node Box: [ data | next ] */}
                  <div
                    className={`flex items-stretch rounded-xl border-2 overflow-hidden transition-colors ${
                      isActive
                        ? isLight
                          ? 'border-amber-500 bg-amber-50 shadow-sm'
                          : 'border-amber-400 bg-amber-500/15 shadow-md shadow-amber-950/30'
                        : ptrs.length > 0
                        ? isLight
                          ? 'border-teal-500 bg-teal-50/40'
                          : 'border-teal-400/70 bg-teal-500/10'
                        : isLight
                        ? 'border-zinc-300 bg-white'
                        : 'border-[#2E3543] bg-[#1A1E26]'
                    }`}
                  >
                    {/* Value Compartment */}
                    <div className="px-3.5 py-2 flex flex-col items-center justify-center min-w-[48px]">
                      <span
                        className={`font-mono text-sm font-extrabold ${
                          isActive
                            ? isLight
                              ? 'text-amber-950'
                              : 'text-amber-200'
                            : isLight
                            ? 'text-zinc-900'
                            : 'text-zinc-100'
                        }`}
                      >
                        {node.val}
                      </span>
                      <span
                        className={`text-[9px] font-mono ${
                          isLight ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        #{node.id}
                      </span>
                    </div>

                    {/* Pointer Compartment */}
                    <div
                      className={`px-2 py-2 border-l flex flex-col items-center justify-center ${
                        isActive
                          ? isLight
                            ? 'border-amber-300 bg-amber-100/70'
                            : 'border-amber-400/40 bg-amber-500/10'
                          : isLight
                          ? 'border-zinc-200 bg-[#FAF9F6]'
                          : 'border-[#2E3543] bg-[#13161B]'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isLast && !ll.cycleToId
                            ? isLight
                              ? 'border-2 border-zinc-400 bg-transparent'
                              : 'border-2 border-zinc-500 bg-transparent'
                            : isLight
                            ? 'bg-teal-600'
                            : 'bg-teal-400'
                        }`}
                        title={isLast && !ll.cycleToId ? 'next = null' : 'next pointer'}
                      />
                      <span
                        className={`text-[8px] font-mono mt-1 ${
                          isLight ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        next
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Link Connector */}
                {!isLast && (
                  <div className="pb-4 flex items-center">
                    {ll.isDoubly ? (
                      <ArrowLeftRight
                        className={`w-4 h-4 ${isLight ? 'text-teal-600' : 'text-teal-400'}`}
                      />
                    ) : (
                      <ArrowRight
                        className={`w-4 h-4 ${isLight ? 'text-teal-600' : 'text-teal-400'}`}
                      />
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Tail Null or Cycle Target */}
          <div className="pb-3.5 flex items-center gap-1.5">
            <ArrowRight
              className={`w-4 h-4 ${
                ll.cycleToId
                  ? isLight
                    ? 'text-rose-600'
                    : 'text-rose-400'
                  : isLight
                  ? 'text-zinc-400'
                  : 'text-zinc-500'
              }`}
            />
            {ll.cycleToId ? (
              <span
                className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold ${
                  isLight
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                }`}
              >
                ↺ Node#{ll.cycleToId}
              </span>
            ) : (
              <span
                className={`px-2.5 py-1.5 rounded-lg border border-dashed font-mono text-xs font-semibold ${
                  isLight
                    ? 'bg-[#FAF9F6] border-zinc-300 text-zinc-500'
                    : 'bg-[#1A1E26]/60 border-[#2E3543] text-zinc-400'
                }`}
              >
                null
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== STRING POOL & CHAR POINTER VISUALIZER ==================== */
const StringMemoryRenderer: React.FC<{
  strings: StringVarSnapshot[];
  pointers: Record<string, number>;
  isLight: boolean;
}> = ({ strings, pointers, isLight }) => {
  // Group String Pool items sharing the same addressLabel so s1 == s2 is visually obvious
  const grouped = useMemo(() => {
    const map = new Map<
      string,
      {
        addressLabel: string;
        location: 'pool' | 'heap';
        value: string;
        vars: Array<{ name: string; reassignedFrom?: string }>;
      }
    >();
    for (const st of strings) {
      const key = `${st.location}:${st.addressLabel}`;
      const existing = map.get(key);
      if (existing) {
        existing.vars.push({ name: st.varName, reassignedFrom: st.reassignedFrom });
      } else {
        map.set(key, {
          addressLabel: st.addressLabel,
          location: st.location,
          value: st.value,
          vars: [{ name: st.varName, reassignedFrom: st.reassignedFrom }],
        });
      }
    }
    return Array.from(map.values());
  }, [strings]);

  const poolCount = grouped.filter((g) => g.location === 'pool').length;
  const heapCount = grouped.filter((g) => g.location === 'heap').length;

  return (
    <div className={`border rounded-xl p-3.5 space-y-3 ${cardSurface(isLight)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Type className={`w-4 h-4 ${isLight ? 'text-sky-700' : 'text-sky-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            Strings &amp; Character Memory
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          {poolCount > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full border font-semibold ${
                isLight
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
              }`}
            >
              String Pool: {poolCount}
            </span>
          )}
          {heapCount > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full border font-semibold ${
                isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
              }`}
            >
              Heap (new): {heapCount}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        {grouped.map((slot) => {
          const isHeap = slot.location === 'heap';
          const ptrEntries = Object.entries(pointers).filter(
            ([, idx]) => idx >= 0 && idx < slot.value.length
          );

          return (
            <div
              key={`${slot.location}-${slot.addressLabel}`}
              className={`rounded-xl border p-3 space-y-2 ${
                isHeap
                  ? isLight
                    ? 'bg-rose-50/45 border-rose-200'
                    : 'bg-rose-950/20 border-rose-500/35'
                  : isLight
                  ? 'bg-sky-50/45 border-sky-200'
                  : 'bg-sky-950/20 border-sky-500/35'
              }`}
            >
              {/* Variable Reference Chips -> Memory Address */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {slot.vars.map((v) => (
                    <span
                      key={v.name}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-xs font-bold border ${
                        isLight
                          ? 'bg-white border-zinc-300 text-zinc-900'
                          : 'bg-[#1A1E26] border-[#2E3543] text-zinc-100'
                      }`}
                    >
                      {v.name}
                      <span className={isLight ? 'text-zinc-400' : 'text-zinc-500'}>→</span>
                    </span>
                  ))}
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      isHeap
                        ? isLight
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-500/30 text-rose-200 border border-rose-400/50'
                        : isLight
                        ? 'bg-sky-600 text-white'
                        : 'bg-sky-500/30 text-sky-200 border border-sky-400/50'
                    }`}
                  >
                    {slot.addressLabel} • {isHeap ? 'Heap Object' : 'String Pool'}
                  </span>
                  {slot.vars.length > 1 && !isHeap && (
                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                        isLight
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-teal-500/20 text-teal-300'
                      }`}
                    >
                      shared ref (== true)
                    </span>
                  )}
                  {slot.vars.some((v) => v.reassignedFrom !== undefined) && (
                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                        isLight
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                      }`}
                    >
                      Immutable copy: &quot;
                      {slot.vars.find((v) => v.reassignedFrom !== undefined)?.reassignedFrom}&quot; →
                      &quot;{slot.value}&quot;
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  len = {slot.value.length}
                </span>
              </div>

              {/* Character Cells with Index + Pointer Markers */}
              {slot.value.length === 0 ? (
                <div className={`text-[11px] font-mono italic ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  &quot;&quot; (empty string)
                </div>
              ) : (
                <div className="flex flex-wrap items-end gap-1.5 pt-1">
                  {slot.value.slice(0, 32).split('').map((ch, cIdx) => {
                    const ptrsHere = ptrEntries.filter(([, idx]) => idx === cIdx).map(([pn]) => pn);
                    const hasPtr = ptrsHere.length > 0;
                    return (
                      <div key={cIdx} className="flex flex-col items-center">
                        {hasPtr && (
                          <div className="flex flex-col items-center mb-1">
                            <div className="flex gap-0.5">
                              {ptrsHere.map((pn) => (
                                <span
                                  key={pn}
                                  className={`text-[9px] font-mono font-bold px-1 rounded ${pointerPillStyle(
                                    pn,
                                    isLight
                                  )}`}
                                >
                                  {pn}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono text-xs font-bold transition ${
                            hasPtr
                              ? isLight
                                ? 'bg-amber-100 border-amber-500 text-amber-950 ring-1 ring-amber-300'
                                : 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : isLight
                              ? 'bg-white border-zinc-300 text-zinc-900'
                              : 'bg-[#1A1E26] border-[#2E3543] text-zinc-100'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch}
                        </div>
                        <span className={`text-[9px] font-mono mt-0.5 ${isLight ? 'text-zinc-500' : 'text-zinc-500'}`}>
                          {cIdx}
                        </span>
                      </div>
                    );
                  })}
                  {slot.value.length > 32 && (
                    <span className="self-center text-[10px] font-mono text-zinc-500 ml-1">
                      +{slot.value.length - 32} chars
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== BINARY TREE SVG ==================== */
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
      side?: 'L' | 'R';
    }> = [];
    let maxD = 0;
    const countLeaves = (n?: BinaryTreeNodeSnapshot): number => {
      if (!n) return 0;
      if (!n.left && !n.right) return 1;
      return Math.max(1, countLeaves(n.left) + countLeaves(n.right));
    };
    const totalLeaves = Math.max(2, countLeaves(bt.root));
    const width = Math.max(360, totalLeaves * 76);
    const walk = (
      n: BinaryTreeNodeSnapshot | undefined,
      depth: number,
      xMin: number,
      xMax: number,
      px?: number,
      py?: number,
      side?: 'L' | 'R'
    ) => {
      if (!n) return;
      maxD = Math.max(maxD, depth);
      const x = (xMin + xMax) / 2;
      const y = 36 + depth * 68;
      nodes.push({ id: n.id, val: n.val, x, y, active: n.active, parentX: px, parentY: py, side });
      const mid = (xMin + xMax) / 2;
      if (n.left) walk(n.left, depth + 1, xMin, mid, x, y, 'L');
      if (n.right) walk(n.right, depth + 1, mid, xMax, x, y, 'R');
    };
    walk(bt.root, 0, 20, width - 20);
    const height = Math.max(170, (maxD + 1) * 68 + 30);
    return { nodes, width, height };
  }, [bt]);

  if (!layout) return null;

  return (
    <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <GitFork className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            Binary Tree: {bt.name}
          </span>
        </div>
        <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
          {layout.nodes.length} nodes
        </span>
      </div>
      <div className="overflow-x-auto flex justify-center">
        <svg
          width="100%"
          height={Math.min(320, layout.height)}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="max-w-full"
        >
          {layout.nodes.map((n) => {
            if (n.parentX === undefined || n.parentY === undefined) return null;
            const midY = (n.parentY + n.y) / 2;
            const labelX = (n.parentX + n.x) / 2 + (n.side === 'L' ? -9 : 9);
            const labelY = midY - 3;
            return (
              <g key={`e-${n.id}`}>
                <path
                  d={`M ${n.parentX} ${n.parentY + 19} C ${n.parentX} ${midY}, ${n.x} ${midY}, ${n.x} ${n.y - 19}`}
                  fill="none"
                  stroke={n.active ? (isLight ? '#D97706' : '#FBBF24') : isLight ? '#CBD5E1' : '#334155'}
                  strokeWidth={n.active ? 2.4 : 1.8}
                />
                {n.side && (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    fill={isLight ? '#94A3B8' : '#64748B'}
                    fontSize={9}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={600}
                  >
                    {n.side}
                  </text>
                )}
              </g>
            );
          })}
          {layout.nodes.map((n) => (
            <g key={`n-${n.id}`} transform={`translate(${n.x}, ${n.y})`}>
              {n.active && (
                <circle
                  r={24}
                  fill="none"
                  stroke={isLight ? 'rgba(217,119,6,0.35)' : 'rgba(251,191,36,0.35)'}
                  strokeWidth={4}
                />
              )}
              <circle
                r={19}
                fill={
                  n.active
                    ? isLight
                      ? '#FEF3C7'
                      : '#451A03'
                    : isLight
                    ? '#F0FDFA'
                    : '#1A1E26'
                }
                stroke={n.active ? '#F59E0B' : isLight ? '#0D9488' : '#2DD4BF'}
                strokeWidth={n.active ? 2.8 : 1.8}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fill={
                  n.active
                    ? isLight
                      ? '#78350F'
                      : '#FEF3C7'
                    : isLight
                    ? '#115E59'
                    : '#F1F5F9'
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

/* ==================== GRAPH SVG ==================== */
const SvgGraphRenderer: React.FC<{ graph: GraphSnapshot; isLight: boolean }> = ({
  graph,
  isLight,
}) => {
  const n = graph.nodes.length;
  const cx = 200;
  const cy = 128;
  const radius = Math.min(92, Math.max(62, n * 16));
  const palette = isLight ? GRAPH_PALETTE_LIGHT : GRAPH_PALETTE_DARK;

  const coords = graph.nodes.map((_, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(1, n) - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  return (
    <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Network className={`w-4 h-4 ${isLight ? 'text-violet-700' : 'text-violet-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            Graph: {graph.name}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
              isLight
                ? 'bg-[#FAF9F6] border-[#E5E2DC] text-zinc-600'
                : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400'
            }`}
          >
            {n} vertices • {graph.edges.length} edges
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <svg width="100%" height={250} viewBox="0 0 400 256" className="max-w-md">
          <defs>
            <marker
              id={`arrow-${graph.name}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={isLight ? '#64748B' : '#94A3B8'} />
            </marker>
          </defs>

          {graph.edges.map((e, i) => {
            const p1 = coords[e.from];
            const p2 = coords[e.to];
            if (!p1 || !p2) return null;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.hypot(dx, dy) || 1;
            const r = 19;
            const x1 = p1.x + (dx / dist) * r;
            const y1 = p1.y + (dy / dist) * r;
            const x2 = p2.x - (dx / dist) * (e.directed ? r + 3 : r);
            const y2 = p2.y - (dy / dist) * (e.directed ? r + 3 : r);

            return (
              <line
                key={`ge-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isLight ? '#94A3B8' : '#475569'}
                strokeWidth={2}
                markerEnd={e.directed ? `url(#arrow-${graph.name})` : undefined}
              />
            );
          })}

          {graph.nodes.map((node, idx) => {
            const pos = coords[idx];
            const cIdx = node.colorId && node.colorId > 0 ? node.colorId % palette.length : 0;
            const style = palette[cIdx];
            const isVisitedNoColor = cIdx === 0 && node.visited;
            const fill = isVisitedNoColor ? (isLight ? '#E0F2FE' : '#0C2D48') : style.fill;
            const stroke = node.active
              ? '#F59E0B'
              : isVisitedNoColor
              ? isLight
                ? '#0284C7'
                : '#38BDF8'
              : style.stroke;

            return (
              <g key={`gv-${node.id}`} transform={`translate(${pos.x}, ${pos.y})`}>
                <circle r={19} fill={fill} stroke={stroke} strokeWidth={node.active ? 3.2 : 2} />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isVisitedNoColor && !isLight ? '#E0F2FE' : style.text}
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

/* ==================== TOWER OF HANOI ==================== */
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
    <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            Tower of Hanoi Pegs ({state.totalDisks} Disks)
          </span>
        </div>
        {state.lastMove && (
          <span
            className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border ${
              isLight
                ? 'text-teal-800 bg-teal-50 border-teal-200'
                : 'text-teal-300 bg-teal-500/15 border-teal-400/40'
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
                  isLight ? 'border-zinc-400' : 'border-zinc-600'
                }`}
              >
                <div
                  className={`absolute bottom-0 w-1.5 h-28 rounded-t ${
                    isLight ? 'bg-zinc-300' : 'bg-zinc-700'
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
                      className={`relative z-10 h-5 mb-0.5 rounded-md border font-mono text-[10px] font-bold flex items-center justify-center shadow-2xs ${color}`}
                    >
                      {d}
                    </motion.div>
                  );
                })}
              </div>
              <span className={`mt-1.5 font-mono text-xs font-bold ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                Peg {pegName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 2D GRID / MATRIX / CHESSBOARD / SUDOKU ==================== */
const GridRenderer: React.FC<{ grid: GridSnapshot; isLight: boolean }> = ({ grid, isLight }) => {
  const numCols = grid.rows[0]?.length ?? 0;

  return (
    <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <Grid3X3 className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
          <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            {grid.name}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
              isLight
                ? 'bg-[#FAF9F6] border-[#E5E2DC] text-zinc-600'
                : 'bg-[#1A1E26] border-[#2C323F] text-zinc-400'
            }`}
          >
            {grid.rows.length}×{numCols}
            {grid.isChessboard ? ' Chessboard' : grid.isSudoku ? ' Sudoku' : ' Matrix'}
          </span>
        </div>
        {grid.currentCell && (
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
              isLight
                ? 'bg-amber-100 text-amber-900'
                : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
            }`}
          >
            Cell ({grid.currentCell[0]}, {grid.currentCell[1]})
          </span>
        )}
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div className="inline-flex flex-col gap-1">
          {/* Column indices */}
          <div
            className="grid gap-1 pl-6"
            style={{ gridTemplateColumns: `repeat(${numCols}, minmax(30px, 38px))` }}
          >
            {Array.from({ length: numCols }).map((_, c) => (
              <div
                key={`ch-${c}`}
                className={`text-center font-mono text-[9px] font-semibold ${
                  isLight ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                {c}
              </div>
            ))}
          </div>

          <div className="flex items-stretch gap-1">
            {/* Row indices */}
            <div className="flex flex-col justify-around pr-1">
              {grid.rows.map((_, r) => (
                <div
                  key={`rh-${r}`}
                  className={`font-mono text-[9px] font-semibold text-right w-4 ${
                    isLight ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  {r}
                </div>
              ))}
            </div>

            <div
              className={`inline-grid gap-0.5 p-1.5 rounded-xl border ${
                isLight ? 'bg-[#EAE6DD] border-[#D8D4CB]' : 'bg-[#0D0F12] border-[#262B36]'
              }`}
              style={{ gridTemplateColumns: `repeat(${numCols}, minmax(30px, 38px))` }}
            >
              {grid.rows.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  const st = grid.cellStates[key];
                  const isDarkSquare = (r + c) % 2 === 1;

                  let bg = isLight
                    ? 'bg-white text-zinc-900'
                    : 'bg-[#1A1E26] text-zinc-100';
                  if (grid.isChessboard) {
                    bg = isLight
                      ? isDarkSquare
                        ? 'bg-zinc-300 text-zinc-900'
                        : 'bg-amber-50 text-zinc-900'
                      : isDarkSquare
                      ? 'bg-[#181C24] text-zinc-200'
                      : 'bg-[#262C38] text-zinc-100';
                  }
                  if (st === 'queen') {
                    bg = isLight
                      ? 'bg-amber-200 text-amber-950 ring-1 ring-amber-500'
                      : 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/80';
                  } else if (st === 'active') {
                    bg = isLight
                      ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-500'
                      : 'bg-amber-500/30 text-amber-100 ring-2 ring-amber-400';
                  } else if (st === 'backtrack') {
                    bg = isLight
                      ? 'bg-rose-200 text-rose-950 ring-1 ring-rose-500'
                      : 'bg-rose-500/30 text-rose-200 ring-1 ring-rose-400';
                  } else if (st === 'visited') {
                    bg = isLight
                      ? 'bg-sky-100 text-sky-900 border border-sky-300'
                      : 'bg-sky-500/25 text-sky-200 border border-sky-400/40';
                  } else if (st === 'blocked') {
                    bg = isLight ? 'bg-zinc-700 text-zinc-300' : 'bg-[#090B0E] text-zinc-600';
                  }

                  const sudokuRightBorder =
                    grid.isSudoku && (c === 2 || c === 5)
                      ? isLight
                        ? 'border-r-2 border-r-zinc-800'
                        : 'border-r-2 border-r-amber-400/70'
                      : '';
                  const sudokuBottomBorder =
                    grid.isSudoku && (r === 2 || r === 5)
                      ? isLight
                        ? 'border-b-2 border-b-zinc-800'
                        : 'border-b-2 border-b-amber-400/70'
                      : '';

                  return (
                    <motion.div
                      key={key}
                      animate={st === 'active' || st === 'backtrack' ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={`h-8 flex items-center justify-center font-mono text-xs font-bold rounded-[4px] ${bg} ${sudokuRightBorder} ${sudokuBottomBorder}`}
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
      </div>
    </div>
  );
};

/* ==================== MAIN DATA STRUCTURE VIEW ==================== */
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
    pointers = {},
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

  // Compact live primitive/scalar variables (skip arrays/objects already visualized)
  const renderedNames = useMemo(() => {
    const set = new Set<string>();
    arrays.forEach((a) => set.add(a.name));
    grids.forEach((g) => set.add(g.name));
    linkedLists.forEach((l) => set.add(l.name));
    binaryTrees.forEach((b) => set.add(b.name));
    graphs.forEach((g) => set.add(g.name));
    strings.forEach((s) => set.add(s.varName));
    stringBuilders.forEach((sb) => set.add(sb.varName));
    return set;
  }, [arrays, grids, linkedLists, binaryTrees, graphs, strings, stringBuilders]);

  const scalarVars = useMemo(() => {
    return Object.entries(inlineVars).filter(([k, v]) => {
      if (renderedNames.has(k)) return false;
      if (k === 'args' && v === '[]') return false;
      return true;
    });
  }, [inlineVars, renderedNames]);

  return (
    <div
      className={`h-full overflow-y-auto p-3.5 space-y-3.5 ${
        isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
      }`}
    >
      {/* Always show compact Live Variables Strip when primitive vars exist */}
      {scalarVars.length > 0 && (
        <div className={`border rounded-xl px-3.5 py-2.5 ${cardSurface(isLight)}`}>
          <div className="flex items-center gap-2 mb-2">
            <Variable className={`w-3.5 h-3.5 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
            <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
              Live Variables
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {scalarVars.map(([k, v]) => (
              <div
                key={k}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs ${
                  isLight
                    ? 'bg-[#FAF9F6] border-[#E5E2DC]'
                    : 'bg-[#1A1E26] border-[#2C323F]'
                }`}
              >
                <span className={isLight ? 'text-sky-700 font-semibold' : 'text-sky-300 font-semibold'}>
                  {k}
                </span>
                <span className={isLight ? 'text-zinc-400' : 'text-zinc-500'}>=</span>
                <span className={`font-bold ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Linked Lists */}
      {linkedLists.map((ll, idx) => (
        <LinkedListRenderer key={`ll-${ll.name}-${idx}`} ll={ll} isLight={isLight} />
      ))}

      {/* Binary Trees (SVG) */}
      {binaryTrees.map((bt, idx) => (
        <SvgBinaryTreeRenderer key={`bt-${bt.name}-${idx}`} bt={bt} isLight={isLight} />
      ))}

      {/* Graphs */}
      {graphs.map((g, i) => (
        <SvgGraphRenderer key={`graph-${g.name}-${i}`} graph={g} isLight={isLight} />
      ))}

      {/* 2D Grids / Matrices / Chessboards / Sudoku */}
      {grids.map((grid, i) => (
        <GridRenderer key={`grid-${grid.name}-${i}`} grid={grid} isLight={isLight} />
      ))}

      {/* 1D Arrays with Pointer Badges */}
      {arrays.map((arr, idx) => (
        <div key={`arr-${arr.name}-${idx}`} className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Table className={`w-4 h-4 ${isLight ? 'text-sky-700' : 'text-sky-400'}`} />
              <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                {arr.name}[]
              </span>
              <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                len = {arr.values.length}
              </span>
            </div>
            {Object.keys(arr.pointers).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {Object.entries(arr.pointers).map(([pName, pIdx]) => (
                  <span
                    key={pName}
                    className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md ${pointerPillStyle(
                      pName,
                      isLight
                    )}`}
                  >
                    {pName}={pIdx}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-2 pt-1 pb-1">
            {arr.values.map((val, cIdx) => {
              const h = arr.highlights[cIdx];
              const ptrsHere = Object.entries(arr.pointers)
                .filter(([, pIdx]) => pIdx === cIdx)
                .map(([pName]) => pName);

              let cellClass = isLight
                ? 'bg-[#FAF9F6] border-zinc-300 text-zinc-900'
                : 'bg-[#1A1E26] border-[#2E3543] text-zinc-100';
              if (h === 'active') {
                cellClass = isLight
                  ? 'bg-amber-100 border-amber-500 text-amber-950'
                  : 'bg-amber-500/20 border-amber-400 text-amber-200';
              } else if (h === 'backtrack') {
                cellClass = isLight
                  ? 'bg-rose-100 border-rose-500 text-rose-950'
                  : 'bg-rose-500/20 border-rose-400 text-rose-200';
              } else if (h === 'pivot') {
                cellClass = isLight
                  ? 'bg-violet-100 border-violet-500 text-violet-950'
                  : 'bg-violet-500/20 border-violet-400 text-violet-200';
              } else if (h === 'sorted') {
                cellClass = isLight
                  ? 'bg-teal-100 border-teal-500 text-teal-950'
                  : 'bg-teal-500/20 border-teal-400 text-teal-200';
              }

              return (
                <div key={cIdx} className="flex flex-col items-center">
                  <div className="min-h-[22px] flex flex-col items-center justify-end mb-1">
                    {ptrsHere.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-0.5">
                        {ptrsHere.map((pn) => (
                          <span
                            key={pn}
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${pointerPillStyle(
                              pn,
                              isLight
                            )}`}
                          >
                            {pn}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <motion.div
                    animate={h ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                    className={`min-w-[40px] h-10 px-2.5 rounded-lg border-2 flex items-center justify-center font-mono text-xs font-bold ${cellClass}`}
                  >
                    {String(val)}
                  </motion.div>
                  <span className={`text-[9px] font-mono mt-1 ${isLight ? 'text-zinc-500' : 'text-zinc-500'}`}>
                    {cIdx}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* StringBuilder Mutable Buffer Visualizer */}
      {stringBuilders.length > 0 && (
        <div className={`border rounded-xl p-3.5 space-y-2.5 ${cardSurface(isLight)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
              <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                StringBuilder Mutable Buffer
              </span>
            </div>
            <span
              className={`text-[10px] font-mono font-semibold ${
                isLight ? 'text-teal-700' : 'text-teal-300'
              }`}
            >
              Mutates In-Place (Same Heap Address)
            </span>
          </div>
          {stringBuilders.map((sb) => {
            const pct = Math.min(100, Math.round((sb.length / Math.max(1, sb.capacity)) * 100));
            const previewSlots = Math.min(sb.capacity, Math.max(sb.length + 3, 12));
            return (
              <div
                key={`${sb.varName}-${sb.addressLabel}`}
                className={`rounded-xl border p-3 space-y-2 ${
                  isLight ? 'bg-teal-50/40 border-teal-200' : 'bg-teal-950/20 border-teal-500/35'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                      {sb.varName}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold ${
                        isLight
                          ? 'bg-teal-600 text-white'
                          : 'bg-teal-500/30 text-teal-200 border border-teal-400/50'
                      }`}
                    >
                      {sb.addressLabel}
                    </span>
                    {sb.lastOp && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                          isLight
                            ? 'bg-white border-teal-300 text-teal-800'
                            : 'bg-[#1A1E26] border-teal-500/40 text-teal-300'
                        }`}
                      >
                        last: {sb.lastOp}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-mono font-bold ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                    len = {sb.length} / cap = {sb.capacity} ({pct}%)
                  </span>
                </div>

                <div className={`h-1.5 w-full rounded-full overflow-hidden ${isLight ? 'bg-zinc-200' : 'bg-[#262B36]'}`}>
                  <div
                    className={`h-full transition-all duration-300 ${isLight ? 'bg-teal-600' : 'bg-teal-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-1 pt-0.5">
                  {Array.from({ length: Math.min(previewSlots, 32) }).map((_, i) => {
                    const ch = i < sb.length ? sb.text[i] : null;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-xs font-bold ${
                            ch !== null
                              ? isLight
                                ? 'bg-teal-100 border-teal-400 text-teal-950'
                                : 'bg-teal-500/20 border-teal-400/70 text-teal-200'
                              : isLight
                              ? 'bg-white/80 border-dashed border-zinc-300 text-zinc-400'
                              : 'bg-[#1A1E26]/60 border-dashed border-[#2E3543] text-zinc-600'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch ?? '·'}
                        </div>
                        <span className="text-[9px] font-mono text-zinc-500">{i}</span>
                      </div>
                    );
                  })}
                  {sb.capacity > 32 && (
                    <span className="self-center text-[10px] font-mono text-zinc-500 ml-1">
                      +{sb.capacity - 32} more slots
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Strings (Grouped by Pool vs Heap with Character Pointers) */}
      {strings.length > 0 && (
        <StringMemoryRenderer strings={strings} pointers={pointers} isLight={isLight} />
      )}

      {/* Tower of Hanoi Pegs */}
      {isHanoi && (
        <HanoiPegsRenderer
          consoleOutput={consoleOutput}
          callStack={callStack}
          isLight={isLight}
        />
      )}

      {/* Collections: Stacks, Queues, PriorityQueues, Lists, Sets */}
      {lists.map((list, idx) => {
        const isStack = list.name.includes('(Stack)');
        const isQueue = list.name.includes('ArrayDeque') || list.name.includes('Queue');
        const isHeap = list.name.includes('PriorityQueue');
        const isLinked = list.name.includes('(LinkedList)');

        return (
          <div key={`list-${list.name}-${idx}`} className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <List className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
                <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                  {list.name}
                </span>
                <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  size = {list.items.length}
                </span>
              </div>
              {isStack && (
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isLight ? 'bg-amber-100 text-amber-900' : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  LIFO • TOP → right
                </span>
              )}
              {isQueue && !isHeap && (
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isLight ? 'bg-sky-100 text-sky-900' : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  FIFO • FRONT → REAR
                </span>
              )}
              {isHeap && (
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isLight ? 'bg-violet-100 text-violet-900' : 'bg-violet-500/20 text-violet-300'
                  }`}
                >
                  HEAP • TOP = {list.items[0] ?? '∅'}
                </span>
              )}
            </div>

            {list.items.length === 0 ? (
              <span className="text-xs font-mono text-zinc-500">[ empty ]</span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {isQueue && !isHeap && (
                  <span className={`text-[10px] font-mono font-bold mr-1 ${isLight ? 'text-sky-700' : 'text-sky-400'}`}>
                    FRONT
                  </span>
                )}
                {list.items.map((item, i) => {
                  const isTopItem =
                    (isStack && i === list.items.length - 1) || ((isQueue || isHeap) && i === 0);
                  return (
                    <React.Fragment key={i}>
                      <div
                        className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold transition ${
                          isTopItem
                            ? isLight
                              ? 'bg-amber-100 border-amber-400 text-amber-950'
                              : 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : isLight
                            ? 'bg-teal-50 border-teal-200 text-teal-900'
                            : 'bg-[#1A1E26] border-teal-500/35 text-teal-200'
                        }`}
                      >
                        {item}
                      </div>
                      {isLinked && i < list.items.length - 1 && (
                        <ArrowLeftRight className={`w-3.5 h-3.5 ${isLight ? 'text-zinc-400' : 'text-zinc-500'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
                {isQueue && !isHeap && (
                  <span className={`text-[10px] font-mono font-bold ml-1 ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    REAR
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* HashMaps, TreeMaps & DP Memo Tables */}
      {memoTables.map((memo, idx) => (
        <div key={`memo-${memo.name}-${idx}`} className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
          <div className="flex items-center gap-2 mb-2.5">
            <Cpu className={`w-4 h-4 ${isLight ? 'text-violet-700' : 'text-violet-400'}`} />
            <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
              {memo.name}
            </span>
          </div>
          {memo.entries.length === 0 ? (
            <span className="text-xs font-mono text-zinc-500">{'{ empty }'}</span>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {memo.entries.map((e, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                    isLight
                      ? 'bg-violet-50/70 border-violet-200'
                      : 'bg-violet-500/10 border-violet-500/35'
                  }`}
                >
                  <span className={isLight ? 'text-violet-800 font-semibold' : 'text-violet-300 font-semibold'}>
                    {e.key}
                  </span>
                  <span className={isLight ? 'text-zinc-400 mx-1' : 'text-zinc-500 mx-1'}>→</span>
                  <span className={`font-bold ${isLight ? 'text-amber-800' : 'text-amber-200'}`}>{e.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Class Hierarchy & Polymorphism Blueprint */}
      {classHierarchy.length > 0 && (
        <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Boxes className={`w-4 h-4 ${isLight ? 'text-violet-700' : 'text-violet-400'}`} />
              <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                Class Hierarchy &amp; Types
              </span>
            </div>
            <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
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
                      : 'bg-violet-500/15 border-violet-400 ring-1 ring-violet-400/40'
                    : isLight
                    ? 'bg-[#FAF9F6] border-[#E5E2DC]'
                    : 'bg-[#1A1E26] border-[#2C323F]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded uppercase ${
                        cls.isInterface
                          ? isLight
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-sky-500/20 text-sky-300'
                          : cls.isAbstract
                          ? isLight
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-amber-500/20 text-amber-300'
                          : isLight
                          ? 'bg-violet-100 text-violet-800'
                          : 'bg-violet-500/20 text-violet-300'
                      }`}
                    >
                      {cls.isInterface ? 'interface' : cls.isAbstract ? 'abstract' : 'class'}
                    </span>
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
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
                      <span
                        className={`px-1.5 py-0.5 rounded border ${
                          isLight
                            ? 'bg-teal-50 border-teal-200 text-teal-800'
                            : 'bg-teal-500/15 border-teal-400/40 text-teal-300'
                        }`}
                      >
                        extends {cls.superClass}
                      </span>
                    )}
                    {cls.interfaces.length > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded border ${
                          isLight
                            ? 'bg-sky-50 border-sky-200 text-sky-800'
                            : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                        }`}
                      >
                        implements {cls.interfaces.join(', ')}
                      </span>
                    )}
                  </div>
                )}

                {cls.fields.length > 0 && (
                  <div className={`text-[10px] font-mono truncate ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                    Fields: {cls.fields.join(', ')}
                  </div>
                )}
                {cls.methods.length > 0 && (
                  <div className={`text-[10px] font-mono truncate mt-0.5 ${isLight ? 'text-violet-700' : 'text-violet-300'}`}>
                    Methods: {cls.methods.join(', ')}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* JVM Heap Objects & Stack References */}
      {heapObjects.length > 0 && (
        <div className={`border rounded-xl p-3.5 ${cardSurface(isLight)}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Box className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <span className={`font-mono text-xs font-bold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                Heap Objects &amp; References
              </span>
            </div>
            <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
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
                      : 'bg-amber-500/10 border-amber-400 ring-1 ring-amber-400/40'
                    : isLight
                    ? 'bg-[#FAF9F6] border-[#E5E2DC]'
                    : 'bg-[#1A1E26] border-[#2C323F]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
                      {obj.label}
                    </span>
                    {obj.inheritanceChain.length > 1 && (
                      <span className={`text-[10px] font-mono ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        ({obj.inheritanceChain.join(' → ')})
                      </span>
                    )}
                  </div>
                  {obj.isActiveThis && (
                    <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-amber-500 text-zinc-950">
                      this
                    </span>
                  )}
                </div>

                {obj.referencedBy.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {obj.referencedBy.map((ref) => (
                      <span
                        key={ref}
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          isLight
                            ? 'bg-sky-50 border-sky-200 text-sky-800'
                            : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                        }`}
                      >
                        ref: {ref} →
                      </span>
                    ))}
                  </div>
                )}

                {obj.fields.length === 0 ? (
                  <div className="text-[10px] font-mono text-zinc-500 italic">(no instance fields)</div>
                ) : (
                  <div className="space-y-1">
                    {obj.fields.map((f) => (
                      <div
                        key={f.name}
                        className={`flex items-center justify-between px-2 py-1 rounded border text-[11px] font-mono ${
                          isLight ? 'bg-white border-[#E5E2DC]' : 'bg-[#13161B] border-[#262B36]'
                        }`}
                      >
                        <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>{f.name}</span>
                        <span
                          className={`font-bold ${
                            f.isRef
                              ? isLight
                                ? 'text-violet-700'
                                : 'text-violet-300'
                              : isLight
                              ? 'text-teal-700'
                              : 'text-teal-300'
                          }`}
                        >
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

      {/* Empty fallback when no structures and no scalar vars yet */}
      {!hasAny && scalarVars.length === 0 && (
        <div className={`border rounded-xl p-6 text-center ${cardSurface(isLight)}`}>
          <p className={`text-sm font-bold mb-1 ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
            Ready to Visualize
          </p>
          <p className={`text-xs ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Step forward or press Play to watch variables, data structures, objects, and execution flow update in real time.
          </p>
        </div>
      )}
    </div>
  );
};
