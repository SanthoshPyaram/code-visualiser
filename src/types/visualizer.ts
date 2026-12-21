export type ExecutionMode = 'visual' | 'fast';

export type LineHighlightType =
  | 'executing'
  | 'recursive-call'
  | 'base-case'
  | 'return'
  | 'backtrack';

export interface StackFrameState {
  frameId: string;
  methodName: string;
  className?: string;
  thisObjLabel?: string;
  args: Record<string, string>;
  locals: Record<string, string>;
  currentLine: number;
  status: 'ACTIVE' | 'PAUSED' | 'RETURNING' | 'COMPLETED';
  waitingAtLine?: number;
  returnValue?: string;
  depth: number;
  parentFrameId?: string;
  treeNodeId: string;
}

export interface TreeNode {
  id: string;
  parentId?: string;
  label: string;
  methodName: string;
  argsSummary: string;
  status: 'active' | 'paused' | 'base-case' | 'completed';
  returnValue?: string;
  depth: number;
  lineCalledFrom?: number;
  childrenIds: string[];
}

export type ArrayCellState = 'active' | 'compare' | 'sorted' | 'pivot' | 'backtrack';

export interface ArraySnapshot {
  name: string;
  values: (string | number)[];
  highlights: Record<number, ArrayCellState>;
  pointers: Record<string, number>;
}

export type GridCellState =
  | 'active'
  | 'visited'
  | 'path'
  | 'blocked'
  | 'queen'
  | 'conflict'
  | 'backtrack';

export interface GridSnapshot {
  name: string;
  rows: (string | number | boolean)[][];
  cellStates: Record<string, GridCellState>;
  isChessboard?: boolean;
  isSudoku?: boolean;
  currentCell?: [number, number];
}

export interface ListSnapshot {
  name: string;
  items: string[];
}

export interface LinkedListNodeSnapshot {
  id: string;
  val: string;
  nextId?: string | null;
  active?: boolean;
  pointers?: string[];
}

export interface LinkedListSnapshot {
  name: string;
  nodes: LinkedListNodeSnapshot[];
  isDoubly?: boolean;
  cycleToId?: string;
  nullPointers?: string[];
  role?: 'primary' | 'detached' | 'constructing';
}

export interface BinaryTreeNodeSnapshot {
  id: string;
  val: string;
  left?: BinaryTreeNodeSnapshot;
  right?: BinaryTreeNodeSnapshot;
  active?: boolean;
}

export interface BinaryTreeSnapshot {
  name: string;
  root?: BinaryTreeNodeSnapshot;
  activeNodeId?: string;
}

export interface GraphNodeSnapshot {
  id: number;
  label: string;
  colorId?: number;
  active?: boolean;
  visited?: boolean;
}

export interface GraphEdgeSnapshot {
  from: number;
  to: number;
  directed?: boolean;
  active?: boolean;
}

export interface GraphSnapshot {
  name: string;
  nodes: GraphNodeSnapshot[];
  edges: GraphEdgeSnapshot[];
}

export interface MemoTableSnapshot {
  name: string;
  entries: Array<{ key: string; value: string; isHit?: boolean }>;
}

export interface StringVarSnapshot {
  varName: string;
  value: string;
  addressLabel: string;
  location: 'pool' | 'heap';
  reassignedFrom?: string;
}

export interface StringBuilderSnapshot {
  varName: string;
  addressLabel: string;
  text: string;
  length: number;
  capacity: number;
  lastOp?: string;
}

export interface HeapObjectSnapshot {
  id: number;
  label: string;
  className: string;
  inheritanceChain: string[];
  fields: Array<{ name: string; value: string; isRef?: boolean }>;
  referencedBy: string[];
  isActiveThis?: boolean;
}

export interface ClassHierarchySnapshot {
  name: string;
  packageName?: string;
  superClass?: string;
  interfaces: string[];
  isAbstract: boolean;
  isInterface: boolean;
  fields: string[];
  methods: string[];
  activeExecution?: boolean;
}

export interface DataStructureSnapshot {
  arrays: ArraySnapshot[];
  grids: GridSnapshot[];
  lists: ListSnapshot[];
  linkedLists: LinkedListSnapshot[];
  binaryTrees: BinaryTreeSnapshot[];
  graphs: GraphSnapshot[];
  memoTables: MemoTableSnapshot[];
  strings: StringVarSnapshot[];
  stringBuilders: StringBuilderSnapshot[];
  heapObjects: HeapObjectSnapshot[];
  classHierarchy: ClassHierarchySnapshot[];
  pointers?: Record<string, number>;
}

export interface ReturnFlightEvent {
  fromFrameId: string;
  toFrameId: string;
  value: string;
  line: number;
}

export interface ExecutionStep {
  stepIndex: number;
  line: number;
  highlightType: LineHighlightType;
  inlineVars: Record<string, string>;
  callStack: StackFrameState[];
  treeNodes: Record<string, TreeNode>;
  rootNodeId?: string;
  activeNodeId?: string;
  dataStructures: DataStructureSnapshot;
  consoleOutput: string;
  explanation: string;
  returnFlight?: ReturnFlightEvent;
  metrics: {
    totalCalls: number;
    maxDepth: number;
    baseCasesHit: number;
  };
}

export interface CompileError {
  line: number;
  column?: number;
  file?: string;
  message: string;
}

export interface StandaloneSignature {
  methodName: string;
  params: Array<{ type: string; name: string }>;
  returnType: string;
}

export interface CompileRunResult {
  success: boolean;
  errors: CompileError[];
  steps: ExecutionStep[];
  consoleOutput: string;
  totalCalls: number;
  maxDepth: number;
  baseCasesHit: number;
  executionTimeMs: number;
  stackOverflow: boolean;
  stackOverflowReason?: string;
  detectedEntryMode: 'main' | 'standalone';
  standaloneSignature?: StandaloneSignature;
}

export type ProblemDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface RecursionProblem {
  id: string;
  number: number;
  moduleId: number;
  moduleTitle: string;
  title: string;
  difficulty: ProblemDifficulty;
  category: string;
  description: string;
  code: string;
  defaultCall?: string;
}
