import React, { useMemo, useState } from 'react';
import { GitBranch, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { TreeNode } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface RecursionTreeViewProps {
  treeNodes: Record<string, TreeNode>;
  rootNodeId?: string;
  activeNodeId?: string;
  theme: ThemeMode;
}

interface PositionedNode {
  node: TreeNode;
  x: number;
  y: number;
}

const NODE_W = 144;
const NODE_H = 48;
const H_GAP = 24;
const V_GAP = 78;

function layoutTree(
  treeNodes: Record<string, TreeNode>,
  rootId?: string
): { positioned: Record<string, PositionedNode>; width: number; height: number } {
  if (!rootId || !treeNodes[rootId]) {
    return { positioned: {}, width: 400, height: 240 };
  }

  const widths: Record<string, number> = {};
  const computeWidth = (id: string): number => {
    const n = treeNodes[id];
    if (!n || n.childrenIds.length === 0) {
      widths[id] = NODE_W;
      return NODE_W;
    }
    let sum = 0;
    n.childrenIds.forEach((cid, i) => {
      sum += computeWidth(cid);
      if (i > 0) sum += H_GAP;
    });
    widths[id] = Math.max(NODE_W, sum);
    return widths[id];
  };

  computeWidth(rootId);

  const positioned: Record<string, PositionedNode> = {};
  let maxDepth = 0;

  const assignPos = (id: string, leftX: number, depth: number) => {
    const n = treeNodes[id];
    if (!n) return;
    maxDepth = Math.max(maxDepth, depth);
    const totalW = widths[id];
    const centerX = leftX + totalW / 2;
    const centerY = 48 + depth * (NODE_H + V_GAP);
    positioned[id] = { node: n, x: centerX, y: centerY };

    if (n.childrenIds.length > 0) {
      const childrenTotal =
        n.childrenIds.reduce((acc, cid) => acc + widths[cid], 0) +
        (n.childrenIds.length - 1) * H_GAP;
      let cursor = centerX - childrenTotal / 2;
      for (const cid of n.childrenIds) {
        assignPos(cid, cursor, depth + 1);
        cursor += widths[cid] + H_GAP;
      }
    }
  };

  assignPos(rootId, 30, 0);

  return {
    positioned,
    width: Math.max(460, widths[rootId] + 60),
    height: Math.max(300, (maxDepth + 1) * (NODE_H + V_GAP) + 40),
  };
}

export const RecursionTreeView: React.FC<RecursionTreeViewProps> = ({
  treeNodes,
  rootNodeId,
  activeNodeId,
  theme,
}) => {
  const isLight = theme === 'light';
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { positioned, width, height } = useMemo(
    () => layoutTree(treeNodes, rootNodeId),
    [treeNodes, rootNodeId]
  );

  const activePath = useMemo(() => {
    const set = new Set<string>();
    let cur = activeNodeId;
    while (cur && treeNodes[cur]) {
      set.add(cur);
      cur = treeNodes[cur].parentId;
    }
    return set;
  }, [treeNodes, activeNodeId]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((z) => Math.min(2.4, Math.max(0.35, Number((z * factor).toFixed(2)))));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const nodeCount = Object.keys(positioned).length;
  const selectedNode = selectedId
    ? treeNodes[selectedId]
    : activeNodeId
    ? treeNodes[activeNodeId]
    : undefined;

  if (nodeCount === 0) {
    return (
      <div
        className={`flex flex-col items-center justify-center h-full text-center p-6 ${
          isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-3 ${
            isLight ? 'bg-white border-[#DCE5F5]' : 'bg-[#0F172A] border-[#1E2B45]'
          }`}
        >
          <GitBranch className={`w-6 h-6 ${isLight ? 'text-blue-600' : 'text-sky-400'}`} />
        </div>
        <p className={`text-sm font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
          No call tree nodes yet
        </p>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Step forward or press Play to watch method calls branch and return in real time.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Zoom / Pan Toolbar */}
      <div
        className={`flex items-center justify-between px-3 py-1.5 border-b text-[11px] shrink-0 ${
          isLight
            ? 'bg-[#F7FAFF] border-[#DCE5F5] text-slate-600'
            : 'bg-[#0B1120] border-[#1E2B45] text-slate-300'
        }`}
      >
        <div className="flex items-center gap-3 font-semibold">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]" /> Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" /> Base Case
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Path
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Returned
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.15).toFixed(2))))}
            className={`p-1 rounded cursor-pointer ${
              isLight ? 'hover:bg-blue-100 text-slate-700' : 'hover:bg-[#192542] text-slate-300'
            }`}
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono w-10 text-center font-bold">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
            className={`p-1 rounded cursor-pointer ${
              isLight ? 'hover:bg-blue-100 text-slate-700' : 'hover:bg-[#192542] text-slate-300'
            }`}
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={resetView}
            className={`p-1 rounded ml-1 cursor-pointer ${
              isLight ? 'hover:bg-blue-100 text-slate-700' : 'hover:bg-[#192542] text-slate-300'
            }`}
            title="Reset View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Pannable & Zoomable SVG Canvas */}
      <div
        className={`flex-1 min-h-0 overflow-hidden cursor-grab active:cursor-grabbing ${
          isLight ? 'canvas-dots-light' : 'canvas-dots-dark'
        }`}
        onWheel={handleWheel}
        onMouseDown={(e) => {
          setDragging(true);
          setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onMouseMove={(e) => {
          if (!dragging) return;
          setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {Object.values(positioned).map(({ node, x, y }) => {
              if (!node.parentId || !positioned[node.parentId]) return null;
              const parent = positioned[node.parentId];
              const isOnActivePath = activePath.has(node.id) && activePath.has(parent.node.id);
              const x1 = parent.x;
              const y1 = parent.y + NODE_H / 2;
              const x2 = x;
              const y2 = y - NODE_H / 2;
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;

              return (
                <g key={`edge-${node.id}`}>
                  <path
                    d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                    fill="none"
                    className={isOnActivePath ? 'viz-edge-animated' : undefined}
                    stroke={
                      isOnActivePath
                        ? '#F59E0B'
                        : node.returnValue !== undefined
                        ? isLight
                          ? '#7C3AED'
                          : '#A78BFA'
                        : isLight
                        ? '#93C5FD'
                        : '#2A406C'
                    }
                    strokeWidth={isOnActivePath ? 2.6 : 1.9}
                    strokeDasharray={!isOnActivePath && node.status === 'paused' ? '4 3' : undefined}
                  />
                  {node.returnValue !== undefined && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-28}
                        y={-10}
                        width={56}
                        height={19}
                        rx={9}
                        fill={isLight ? '#EDE9FE' : '#3B0764'}
                        stroke={isLight ? '#7C3AED' : '#C084FC'}
                        strokeWidth={1.3}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isLight ? '#5B21B6' : '#F3E8FF'}
                        fontSize={10}
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight={700}
                      >
                        {node.returnValue.length > 8
                          ? node.returnValue.slice(0, 7) + '..'
                          : node.returnValue}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {Object.values(positioned).map(({ node, x, y }) => {
              const isCurrent = node.id === activeNodeId;
              const isOnPath = activePath.has(node.id);
              const isBase = node.status === 'base-case';
              const isCompleted = node.status === 'completed';

              let fill = isLight ? '#FFFFFF' : '#111C33';
              let stroke = isLight ? '#93C5FD' : '#334E7B';
              let textFill = isLight ? '#0F172A' : '#E2E8F0';

              if (isCurrent) {
                fill = isLight ? '#FEF3C7' : '#78350F';
                stroke = '#F59E0B';
                textFill = isLight ? '#78350F' : '#FEF3C7';
              } else if (isBase) {
                fill = isLight ? '#D1FAE5' : '#064E3B';
                stroke = isLight ? '#059669' : '#34D399';
                textFill = isLight ? '#064E3B' : '#D1FAE5';
              } else if (isOnPath) {
                fill = isLight ? '#DBEAFE' : '#0C2D57';
                stroke = isLight ? '#2563EB' : '#38BDF8';
                textFill = isLight ? '#1E3A8A' : '#E0F2FE';
              } else if (isCompleted) {
                fill = isLight ? '#EDE9FE' : '#2E1065';
                stroke = isLight ? '#7C3AED' : '#A78BFA';
                textFill = isLight ? '#5B21B6' : '#F3E8FF';
              }

              const shortLabel =
                node.label.length > 18 ? node.label.slice(0, 16) + '..)' : node.label;

              return (
                <g
                  key={node.id}
                  transform={`translate(${x - NODE_W / 2}, ${y - NODE_H / 2})`}
                  onClick={() => setSelectedId(node.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {isCurrent && (
                    <rect
                      x={-4}
                      y={-4}
                      width={NODE_W + 8}
                      height={NODE_H + 8}
                      rx={14}
                      fill="none"
                      stroke="rgba(251, 191, 36, 0.45)"
                      strokeWidth={3}
                    />
                  )}
                  <rect
                    width={NODE_W}
                    height={NODE_H}
                    rx={11}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCurrent ? 2.6 : 1.7}
                  />
                  <text
                    x={NODE_W / 2}
                    y={node.returnValue ? 16 : NODE_H / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={textFill}
                    fontSize={11.5}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={800}
                  >
                    {shortLabel}
                  </text>
                  {node.returnValue && (
                    <text
                      x={NODE_W / 2}
                      y={34}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isLight ? '#6D28D9' : '#DDD6FE'}
                      fontSize={10}
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={700}
                    >
                      ret: {node.returnValue.length > 12 ? node.returnValue.slice(0, 10) + '..' : node.returnValue}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Inspector Footer */}
      {selectedNode && (
        <div
          className={`px-3 py-1.5 border-t flex items-center justify-between text-[11px] font-mono shrink-0 ${
            isLight
              ? 'bg-[#F7FAFF] border-[#DCE5F5] text-slate-700'
              : 'bg-[#0B1120] border-[#1E2B45] text-slate-300'
          }`}
        >
          <span className="truncate">
            Call:{' '}
            <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
              {selectedNode.label}
            </span>
          </span>
          <span className="shrink-0 ml-2 text-slate-500">
            Status:{' '}
            <span className={`uppercase font-bold ${isLight ? 'text-blue-700' : 'text-sky-300'}`}>
              {selectedNode.status}
            </span>
            {selectedNode.returnValue ? ` • ret=${selectedNode.returnValue}` : ''}
          </span>
        </div>
      )}
    </div>
  );
};
