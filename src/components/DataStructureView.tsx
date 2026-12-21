import React, { useEffect, useMemo, useRef } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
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
  Sparkles,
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
  LineHighlightType,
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
  stepExplanation?: string;
  currentLine?: number;
  highlightType?: LineHighlightType;
  stepIndex?: number;
  theme: ThemeMode;
}

const HANOI_COLORS = [
  'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 border-amber-500',
  'bg-gradient-to-r from-sky-400 to-blue-500 text-white border-blue-600',
  'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 border-emerald-600',
  'bg-gradient-to-r from-violet-500 to-purple-500 text-white border-violet-600',
  'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-rose-600',
];

const GRAPH_PALETTE_LIGHT = [
  { fill: '#FFFFFF', stroke: '#64748B', text: '#0F172A' },
  { fill: '#FFE4E6', stroke: '#E11D48', text: '#881337' },
  { fill: '#DBEAFE', stroke: '#2563EB', text: '#1E3A8A' },
  { fill: '#D1FAE5', stroke: '#059669', text: '#064E3B' },
  { fill: '#FEF3C7', stroke: '#D97706', text: '#78350F' },
  { fill: '#EDE9FE', stroke: '#7C3AED', text: '#4C1D95' },
];

const GRAPH_PALETTE_DARK = [
  { fill: '#111C33', stroke: '#60A5FA', text: '#F1F5F9' },
  { fill: '#4C0519', stroke: '#FB7185', text: '#FFE4E6' },
  { fill: '#0C2D57', stroke: '#38BDF8', text: '#E0F2FE' },
  { fill: '#064E3B', stroke: '#34D399', text: '#D1FAE5' },
  { fill: '#451A03', stroke: '#FBBF24', text: '#FEF3C7' },
  { fill: '#3B0764', stroke: '#C084FC', text: '#F3E8FF' },
];

function cardSurface(isLight: boolean): string {
  return isLight ? 'viz-card-light' : 'viz-card-dark';
}

function pointerPillStyle(name: string, isLight: boolean): string {
  const low = name.toLowerCase();
  if (
    low === 'head' ||
    low.endsWith('.head') ||
    low === 'root' ||
    low === 'low' ||
    low === 'lo' ||
    low === 'left' ||
    low === 'l' ||
    low === 'start'
  ) {
    return isLight
      ? 'bg-emerald-600 text-white border border-emerald-700 shadow-sm'
      : 'bg-emerald-500/30 text-emerald-100 border border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]';
  }
  if (
    low === 'prev' ||
    low === 'high' ||
    low === 'hi' ||
    low === 'right' ||
    low === 'r' ||
    low === 'end' ||
    low === 'fast' ||
    low.endsWith('.tail')
  ) {
    return isLight
      ? 'bg-rose-600 text-white border border-rose-700 shadow-sm'
      : 'bg-rose-500/30 text-rose-100 border border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.35)]';
  }
  if (low === 'mid' || low === 'pivot' || low === 'curr' || low === 'cur' || low === 'temp' || low === 'slow' || low === 'new') {
    return isLight
      ? 'bg-amber-500 text-slate-950 border border-amber-600 shadow-sm'
      : 'bg-amber-400/30 text-amber-100 border border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.35)]';
  }
  if (low === 'nxt' || low === 'next' || low === 'newhead' || low === 'rev' || low === 'merged') {
    return isLight
      ? 'bg-indigo-600 text-white border border-indigo-700 shadow-sm'
      : 'bg-indigo-500/35 text-indigo-100 border border-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.35)]';
  }
  return isLight
    ? 'bg-blue-600 text-white border border-blue-700 shadow-sm'
    : 'bg-sky-500/30 text-sky-100 border border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.35)]';
}

interface NodePrevMeta {
  chainName: string;
  index: number;
  nextId: string | null | undefined;
}

/* ==================== LINKED LIST VISUALIZER (ANIMATED) ==================== */
const LinkedListRenderer: React.FC<{
  ll: LinkedListSnapshot;
  isLight: boolean;
  prevNodesMap: Map<string, NodePrevMeta>;
  usedLayoutIds: Set<string>;
}> = ({ ll, isLight, prevNodesMap, usedLayoutIds }) => {
  const roleBadge =
    ll.role === 'constructing'
      ? {
          label: 'CREATING NODE',
          cls: isLight
            ? 'bg-amber-500 text-slate-950 border-amber-600'
            : 'bg-amber-400/25 text-amber-200 border-amber-400/70',
        }
      : ll.role === 'detached'
      ? {
          label: 'POINTER SUB-CHAIN',
          cls: isLight
            ? 'bg-indigo-600 text-white border-indigo-700'
            : 'bg-indigo-500/30 text-indigo-200 border-indigo-400/70',
        }
      : {
          label: ll.isDoubly ? 'DOUBLY LINKED' : 'SINGLY LINKED',
          cls: isLight
            ? 'bg-blue-600 text-white border-blue-700'
            : 'bg-sky-500/25 text-sky-200 border-sky-400/70',
        };

  return (
    <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
              ll.role === 'constructing'
                ? isLight
                  ? 'bg-amber-100 border-amber-400 text-amber-800'
                  : 'bg-amber-500/25 text-amber-200 border-amber-400/60'
                : isLight
                ? 'bg-blue-100 border-blue-300 text-blue-800'
                : 'bg-sky-500/25 text-sky-200 border-sky-400/50'
            }`}
          >
            <Link2 className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}>
            {ll.name}
          </span>
          <span
            className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full border ${roleBadge.cls}`}
          >
            {roleBadge.label} • {ll.nodes.length} node{ll.nodes.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ll.cycleToId && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                isLight
                  ? 'bg-rose-100 border-rose-400 text-rose-900'
                  : 'bg-rose-500/25 border-rose-400/70 text-rose-200'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              Cycle → Node#{ll.cycleToId}
            </span>
          )}
          {ll.nullPointers && ll.nullPointers.length > 0 && (
            <span
              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                isLight
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-rose-950/60 border-rose-500/60 text-rose-200'
              }`}
            >
              null ptrs: {ll.nullPointers.join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Animated Node Chain */}
      <div className="overflow-x-auto pb-2 pt-2">
        {ll.nodes.length === 0 ? (
          <div className="flex items-center gap-2.5 py-2">
            <span
              className={`text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg border ${
                isLight
                  ? 'bg-emerald-600 border-emerald-700 text-white'
                  : 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
              }`}
            >
              {ll.name}
            </span>
            <ArrowRight className={`w-4 h-4 ${isLight ? 'text-slate-600' : 'text-slate-300'}`} />
            <span
              className={`px-3 py-1.5 rounded-xl border-2 border-dashed font-mono text-xs font-extrabold ${
                isLight
                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                  : 'bg-rose-950/60 border-rose-500/70 text-rose-200'
              }`}
            >
              ∅ null (Empty List)
            </span>
          </div>
        ) : (
          <div className="inline-flex items-end gap-1.5 min-w-max">
            {ll.nodes.map((node, i) => {
              const isLast = i === ll.nodes.length - 1;
              const ptrs = node.pointers ?? [];
              const isActive = Boolean(node.active);
              const prevMeta = prevNodesMap.get(node.id);
              const isNew = prevNodesMap.size > 0 && !prevMeta;
              const isMoved = Boolean(
                prevMeta && (prevMeta.chainName !== ll.name || prevMeta.index !== i)
              );
              const nextRelinked = Boolean(prevMeta && prevMeta.nextId !== node.nextId);
              const canClaimLayoutId = !usedLayoutIds.has(node.id);
              if (canClaimLayoutId) usedLayoutIds.add(node.id);

              return (
                <React.Fragment key={`${ll.name}-${node.id}`}>
                  <motion.div
                    layout
                    layoutId={canClaimLayoutId ? `ll-node-${node.id}` : undefined}
                    initial={isNew ? { scale: 0.72, opacity: 0, y: -14 } : false}
                    animate={{
                      scale: isActive ? 1.03 : 1,
                      opacity: 1,
                      y: isActive ? -4 : 0,
                    }}
                    transition={{
                      layout: { type: 'spring', stiffness: 250, damping: 24 },
                      scale: { type: 'spring', stiffness: 320, damping: 22 },
                      opacity: { duration: 0.2 },
                    }}
                    className="flex flex-col items-center"
                  >
                    {/* Pointer Badges + Movement Tag */}
                    <div className="min-h-[34px] flex flex-col items-center justify-end mb-1.5 gap-0.5">
                      {(isNew || isMoved) && (
                        <span
                          className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded uppercase tracking-wider shadow-xs ${
                            isNew
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-500 text-slate-950'
                          }`}
                        >
                          {isNew ? '★ NEW NODE' : '⇄ MOVED'}
                        </span>
                      )}
                      {ptrs.length > 0 && (
                        <>
                          <div className="flex flex-wrap justify-center gap-1 max-w-[145px]">
                            {ptrs.map((p) => (
                              <span
                                key={p}
                                className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-md ${pointerPillStyle(
                                  p,
                                  isLight
                                )}`}
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                          <span
                            className={`text-xs font-black leading-none ${
                              isActive
                                ? isLight
                                  ? 'text-amber-700'
                                  : 'text-amber-300'
                                : isLight
                                ? 'text-blue-700'
                                : 'text-sky-300'
                            }`}
                          >
                            ↓
                          </span>
                        </>
                      )}
                    </div>

                    {/* Two-Compartment Node Box: [ data | next ] */}
                    <div
                      className={`flex items-stretch rounded-xl border-2 overflow-hidden transition-colors ${
                        isActive || isNew || isMoved
                          ? isLight
                            ? 'border-amber-600 bg-amber-50 shadow-md viz-active-amber'
                            : 'border-amber-400 bg-amber-950/50 shadow-md viz-active-amber'
                          : ptrs.length > 0
                          ? isLight
                            ? 'border-blue-600 bg-white shadow-sm'
                            : 'border-sky-400 bg-[#132240] viz-active-cyan'
                          : isLight
                          ? 'border-slate-500 bg-white shadow-sm'
                          : 'border-[#46629B] bg-[#131F3A]'
                      }`}
                    >
                      {/* Value Compartment */}
                      <div
                        className={`px-3.5 py-2 flex flex-col items-center justify-center min-w-[54px] ${
                          isActive || isNew || isMoved
                            ? isLight
                              ? 'bg-amber-100/70'
                              : 'bg-amber-500/15'
                            : isLight
                            ? 'bg-blue-50/70'
                            : 'bg-[#17284B]'
                        }`}
                      >
                        <span
                          className={`font-mono text-base font-black leading-tight ${
                            isActive || isNew || isMoved
                              ? isLight
                                ? 'text-amber-950'
                                : 'text-amber-100'
                              : isLight
                              ? 'text-slate-950'
                              : 'text-white'
                          }`}
                        >
                          {node.val}
                        </span>
                        <span
                          className={`mt-0.5 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                            isLight
                              ? 'bg-slate-200 text-slate-800'
                              : 'bg-[#0B1428] text-sky-300 border border-[#2C426D]'
                          }`}
                        >
                          #{node.id}
                        </span>
                      </div>

                      {/* Next Pointer Compartment */}
                      <div
                        className={`px-2.5 py-2 border-l-2 flex flex-col items-center justify-center min-w-[48px] ${
                          nextRelinked
                            ? isLight
                              ? 'border-violet-500 bg-violet-100'
                              : 'border-violet-400 bg-violet-500/25'
                            : isActive || isNew || isMoved
                            ? isLight
                              ? 'border-amber-400 bg-amber-200/60'
                              : 'border-amber-400/60 bg-amber-500/25'
                            : ptrs.length > 0
                            ? isLight
                              ? 'border-blue-300 bg-blue-100/80'
                              : 'border-sky-400/60 bg-sky-500/15'
                            : isLight
                            ? 'border-slate-300 bg-slate-100'
                            : 'border-[#3B5487] bg-[#0D162B]'
                        }`}
                      >
                        <span
                          className={`text-[9px] font-mono font-extrabold uppercase tracking-tight ${
                            nextRelinked
                              ? isLight
                                ? 'text-violet-800'
                                : 'text-violet-200'
                              : isLight
                              ? 'text-slate-700'
                              : 'text-slate-300'
                          }`}
                        >
                          next
                        </span>
                        <span
                          className={`mt-0.5 text-[10px] font-mono font-black px-1.5 py-0.5 rounded ${
                            node.nextId
                              ? isLight
                                ? 'bg-blue-600 text-white'
                                : 'bg-sky-500/35 text-sky-100 border border-sky-400/60'
                              : isLight
                              ? 'bg-rose-200 text-rose-900'
                              : 'bg-rose-950/80 text-rose-200 border border-rose-500/60'
                          }`}
                          title={node.nextId ? `next -> Node#${node.nextId}` : 'next = null'}
                        >
                          {node.nextId ? `→#${node.nextId}` : 'null'}
                        </span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Animated Link Connector */}
                  {!isLast && (
                    <motion.div
                      layout
                      className="pb-4 flex flex-col items-center px-0.5"
                    >
                      {nextRelinked && (
                        <span
                          className={`text-[8px] font-mono font-extrabold px-1 rounded mb-0.5 ${
                            isLight ? 'bg-violet-600 text-white' : 'bg-violet-500 text-white'
                          }`}
                        >
                          re-linked
                        </span>
                      )}
                      <div className="flex items-center">
                        <div
                          className={`h-0.5 w-4 rounded-full ${
                            nextRelinked
                              ? isLight
                                ? 'bg-violet-600'
                                : 'bg-violet-400'
                              : isLight
                              ? 'bg-blue-600'
                              : 'bg-sky-400'
                          }`}
                        />
                        {ll.isDoubly ? (
                          <ArrowLeftRight
                            className={`w-4 h-4 -ml-1 ${
                              nextRelinked
                                ? isLight
                                  ? 'text-violet-700'
                                  : 'text-violet-300'
                                : isLight
                                ? 'text-blue-700'
                                : 'text-sky-400'
                            }`}
                          />
                        ) : (
                          <ArrowRight
                            className={`w-4 h-4 -ml-1.5 ${
                              nextRelinked
                                ? isLight
                                  ? 'text-violet-700'
                                  : 'text-violet-300'
                                : isLight
                                ? 'text-blue-700'
                                : 'text-sky-400'
                            }`}
                          />
                        )}
                      </div>
                    </motion.div>
                  )}
                </React.Fragment>
              );
            })}

            {/* Tail Null or Cycle Target */}
            <div className="pb-3.5 flex items-center gap-1 pl-0.5">
              <ArrowRight
                className={`w-4 h-4 ${
                  ll.cycleToId
                    ? isLight
                      ? 'text-rose-700'
                      : 'text-rose-400'
                    : isLight
                    ? 'text-rose-600'
                    : 'text-rose-400'
                }`}
              />
              {ll.cycleToId ? (
                <span
                  className={`px-2.5 py-1.5 rounded-xl border-2 font-mono text-xs font-extrabold ${
                    isLight
                      ? 'bg-rose-100 border-rose-500 text-rose-900'
                      : 'bg-rose-500/25 border-rose-400 text-rose-100'
                  }`}
                >
                  ↺ Node#{ll.cycleToId}
                </span>
              ) : (
                <span
                  className={`px-2.5 py-1.5 rounded-xl border-2 border-dashed font-mono text-xs font-extrabold ${
                    isLight
                      ? 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-rose-950/70 border-rose-500/70 text-rose-200'
                  }`}
                >
                  null
                </span>
              )}
            </div>
          </div>
        )}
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
    <div className={`rounded-2xl p-4 space-y-3 ${cardSurface(isLight)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-violet-100 text-violet-700' : 'bg-violet-500/20 text-violet-300 border border-violet-400/30'
            }`}
          >
            <Type className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Strings &amp; Character Memory
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          {poolCount > 0 && (
            <span
              className={`px-2.5 py-0.5 rounded-full border font-bold ${
                isLight
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-sky-500/20 border-sky-400/40 text-sky-200'
              }`}
            >
              String Pool: {poolCount}
            </span>
          )}
          {heapCount > 0 && (
            <span
              className={`px-2.5 py-0.5 rounded-full border font-bold ${
                isLight
                  ? 'bg-pink-50 border-pink-200 text-pink-700'
                  : 'bg-pink-500/20 border-pink-400/40 text-pink-200'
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
              className={`rounded-xl border p-3 space-y-2.5 ${
                isHeap
                  ? isLight
                    ? 'bg-gradient-to-br from-rose-50/80 to-pink-50/50 border-rose-200'
                    : 'bg-gradient-to-br from-rose-950/35 to-pink-950/20 border-rose-500/40'
                  : isLight
                  ? 'bg-gradient-to-br from-blue-50/80 to-indigo-50/40 border-blue-200'
                  : 'bg-gradient-to-br from-sky-950/35 to-blue-950/20 border-sky-500/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {slot.vars.map((v) => (
                    <span
                      key={v.name}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-xs font-extrabold border ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900 shadow-2xs'
                          : 'bg-[#111B30] border-[#2B3D63] text-white'
                      }`}
                    >
                      {v.name}
                      <span className={isLight ? 'text-blue-500' : 'text-sky-400'}>→</span>
                    </span>
                  ))}
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      isHeap
                        ? isLight
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-500/30 text-rose-200 border border-rose-400/60'
                        : isLight
                        ? 'bg-blue-600 text-white'
                        : 'bg-sky-500/30 text-sky-200 border border-sky-400/60'
                    }`}
                  >
                    {slot.addressLabel} • {isHeap ? 'Heap Object' : 'String Pool'}
                  </span>
                  {slot.vars.length > 1 && !isHeap && (
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        isLight
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                      }`}
                    >
                      shared ref (== true)
                    </span>
                  )}
                  {slot.vars.some((v) => v.reassignedFrom !== undefined) && (
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        isLight
                          ? 'bg-amber-100 border-amber-300 text-amber-900'
                          : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      }`}
                    >
                      Immutable copy: &quot;
                      {slot.vars.find((v) => v.reassignedFrom !== undefined)?.reassignedFrom}&quot; →
                      &quot;{slot.value}&quot;
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-mono font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  len = {slot.value.length}
                </span>
              </div>

              {slot.value.length === 0 ? (
                <div className={`text-[11px] font-mono italic ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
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
                                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${pointerPillStyle(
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
                          className={`w-7.5 h-7.5 rounded-lg border-2 flex items-center justify-center font-mono text-xs font-extrabold transition-all ${
                            hasPtr
                              ? isLight
                                ? 'bg-amber-100 border-amber-500 text-amber-950 viz-active-amber'
                                : 'bg-amber-500/25 border-amber-400 text-amber-200 viz-active-amber'
                              : isHeap
                              ? isLight
                                ? 'bg-white border-rose-300 text-rose-950'
                                : 'bg-[#191326] border-rose-400/45 text-rose-100'
                              : isLight
                              ? 'bg-white border-blue-300 text-blue-950'
                              : 'bg-[#111B33] border-sky-400/45 text-sky-100'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch}
                        </div>
                        <span className="text-[9px] font-mono mt-0.5 text-slate-500">
                          {cIdx}
                        </span>
                      </div>
                    );
                  })}
                  {slot.value.length > 32 && (
                    <span className="self-center text-[10px] font-mono text-slate-500 ml-1">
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
    <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
            }`}
          >
            <GitFork className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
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
                  d={`M ${n.parentX} ${n.parentY + 20} C ${n.parentX} ${midY}, ${n.x} ${midY}, ${n.x} ${n.y - 20}`}
                  fill="none"
                  stroke={n.active ? (isLight ? '#D97706' : '#FBBF24') : isLight ? '#93C5FD' : '#2563EB'}
                  strokeWidth={n.active ? 2.6 : 1.9}
                />
                {n.side && (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    fill={isLight ? '#64748B' : '#94A3B8'}
                    fontSize={9}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={700}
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
                  r={26}
                  fill="none"
                  stroke={isLight ? 'rgba(245,158,11,0.4)' : 'rgba(251,191,36,0.45)'}
                  strokeWidth={4}
                />
              )}
              <circle
                r={20}
                fill={
                  n.active
                    ? isLight
                      ? '#FEF3C7'
                      : '#78350F'
                    : isLight
                    ? '#EFF6FF'
                    : '#0F254A'
                }
                stroke={n.active ? '#F59E0B' : isLight ? '#2563EB' : '#38BDF8'}
                strokeWidth={n.active ? 3 : 2}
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
                    ? '#1E3A8A'
                    : '#E0F2FE'
                }
                fontSize={12.5}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={800}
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
    <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-purple-100 text-purple-700' : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
            }`}
          >
            <Network className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Graph: {graph.name}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
              isLight
                ? 'bg-purple-50 border-purple-200 text-purple-700'
                : 'bg-purple-500/15 border-purple-400/35 text-purple-300'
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
              <path d="M 0 1 L 10 5 L 0 9 z" fill={isLight ? '#3B82F6' : '#38BDF8'} />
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
                stroke={isLight ? '#93C5FD' : '#334E7B'}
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
            const fill = isVisitedNoColor ? (isLight ? '#DBEAFE' : '#0C2D57') : style.fill;
            const stroke = node.active
              ? '#F59E0B'
              : isVisitedNoColor
              ? isLight
                ? '#2563EB'
                : '#38BDF8'
              : style.stroke;

            return (
              <g key={`gv-${node.id}`} transform={`translate(${pos.x}, ${pos.y})`}>
                {node.active && (
                  <circle
                    r={25}
                    fill="none"
                    stroke="rgba(251,191,36,0.45)"
                    strokeWidth={3.5}
                  />
                )}
                <circle r={19} fill={fill} stroke={stroke} strokeWidth={node.active ? 3.2 : 2} />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isVisitedNoColor && !isLight ? '#E0F2FE' : style.text}
                  fontSize={12.5}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={800}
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
    <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-amber-100 text-amber-700' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
            }`}
          >
            <Layers className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Tower of Hanoi Pegs ({state.totalDisks} Disks)
          </span>
        </div>
        {state.lastMove && (
          <span
            className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
              isLight
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                : 'text-emerald-200 bg-emerald-500/20 border-emerald-400/45'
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
                  isLight ? 'border-slate-400' : 'border-slate-500'
                }`}
              >
                <div
                  className={`absolute bottom-0 w-1.5 h-28 rounded-t ${
                    isLight ? 'bg-slate-300' : 'bg-slate-600'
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
                      className={`relative z-10 h-5 mb-0.5 rounded-md border font-mono text-[10px] font-extrabold flex items-center justify-center shadow-sm ${color}`}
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

/* ==================== 2D GRID / MATRIX / CHESSBOARD / SUDOKU ==================== */
const GridRenderer: React.FC<{ grid: GridSnapshot; isLight: boolean }> = ({ grid, isLight }) => {
  const numCols = grid.rows[0]?.length ?? 0;

  return (
    <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-amber-100 text-amber-700' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </div>
          <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {grid.name}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
              isLight
                ? 'bg-slate-100 border-slate-200 text-slate-600'
                : 'bg-[#162038] border-[#293A5C] text-slate-300'
            }`}
          >
            {grid.rows.length}×{numCols}
            {grid.isChessboard ? ' Chessboard' : grid.isSudoku ? ' Sudoku' : ' Matrix'}
          </span>
        </div>
        {grid.currentCell && (
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md ${
              isLight
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
            }`}
          >
            Cell ({grid.currentCell[0]}, {grid.currentCell[1]})
          </span>
        )}
      </div>

      <div className="overflow-x-auto flex justify-center">
        <div className="inline-flex flex-col gap-1">
          <div
            className="grid gap-1 pl-6"
            style={{ gridTemplateColumns: `repeat(${numCols}, minmax(32px, 40px))` }}
          >
            {Array.from({ length: numCols }).map((_, c) => (
              <div
                key={`ch-${c}`}
                className="text-center font-mono text-[9px] font-bold text-slate-400"
              >
                {c}
              </div>
            ))}
          </div>

          <div className="flex items-stretch gap-1">
            <div className="flex flex-col justify-around pr-1">
              {grid.rows.map((_, r) => (
                <div
                  key={`rh-${r}`}
                  className="font-mono text-[9px] font-bold text-right w-4 text-slate-400"
                >
                  {r}
                </div>
              ))}
            </div>

            <div
              className={`inline-grid gap-1 p-2 rounded-xl border ${
                isLight ? 'bg-slate-200/80 border-slate-300' : 'bg-[#070B14] border-[#253556]'
              }`}
              style={{ gridTemplateColumns: `repeat(${numCols}, minmax(32px, 40px))` }}
            >
              {grid.rows.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  const st = grid.cellStates[key];
                  const isDarkSquare = (r + c) % 2 === 1;

                  let bg = isLight
                    ? 'bg-white text-slate-900'
                    : 'bg-[#131E36] text-slate-100';
                  if (grid.isChessboard) {
                    bg = isLight
                      ? isDarkSquare
                        ? 'bg-slate-300 text-slate-900'
                        : 'bg-amber-50 text-slate-900'
                      : isDarkSquare
                      ? 'bg-[#111B30] text-slate-200'
                      : 'bg-[#213154] text-slate-100';
                  }
                  if (st === 'queen') {
                    bg = isLight
                      ? 'bg-gradient-to-br from-amber-200 to-yellow-200 text-amber-950 ring-2 ring-amber-500'
                      : 'bg-gradient-to-br from-amber-500/35 to-yellow-500/20 text-amber-200 ring-2 ring-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.35)]';
                  } else if (st === 'active') {
                    bg = isLight
                      ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-500 viz-active-amber'
                      : 'bg-amber-500/35 text-amber-100 ring-2 ring-amber-400 viz-active-amber';
                  } else if (st === 'backtrack') {
                    bg = isLight
                      ? 'bg-rose-200 text-rose-950 ring-2 ring-rose-500'
                      : 'bg-rose-500/35 text-rose-100 ring-2 ring-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.35)]';
                  } else if (st === 'visited') {
                    bg = isLight
                      ? 'bg-sky-100 text-sky-900 border border-sky-300'
                      : 'bg-sky-500/25 text-sky-200 border border-sky-400/50';
                  } else if (st === 'blocked') {
                    bg = isLight ? 'bg-slate-700 text-slate-300' : 'bg-[#04070D] text-slate-600';
                  }

                  const sudokuRightBorder =
                    grid.isSudoku && (c === 2 || c === 5)
                      ? isLight
                        ? 'border-r-2 border-r-slate-800'
                        : 'border-r-2 border-r-sky-400/80'
                      : '';
                  const sudokuBottomBorder =
                    grid.isSudoku && (r === 2 || r === 5)
                      ? isLight
                        ? 'border-b-2 border-b-slate-800'
                        : 'border-b-2 border-b-sky-400/80'
                      : '';

                  return (
                    <motion.div
                      key={key}
                      animate={st === 'active' || st === 'backtrack' ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={`h-8.5 flex items-center justify-center font-mono text-xs font-extrabold rounded-[5px] ${bg} ${sudokuRightBorder} ${sudokuBottomBorder}`}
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

interface VarBoxEntry {
  key: string;
  name: string;
  value: string;
  scope: 'param' | 'local' | 'this' | 'caller';
}

function classifyVarValueBadge(val: string, isLight: boolean): { kindLabel: string; badgeCls: string } {
  if (val === 'null') {
    return {
      kindLabel: 'null',
      badgeCls: isLight
        ? 'bg-rose-100 border-rose-400 text-rose-900'
        : 'bg-rose-950/80 border-rose-500/80 text-rose-200',
    };
  }
  if (/^"/.test(val) || /^'/.test(val)) {
    return {
      kindLabel: 'text',
      badgeCls: isLight
        ? 'bg-teal-100 border-teal-400 text-teal-950'
        : 'bg-teal-950/75 border-teal-400/70 text-teal-200',
    };
  }
  if (/#\d+$/.test(val) || /^[A-Z]\w*\(/.test(val) || val.startsWith('[')) {
    return {
      kindLabel: 'ref',
      badgeCls: isLight
        ? 'bg-indigo-100 border-indigo-400 text-indigo-950'
        : 'bg-indigo-950/75 border-indigo-400/70 text-indigo-200',
    };
  }
  return {
    kindLabel: 'val',
    badgeCls: isLight
      ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
      : 'bg-emerald-950/75 border-emerald-400/70 text-emerald-200',
  };
}

/* ==================== MAIN DATA STRUCTURE VIEW ==================== */
export const DataStructureView: React.FC<DataStructureViewProps> = ({
  dataStructures,
  inlineVars,
  consoleOutput = '',
  callStack = [],
  stepExplanation,
  currentLine,
  highlightType,
  stepIndex = 0,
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

  const activeFrame = callStack.length > 0 ? callStack[callStack.length - 1] : undefined;
  const activeThisObj = useMemo(() => heapObjects.find((o) => o.isActiveThis), [heapObjects]);

  // Build ONE unified variable table (params, locals, active `this` fields, and caller context)
  const variableRows = useMemo<VarBoxEntry[]>(() => {
    const rows: VarBoxEntry[] = [];
    const seenKeys = new Set<string>();

    const pushRow = (name: string, value: string, scope: VarBoxEntry['scope']) => {
      const k = `${scope}:${name}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      rows.push({ key: k, name, value, scope });
    };

    if (activeFrame) {
      for (const [k, v] of Object.entries(activeFrame.args)) {
        if (k === 'args' && activeFrame.methodName === 'main' && v === '[]') continue;
        pushRow(k, v, 'param');
      }
      for (const [k, v] of Object.entries(activeFrame.locals)) {
        pushRow(k, v, 'local');
      }
    } else {
      for (const [k, v] of Object.entries(inlineVars)) {
        if (k === 'args' && v === '[]') continue;
        pushRow(k, v, 'local');
      }
    }

    if (activeThisObj) {
      for (const f of activeThisObj.fields) {
        pushRow(`this.${f.name}`, f.value, 'this');
      }
    }

    if (callStack.length > 1) {
      const rootFrame = callStack[0];
      for (const [k, v] of Object.entries(rootFrame.locals)) {
        pushRow(`${rootFrame.methodName}.${k}`, v, 'caller');
      }
    }

    return rows;
  }, [activeFrame, activeThisObj, callStack, inlineVars]);

  const currentVarsMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of variableRows) m.set(r.key, r.value);
    return m;
  }, [variableRows]);

  const currentLlMap = useMemo(() => {
    const m = new Map<string, NodePrevMeta>();
    for (const ll of linkedLists) {
      ll.nodes.forEach((n, idx) => {
        if (!m.has(n.id)) {
          m.set(n.id, { chainName: ll.name, index: idx, nextId: n.nextId });
        }
      });
    }
    return m;
  }, [linkedLists]);

  const prevStepRef = useRef<{
    idx: number;
    vars: Map<string, string>;
    ll: Map<string, NodePrevMeta>;
  }>({ idx: -1, vars: new Map(), ll: new Map() });

  const isSequentialStep =
    stepIndex > 0 && prevStepRef.current.idx === stepIndex - 1;
  const prevVarsMap = isSequentialStep ? prevStepRef.current.vars : new Map<string, string>();
  const prevLlMap = isSequentialStep ? prevStepRef.current.ll : new Map<string, NodePrevMeta>();

  useEffect(() => {
    prevStepRef.current = { idx: stepIndex, vars: currentVarsMap, ll: currentLlMap };
  }, [stepIndex, currentVarsMap, currentLlMap]);

  const usedLayoutIds = new Set<string>();

  return (
    <div
      className={`h-full overflow-y-auto p-3.5 space-y-3.5 ${
        isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
      }`}
    >
      {/* Live Step Action Banner */}
      {stepExplanation && (
        <motion.div
          key={`banner-${stepIndex}`}
          initial={{ opacity: 0.75, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className={`rounded-2xl px-4 py-2.5 border-2 flex items-start gap-2.5 ${
            highlightType === 'recursive-call'
              ? isLight
                ? 'bg-blue-50 border-blue-400 text-blue-950'
                : 'bg-sky-950/75 border-sky-400/70 text-sky-100'
              : highlightType === 'return'
              ? isLight
                ? 'bg-violet-50 border-violet-400 text-violet-950'
                : 'bg-violet-950/75 border-violet-400/70 text-violet-100'
              : isLight
              ? 'bg-amber-50 border-amber-400 text-slate-950'
              : 'bg-amber-950/60 border-amber-400/70 text-amber-100'
          }`}
        >
          <span
            className={`shrink-0 mt-0.5 text-[10px] font-mono font-black px-2 py-0.5 rounded-md ${
              isLight ? 'bg-slate-900 text-white' : 'bg-white/15 text-white border border-white/25'
            }`}
          >
            {currentLine ? `L${currentLine}` : `STEP ${stepIndex + 1}`}
          </span>
          <p className="text-xs font-semibold leading-snug">{stepExplanation}</p>
        </motion.div>
      )}

      {/* Single Unified Variables & Stored Values Box */}
      {variableRows.length > 0 && (
        <div className={`rounded-2xl p-3.5 ${cardSurface(isLight)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
                  isLight
                    ? 'bg-blue-100 border-blue-300 text-blue-800'
                    : 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                }`}
              >
                <Variable className="w-4 h-4" />
              </div>
              <div>
                <span className={`text-xs font-extrabold uppercase tracking-wide ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  Variables &amp; Stored Values
                </span>
                {activeFrame && (
                  <span
                    className={`ml-2 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                      isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-800'
                        : 'bg-[#172542] border-[#314A7A] text-sky-200'
                    }`}
                  >
                    in {activeFrame.methodName}
                  </span>
                )}
              </div>
            </div>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                  : 'bg-[#15223D] border-[#2C416B] text-slate-300'
              }`}
            >
              {variableRows.length} active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {variableRows.map((row) => {
              const prevVal = prevVarsMap.get(row.key);
              const isUpdated = isSequentialStep && (prevVal === undefined || prevVal !== row.value);
              const { badgeCls } = classifyVarValueBadge(row.value, isLight);

              const scopeStyle =
                row.scope === 'param'
                  ? isLight
                    ? 'bg-blue-100 text-blue-900 border-blue-300'
                    : 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                  : row.scope === 'this'
                  ? isLight
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                  : row.scope === 'caller'
                  ? isLight
                    ? 'bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-700/60 text-slate-200 border-slate-500/50'
                  : isLight
                  ? 'bg-violet-100 text-violet-900 border-violet-300'
                  : 'bg-violet-500/25 text-violet-200 border-violet-400/50';

              return (
                <motion.div
                  key={row.key}
                  layout
                  animate={isUpdated ? { scale: [1, 1.025, 1] } : { scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 font-mono text-xs ${
                    isUpdated
                      ? isLight
                        ? 'bg-amber-50 border-amber-500 shadow-xs'
                        : 'bg-amber-500/15 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                      : isLight
                      ? 'bg-slate-100/90 border-slate-300'
                      : 'bg-[#14203B] border-[#2D436E]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-extrabold truncate ${isLight ? 'text-slate-950' : 'text-white'}`}>
                      {row.name}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${scopeStyle}`}>
                      {row.scope === 'this' ? 'field' : row.scope}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isUpdated && (
                      <Sparkles className={`w-3 h-3 ${isLight ? 'text-amber-600' : 'text-amber-300'}`} />
                    )}
                    <span className={`font-black ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>→</span>
                    <span
                      className={`px-2 py-0.5 rounded-lg border font-extrabold max-w-[165px] truncate ${badgeCls}`}
                      title={row.value}
                    >
                      {row.value}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Animated Linked Lists Stage */}
      {linkedLists.length > 0 && (
        <LayoutGroup id="linked-lists">
          <div className="space-y-3.5">
            {linkedLists.map((ll, idx) => (
              <LinkedListRenderer
                key={`ll-${ll.name}-${ll.role ?? idx}`}
                ll={ll}
                isLight={isLight}
                prevNodesMap={prevLlMap}
                usedLayoutIds={usedLayoutIds}
              />
            ))}
          </div>
        </LayoutGroup>
      )}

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
        <div key={`arr-${arr.name}-${idx}`} className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isLight ? 'bg-blue-100 text-blue-700' : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                }`}
              >
                <Table className="w-4 h-4" />
              </div>
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {arr.name}[]
              </span>
              <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                len = {arr.values.length}
              </span>
            </div>
            {Object.keys(arr.pointers).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {Object.entries(arr.pointers).map(([pName, pIdx]) => (
                  <span
                    key={pName}
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${pointerPillStyle(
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
                ? 'bg-slate-50 border-slate-300 text-slate-900'
                : 'bg-[#131E36] border-[#2B3D63] text-slate-100';
              if (h === 'active') {
                cellClass = isLight
                  ? 'bg-amber-100 border-amber-500 text-amber-950 viz-active-amber'
                  : 'bg-amber-500/25 border-amber-400 text-amber-200 viz-active-amber';
              } else if (h === 'backtrack') {
                cellClass = isLight
                  ? 'bg-rose-100 border-rose-500 text-rose-950'
                  : 'bg-rose-500/25 border-rose-400 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.3)]';
              } else if (h === 'pivot') {
                cellClass = isLight
                  ? 'bg-violet-100 border-violet-500 text-violet-950'
                  : 'bg-violet-500/25 border-violet-400 text-violet-200 shadow-[0_0_12px_rgba(167,139,250,0.3)]';
              } else if (h === 'sorted') {
                cellClass = isLight
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                  : 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.28)]';
              } else if (ptrsHere.length > 0) {
                cellClass = isLight
                  ? 'bg-blue-50 border-blue-400 text-blue-950'
                  : 'bg-sky-500/20 border-sky-400 text-sky-100';
              }

              return (
                <div key={cIdx} className="flex flex-col items-center">
                  <div className="min-h-[24px] flex flex-col items-center justify-end mb-1">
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
                    className={`min-w-[42px] h-10 px-2.5 rounded-xl border-2 flex items-center justify-center font-mono text-xs font-extrabold ${cellClass}`}
                  >
                    {String(val)}
                  </motion.div>
                  <span className="text-[9px] font-mono mt-1 text-slate-500">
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
        <div className={`rounded-2xl p-4 space-y-2.5 ${cardSurface(isLight)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                }`}
              >
                <Wrench className="w-4 h-4" />
              </div>
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                StringBuilder Mutable Buffer
              </span>
            </div>
            <span
              className={`text-[10px] font-mono font-bold ${
                isLight ? 'text-emerald-700' : 'text-emerald-300'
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
                className={`rounded-xl border p-3 space-y-2.5 ${
                  isLight
                    ? 'bg-gradient-to-br from-emerald-50/70 to-teal-50/40 border-emerald-200'
                    : 'bg-gradient-to-br from-emerald-950/35 to-teal-950/20 border-emerald-500/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {sb.varName}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold ${
                        isLight
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/60'
                      }`}
                    >
                      {sb.addressLabel}
                    </span>
                    {sb.lastOp && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                          isLight
                            ? 'bg-white border-emerald-300 text-emerald-800'
                            : 'bg-[#0F1B2B] border-emerald-500/45 text-emerald-200'
                        }`}
                      >
                        last: {sb.lastOp}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-mono font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    len = {sb.length} / cap = {sb.capacity} ({pct}%)
                  </span>
                </div>

                <div className={`h-2 w-full rounded-full overflow-hidden ${isLight ? 'bg-emerald-100' : 'bg-[#101C2C]'}`}>
                  <div
                    className={`h-full transition-all duration-300 ${
                      isLight
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                        : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {Array.from({ length: Math.min(previewSlots, 32) }).map((_, i) => {
                    const ch = i < sb.length ? sb.text[i] : null;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <div
                          className={`w-7.5 h-7.5 rounded-lg border-2 flex items-center justify-center font-mono text-xs font-extrabold ${
                            ch !== null
                              ? isLight
                                ? 'bg-white border-emerald-400 text-emerald-950'
                                : 'bg-emerald-500/20 border-emerald-400/75 text-emerald-100'
                              : isLight
                              ? 'bg-white/60 border-dashed border-slate-300 text-slate-400'
                              : 'bg-[#0B1324] border-dashed border-[#2A3A5A] text-slate-600'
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

      {/* Strings */}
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

      {/* Collections */}
      {lists.map((list, idx) => {
        const isStack = list.name.includes('(Stack)');
        const isQueue = list.name.includes('ArrayDeque') || list.name.includes('Queue');
        const isHeap = list.name.includes('PriorityQueue');
        const isLinked = list.name.includes('(LinkedList)');

        return (
          <div key={`list-${list.name}-${idx}`} className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isLight ? 'bg-blue-100 text-blue-700' : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                  }`}
                >
                  <List className="w-4 h-4" />
                </div>
                <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {list.name}
                </span>
                <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  size = {list.items.length}
                </span>
              </div>
              {isStack && (
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    isLight ? 'bg-amber-100 text-amber-900' : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  }`}
                >
                  LIFO • TOP → right
                </span>
              )}
              {isQueue && !isHeap && (
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    isLight ? 'bg-sky-100 text-sky-900' : 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                  }`}
                >
                  FIFO • FRONT → REAR
                </span>
              )}
              {isHeap && (
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    isLight ? 'bg-violet-100 text-violet-900' : 'bg-violet-500/20 text-violet-200 border border-violet-400/40'
                  }`}
                >
                  HEAP • TOP = {list.items[0] ?? '∅'}
                </span>
              )}
            </div>

            {list.items.length === 0 ? (
              <span className="text-xs font-mono text-slate-500">[ empty ]</span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {isQueue && !isHeap && (
                  <span className={`text-[10px] font-mono font-extrabold mr-1 ${isLight ? 'text-blue-700' : 'text-sky-300'}`}>
                    FRONT
                  </span>
                )}
                {list.items.map((item, i) => {
                  const isTopItem =
                    (isStack && i === list.items.length - 1) || ((isQueue || isHeap) && i === 0);
                  return (
                    <React.Fragment key={i}>
                      <div
                        className={`px-3 py-1.5 rounded-lg border-2 font-mono text-xs font-extrabold transition ${
                          isTopItem
                            ? isLight
                              ? 'bg-amber-100 border-amber-500 text-amber-950'
                              : 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.28)]'
                            : isLight
                            ? 'bg-blue-50 border-blue-200 text-blue-900'
                            : 'bg-[#131E36] border-[#2B3D63] text-sky-100'
                        }`}
                      >
                        {item}
                      </div>
                      {isLinked && i < list.items.length - 1 && (
                        <ArrowLeftRight className={`w-3.5 h-3.5 ${isLight ? 'text-blue-500' : 'text-sky-400'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
                {isQueue && !isHeap && (
                  <span className={`text-[10px] font-mono font-bold ml-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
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
        <div key={`memo-${memo.name}-${idx}`} className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
          <div className="flex items-center gap-2 mb-2.5">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                isLight ? 'bg-violet-100 text-violet-700' : 'bg-violet-500/20 text-violet-300 border border-violet-400/30'
              }`}
            >
              <Cpu className="w-4 h-4" />
            </div>
            <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {memo.name}
            </span>
          </div>
          {memo.entries.length === 0 ? (
            <span className="text-xs font-mono text-slate-500">{'{ empty }'}</span>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {memo.entries.map((e, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                    isLight
                      ? 'bg-violet-50 border-violet-200'
                      : 'bg-violet-500/15 border-violet-400/40'
                  }`}
                >
                  <span className={isLight ? 'text-violet-800 font-bold' : 'text-violet-300 font-bold'}>
                    {e.key}
                  </span>
                  <span className="text-slate-400 mx-1">→</span>
                  <span className={`font-extrabold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>{e.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Class Hierarchy & Types */}
      {classHierarchy.length > 0 && (
        <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isLight ? 'bg-violet-100 text-violet-700' : 'bg-violet-500/20 text-violet-300 border border-violet-400/30'
                }`}
              >
                <Boxes className="w-4 h-4" />
              </div>
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Class Hierarchy &amp; Types
              </span>
            </div>
            <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {classHierarchy.length} types
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {classHierarchy.map((cls) => (
              <motion.div
                key={cls.name}
                animate={cls.activeExecution ? { scale: [1, 1.02, 1] } : { scale: 1 }}
                className={`rounded-xl border-2 p-2.5 transition ${
                  cls.activeExecution
                    ? isLight
                      ? 'bg-violet-100/80 border-violet-600 ring-1 ring-violet-400'
                      : 'bg-violet-500/25 border-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.32)]'
                    : isLight
                    ? 'bg-slate-100 border-slate-300'
                    : 'bg-[#15223E] border-[#314873]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded uppercase ${
                        cls.isInterface
                          ? isLight
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-sky-500/25 text-sky-200'
                          : cls.isAbstract
                          ? isLight
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-amber-500/25 text-amber-200'
                          : isLight
                          ? 'bg-violet-100 text-violet-800'
                          : 'bg-violet-500/25 text-violet-200'
                      }`}
                    >
                      {cls.isInterface ? 'interface' : cls.isAbstract ? 'abstract' : 'class'}
                    </span>
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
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
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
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
                            : 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                        }`}
                      >
                        implements {cls.interfaces.join(', ')}
                      </span>
                    )}
                  </div>
                )}

                {cls.fields.length > 0 && (
                  <div className={`text-[10px] font-mono font-semibold truncate ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>
                    Fields: {cls.fields.join(', ')}
                  </div>
                )}
                {cls.methods.length > 0 && (
                  <div className={`text-[10px] font-mono font-bold truncate mt-0.5 ${isLight ? 'text-violet-800' : 'text-violet-300'}`}>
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
        <div className={`rounded-2xl p-4 ${cardSurface(isLight)}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isLight ? 'bg-amber-100 text-amber-700' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                }`}
              >
                <Box className="w-4 h-4" />
              </div>
              <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Heap Objects &amp; References
              </span>
            </div>
            <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {heapObjects.length} live instance{heapObjects.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {heapObjects.map((obj) => (
              <motion.div
                key={obj.id}
                layout
                className={`rounded-xl border-2 p-2.5 ${
                  obj.isActiveThis
                    ? isLight
                      ? 'bg-amber-100/70 border-amber-600 viz-active-amber'
                      : 'bg-amber-500/20 border-amber-400 viz-active-amber'
                    : isLight
                    ? 'bg-slate-100 border-slate-300'
                    : 'bg-[#15223E] border-[#314873]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-mono text-xs font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                      {obj.label}
                    </span>
                    {obj.inheritanceChain.length > 1 && (
                      <span className={`text-[10px] font-mono font-semibold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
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

                {obj.referencedBy.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {obj.referencedBy.map((ref) => (
                      <span
                        key={ref}
                        className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border ${
                          isLight
                            ? 'bg-blue-100 border-blue-400 text-blue-900'
                            : 'bg-sky-500/25 border-sky-400/60 text-sky-100'
                        }`}
                      >
                        ref: {ref} →
                      </span>
                    ))}
                  </div>
                )}

                {obj.fields.length === 0 ? (
                  <div className={`text-[10px] font-mono italic ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>(no instance fields)</div>
                ) : (
                  <div className="space-y-1">
                    {obj.fields.map((f) => (
                      <div
                        key={f.name}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-mono ${
                          isLight ? 'bg-white border-slate-300' : 'bg-[#0B1222] border-[#26385E]'
                        }`}
                      >
                        <span className={`font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{f.name}</span>
                        <span
                          className={`font-extrabold ${
                            f.value === 'null'
                              ? isLight
                                ? 'text-rose-800'
                                : 'text-rose-300'
                              : f.isRef
                              ? isLight
                                ? 'text-indigo-800'
                                : 'text-indigo-300'
                              : isLight
                              ? 'text-emerald-800'
                              : 'text-emerald-300'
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

      {/* Empty fallback */}
      {!hasAny && variableRows.length === 0 && (
        <div className={`rounded-2xl p-6 text-center ${cardSurface(isLight)}`}>
          <p className={`text-sm font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Ready to Visualize
          </p>
          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Step forward or press Play to watch variables, data structures, objects, and execution flow light up in real time.
          </p>
        </div>
      )}
    </div>
  );
};
