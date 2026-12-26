import type {
  ArrayCellState,
  ArraySnapshot,
  BinaryTreeNodeSnapshot,
  BinaryTreeSnapshot,
  ClassHierarchySnapshot,
  CompileRunResult,
  DataStructureSnapshot,
  ExecutionMode,
  ExecutionStep,
  GraphEdgeSnapshot,
  GraphNodeSnapshot,
  GraphSnapshot,
  GridCellState,
  GridSnapshot,
  HeapObjectSnapshot,
  LineHighlightType,
  LinkedListNodeSnapshot,
  LinkedListSnapshot,
  ListSnapshot,
  MemoTableSnapshot,
  ReturnFlightEvent,
  StackFrameState,
  StringBuilderSnapshot,
  StringVarSnapshot,
  TreeNode,
} from '../types/visualizer';
import {
  compileJavaProject,
  compileJavaSource,
  parseStandaloneCallExpr,
  type AccessModifier,
  type ClassIR,
  type ExprIR,
  type MethodIR,
  type ProgramIR,
  type StmtIR,
} from './javaAst';
import {
  createMultiDimArray,
  deepEquals,
  defaultValueForType,
  formatDisplayVal,
  isJavaChar,
  isJavaObjectKind,
  makeChar,
  mapKey,
  toBool,
  toJavaString,
  toNumber,
  type JavaArray,
  type JavaBufferedReader,
  type JavaHeapString,
  type JavaLambda,
  type JavaList,
  type JavaMap,
  type JavaObject,
  type JavaQueue,
  type JavaScanner,
  type JavaSet,
  type JavaStack,
  type JavaStringBuilder,
  type JavaVal,
} from './javaRuntime';

class ReturnSignal {
  constructor(public value: JavaVal) {}
}
class BreakSignal {}
class ContinueSignal {}
class ThrownExceptionSignal {
  constructor(public value: JavaVal, public line: number) {}
}
class StepLimitSignal {}
class InputMissingSignal {
  constructor(public line: number, public message: string) {}
}
class AccessViolationSignal {
  constructor(public line: number, public message: string, public file?: string) {}
}
class RuntimeErrorSignal {
  constructor(public line: number, public message: string, public file?: string) {}
}
class StackOverflowSignal {
  constructor(public methodName: string, public argsSummary: string) {}
}

interface Scope {
  vars: Record<string, { val: JavaVal; type: string }>;
}

interface RuntimeFrame {
  frameId: string;
  methodName: string;
  className: string;
  thisObj?: JavaObject;
  args: Record<string, { val: JavaVal; type: string }>;
  scopes: Scope[];
  currentLine: number;
  status: 'ACTIVE' | 'PAUSED' | 'RETURNING' | 'COMPLETED';
  waitingAtLine?: number;
  returnValue?: string;
  depth: number;
  parentFrameId?: string;
  treeNodeId?: string;
  hasCalledChildInBlock: boolean;
}

export interface RunOptions {
  mode: ExecutionMode;
  maxDepth?: number;
  maxSteps?: number;
  standaloneCall?: string;
  stdinInput?: string;
}

const POINTER_VAR_NAMES = new Set([
  'low', 'lo', 'high', 'hi', 'mid', 'left', 'right', 'l', 'r',
  'i', 'j', 'k', 'pivot', 'p', 'idx', 'index', 'start', 'end', 's', 'e', 'pos', 'cur',
]);

export interface ProjectRunOptions extends RunOptions {
  entryFilePath?: string;
}

export function executeJavaSource(source: string, options: RunOptions): CompileRunResult {
  return executeJavaProgram(source, options);
}

export function executeJavaProject(
  files: Array<{ path: string; code: string }>,
  options: ProjectRunOptions
): CompileRunResult {
  const startTime = performance.now();
  const program = compileJavaProject(files, options.entryFilePath);
  return executeCompiledProgram(program, options, startTime);
}

export function executeJavaProgram(source: string, options: RunOptions): CompileRunResult {
  const startTime = performance.now();
  const program: ProgramIR = compileJavaSource(source);
  return executeCompiledProgram(program, options, startTime);
}

function executeCompiledProgram(
  program: ProgramIR,
  options: RunOptions,
  startTime = performance.now()
): CompileRunResult {
  const maxDepthLimit = Math.min(Math.max(options.maxDepth ?? 30, 5), 50);
  const maxSteps = options.mode === 'visual' ? (options.maxSteps ?? 1800) : 150000;

  if (program.errors.length > 0) {
    return {
      success: false,
      errors: program.errors,
      steps: [],
      consoleOutput: '',
      totalCalls: 0,
      maxDepth: 0,
      baseCasesHit: 0,
      executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
      stackOverflow: false,
      detectedEntryMode: program.detectedEntryMode,
      standaloneSignature: program.standaloneSignature,
    };
  }

  const staticFields: Record<string, Record<string, { val: JavaVal; type: string }>> = {};
  let nextObjId = 1;
  let nextFrameId = 1;
  let nextTreeNodeId = 1;
  let consoleOutput = '';
  let totalCalls = 0;
  let maxDepthReached = 0;
  let baseCasesHit = 0;
  let stepCounter = 0;

  const frames: RuntimeFrame[] = [];
  const treeNodes: Record<string, TreeNode> = {};
  let rootNodeId: string | undefined;
  const steps: ExecutionStep[] = [];
  const recentArrayMods = new Map<JavaArray, { idx: number; state: ArrayCellState }>();
  const recentGridCells = new Map<JavaArray, { r: number; c: number; state: GridCellState }>();
  const stringPoolIds = new Map<string, string>();
  let nextPoolId = 1;
  const varLastStringValue = new Map<string, string>();
  const activeToStringIds = new Set<number>();
  const shadowedSuperFields = new WeakMap<JavaObject, Map<string, JavaVal>>();
  const anonCapturedVars = new WeakMap<JavaObject, Record<string, { val: JavaVal; type: string }>>();
  const enclosingOuterObjects = new WeakMap<JavaObject, JavaObject>();

  function renderJavaString(val: JavaVal, callLine = 1): string {
    if (isJavaObjectKind<JavaObject>(val, 'object') && !activeToStringIds.has(val.id)) {
      const res = resolveUserMethod(val.className, 'toString', [], false);
      if (res) {
        activeToStringIds.add(val.id);
        try {
          const out = callUserMethod(res.cls, res.method, [], callLine, val, true);
          return toJavaString(out);
        } finally {
          activeToStringIds.delete(val.id);
        }
      }
      if ('message' in val.fields && !('val' in val.fields) && !('data' in val.fields)) {
        const msg = toJavaString(val.fields.message);
        return msg ? `${val.className}: ${msg}` : val.className;
      }
      if ('name' in val.fields && 'ordinal' in val.fields && program.classes[val.className]?.isEnum) {
        return toJavaString(val.fields.name);
      }
    }
    return toJavaString(val);
  }

  function getPoolAddress(s: string): string {
    let addr = stringPoolIds.get(s);
    if (!addr) {
      addr = `@SP_${nextPoolId++}`;
      stringPoolIds.set(s, addr);
    }
    return addr;
  }

  function getActiveCallerClass(): ClassIR | undefined {
    const f = frames[frames.length - 1];
    return f ? program.classes[f.className] : undefined;
  }

  function resolveClassForClass(
    typeName: string,
    callerCls?: ClassIR,
    line = 1,
    strictImportCheck = true
  ): ClassIR | undefined {
    const clean = typeName.replace(/<.*>$/, '').trim();
    if (!clean) return undefined;

    // 1. Direct key lookup (matches FQN e.g. `mathops.Calculator`, single-file `Main`, or `Outer.Inner`)
    if (Object.prototype.hasOwnProperty.call(program.classes, clean)) {
      const direct = program.classes[clean];
      if (program.isProjectMode && callerCls) {
        checkClassAccess(direct, callerCls, line);
      }
      return direct;
    }

    // 2. Qualified Outer.Inner relative to caller (e.g. `Mahishmathi.KingDom` imported or same package)
    if (clean.includes('.')) {
      const lastDot = clean.lastIndexOf('.');
      const outerName = clean.slice(0, lastDot);
      const innerSimple = clean.slice(lastDot + 1);
      const outerCls = resolveClassForClass(outerName, callerCls, line, strictImportCheck);
      if (outerCls && Object.prototype.hasOwnProperty.call(outerCls.innerClasses, innerSimple)) {
        const innerCls = outerCls.innerClasses[innerSimple];
        if (program.isProjectMode && callerCls) checkClassAccess(innerCls, callerCls, line);
        return innerCls;
      }
    }

    if (callerCls) {
      if (callerCls.name === clean) return callerCls;
      if (Object.prototype.hasOwnProperty.call(callerCls.innerClasses, clean)) {
        return callerCls.innerClasses[clean];
      }
      // 3. Same package match
      const callerPkg = callerCls.packageName ?? '';
      for (const c of Object.values(program.classes)) {
        if ((c.packageName ?? '') === callerPkg && c.name === clean && !c.fqn?.startsWith('__Anon_')) {
          return c;
        }
      }
      // 4. Explicit imports: `import pkg.ClassName;`
      for (const imp of callerCls.imports ?? []) {
        if (!imp.wildcard && (imp.path === clean || imp.path.endsWith(`.${clean}`))) {
          const imported = program.classes[imp.path];
          if (imported) {
            if (program.isProjectMode) checkClassAccess(imported, callerCls, line);
            return imported;
          }
        }
      }
      // 5. Wildcard imports: `import pkg.*;`
      for (const imp of callerCls.imports ?? []) {
        if (imp.wildcard) {
          const candidateKey = `${imp.path}.${clean}`;
          const imported = program.classes[candidateKey];
          if (imported) {
            if (program.isProjectMode) checkClassAccess(imported, callerCls, line);
            return imported;
          }
        }
      }
      // 6. Enclosing outer classes (for inner classes referencing outer imports/package)
      if (callerCls.fqn && callerCls.fqn.includes('.')) {
        const parts = callerCls.fqn.split('.');
        for (let i = parts.length - 1; i >= 1; i--) {
          const parentKey = parts.slice(0, i).join('.');
          const parentCls = program.classes[parentKey];
          if (parentCls && parentCls !== callerCls && (parentCls.packageName ?? '') === callerPkg) {
            if (Object.prototype.hasOwnProperty.call(parentCls.innerClasses, clean)) {
              return parentCls.innerClasses[clean];
            }
          }
        }
      }
    }

    if (program.isProjectMode && strictImportCheck && callerCls) {
      // Check if class exists in another package without an import
      for (const c of Object.values(program.classes)) {
        if (c.name === clean && !c.fqn?.startsWith('__Anon_') && c.name !== '__Entry') {
          throw new AccessViolationSignal(
            line,
            `[${callerCls.sourceFile ?? 'Project'}:${line}] Symbol not found: "${clean}". Class exists in package "${c.packageName || 'default'}" — add \`import ${c.fqn ?? c.name};\` or use "${c.fqn ?? c.name}".`,
            callerCls.sourceFile
          );
        }
      }
      return undefined;
    }

    return Object.values(program.classes).find((c) => c.name === clean);
  }

  function isSubClass(candidate: ClassIR, ancestor: ClassIR): boolean {
    const ancKey = ancestor.fqn ?? ancestor.name;
    const candKey = candidate.fqn ?? candidate.name;
    if (ancKey === candKey) return true;
    return getInheritanceChain(candKey).includes(ancKey);
  }

  function isSameOrEnclosingPair(a: ClassIR, b: ClassIR): boolean {
    const ak = a.fqn ?? a.name;
    const bk = b.fqn ?? b.name;
    if (ak === bk) return true;
    return ak.startsWith(`${bk}.`) || bk.startsWith(`${ak}.`);
  }

  function checkClassAccess(targetCls: ClassIR, callerCls: ClassIR, line: number) {
    if (!program.isProjectMode) return;
    if (isSameOrEnclosingPair(targetCls, callerCls)) return;
    if ((targetCls.packageName ?? '') === (callerCls.packageName ?? '')) return;
    if (targetCls.access !== 'public') {
      throw new AccessViolationSignal(
        line,
        `[${callerCls.sourceFile ?? 'Project'}:${line}] Access Error: class "${targetCls.fqn ?? targetCls.name}" has ${targetCls.access} (package-private) visibility and cannot be accessed from package "${callerCls.packageName || 'default'}". Mark the class \`public\`!`,
        callerCls.sourceFile
      );
    }
  }

  function checkMemberAccess(
    declaringCls: ClassIR,
    access: AccessModifier | undefined,
    callerCls: ClassIR | undefined,
    memberLabel: string,
    line: number
  ) {
    if (!program.isProjectMode || !callerCls) return;
    const effAccess: AccessModifier = access ?? 'default';
    if (effAccess === 'public') return;
    if (isSameOrEnclosingPair(declaringCls, callerCls)) return;

    const samePackage = (declaringCls.packageName ?? '') === (callerCls.packageName ?? '');
    if (effAccess === 'private') {
      throw new AccessViolationSignal(
        line,
        `[${callerCls.sourceFile ?? 'Project'}:${line}] Access Error: "${memberLabel}" has private access in "${declaringCls.fqn ?? declaringCls.name}" and cannot be accessed from "${callerCls.fqn ?? callerCls.name}".`,
        callerCls.sourceFile
      );
    }
    if (effAccess === 'default') {
      if (!samePackage) {
        throw new AccessViolationSignal(
          line,
          `[${callerCls.sourceFile ?? 'Project'}:${line}] Access Error: "${memberLabel}" has package-private (default) access in "${declaringCls.fqn ?? declaringCls.name}" (package "${declaringCls.packageName || 'default'}") and cannot be accessed from package "${callerCls.packageName || 'default'}".`,
          callerCls.sourceFile
        );
      }
      return;
    }
    if (effAccess === 'protected') {
      if (samePackage || isSubClass(callerCls, declaringCls)) return;
      throw new AccessViolationSignal(
        line,
        `[${callerCls.sourceFile ?? 'Project'}:${line}] Access Error: "${memberLabel}" has protected access in "${declaringCls.fqn ?? declaringCls.name}" — accessible only in package "${declaringCls.packageName || 'default'}" or subclasses, not in "${callerCls.fqn ?? callerCls.name}".`,
        callerCls.sourceFile
      );
    }
  }

  function getInheritanceChain(className: string): string[] {
    const chain: string[] = [];
    const seen = new Set<string>();
    const startCls =
      program.classes[className] ?? resolveClassForClass(className, undefined, 1, false);
    let curCls: ClassIR | undefined = startCls;
    while (curCls) {
      const key = curCls.fqn ?? curCls.name;
      if (seen.has(key)) break;
      seen.add(key);
      chain.push(key);
      if (!curCls.superClass) break;
      curCls = resolveClassForClass(curCls.superClass, curCls, 1, false);
    }
    return chain;
  }

  function collectInterfaces(className: string, out = new Set<string>(), seen = new Set<string>()): Set<string> {
    const cls = program.classes[className] ?? resolveClassForClass(className, undefined, 1, false);
    if (!cls) return out;
    const key = cls.fqn ?? cls.name;
    if (seen.has(key)) return out;
    seen.add(key);
    for (const iface of cls.interfaces) {
      const ifaceCls = resolveClassForClass(iface, cls, 1, false);
      const ifaceKey = ifaceCls ? (ifaceCls.fqn ?? ifaceCls.name) : iface;
      out.add(ifaceKey);
      if (ifaceCls) collectInterfaces(ifaceKey, out, seen);
    }
    if (cls.superClass) {
      const superCls = resolveClassForClass(cls.superClass, cls, 1, false);
      if (superCls) collectInterfaces(superCls.fqn ?? superCls.name, out, seen);
    }
    return out;
  }

  function isInstanceOfType(val: JavaVal, typeName: string): boolean {
    if (val === null || val === undefined) return false;
    if (typeName === 'Object') return true;
    if (typeName === 'String') {
      return typeof val === 'string' || isJavaObjectKind<JavaHeapString>(val, 'heapString');
    }
    if (typeName === 'StringBuilder') return isJavaObjectKind<JavaStringBuilder>(val, 'sb');
    if (isJavaObjectKind<JavaObject>(val, 'object')) {
      const targetCls = resolveClassForClass(typeName, getActiveCallerClass(), 1, false);
      const targetKey = targetCls ? (targetCls.fqn ?? targetCls.name) : typeName;
      const chain = getInheritanceChain(val.className);
      if (chain.includes(targetKey)) return true;
      return collectInterfaces(val.className).has(targetKey);
    }
    return false;
  }

  const evalContextError = (line: number, message: string, file?: string): CompileRunResult => ({
    success: false,
    errors: [{ line, message, ...(file ? { file } : {}) }],
    steps: [],
    consoleOutput,
    totalCalls,
    maxDepth: maxDepthReached,
    baseCasesHit,
    executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
    stackOverflow: false,
    detectedEntryMode: program.detectedEntryMode,
    standaloneSignature: program.standaloneSignature,
  });

  function snapshotCallStack(): StackFrameState[] {
    return frames.map((f) => {
      const argsFormatted: Record<string, string> = {};
      for (const [k, v] of Object.entries(f.args)) {
        argsFormatted[k] = formatDisplayVal(v.val, 28);
      }
      const localsFormatted: Record<string, string> = {};
      for (const sc of f.scopes) {
        for (const [k, v] of Object.entries(sc.vars)) {
          if (!(k in f.args)) {
            localsFormatted[k] = formatDisplayVal(v.val, 28);
          }
        }
      }
      return {
        frameId: f.frameId,
        methodName: f.methodName,
        className: f.className,
        thisObjLabel: f.thisObj ? `${f.thisObj.className}#${f.thisObj.id}` : undefined,
        args: argsFormatted,
        locals: localsFormatted,
        currentLine: f.currentLine,
        status: f.status,
        waitingAtLine: f.waitingAtLine,
        returnValue: f.returnValue,
        depth: f.depth,
        parentFrameId: f.parentFrameId,
        treeNodeId: f.treeNodeId ?? '',
      };
    });
  }

  function cloneTreeNodes(): Record<string, TreeNode> {
    const out: Record<string, TreeNode> = {};
    for (const [id, n] of Object.entries(treeNodes)) {
      out[id] = { ...n, childrenIds: [...n.childrenIds] };
    }
    return out;
  }

  function buildInlineVars(frame?: RuntimeFrame): Record<string, string> {
    if (!frame) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(frame.args)) {
      out[k] = formatDisplayVal(v.val, 20);
    }
    for (const sc of frame.scopes) {
      for (const [k, v] of Object.entries(sc.vars)) {
        out[k] = formatDisplayVal(v.val, 20);
      }
    }
    return out;
  }

  const LL_VALUE_FIELDS = ['val', 'data', 'value', 'item', 'key', 'info', 'elem', 'element', 'name'] as const;

  function readNodeDisplayVal(obj: JavaObject): JavaVal {
    for (const k of LL_VALUE_FIELDS) {
      if (k in obj.fields) return obj.fields[k];
    }
    return obj.id;
  }

  function isLinkedListNodeObj(obj: JavaObject): boolean {
    if ('left' in obj.fields || 'right' in obj.fields) return false;
    if ('next' in obj.fields) return true;
    return 'val' in obj.fields || 'data' in obj.fields;
  }

  function extractLinkedList(
    head: JavaObject,
    name: string,
    activeIds: Set<number>,
    nodePtrMap: Map<number, string[]>
  ): { snapshot: LinkedListSnapshot; visitedIds: number[] } | null {
    if (!isLinkedListNodeObj(head)) return null;
    const nodes: LinkedListNodeSnapshot[] = [];
    const seen = new Set<number>();
    const visitedIds: number[] = [];
    let isDoubly = false;
    let cycleToId: string | undefined;
    let cur: JavaVal = head;
    while (isJavaObjectKind<JavaObject>(cur, 'object') && nodes.length < 25) {
      if (seen.has(cur.id)) {
        cycleToId = String(cur.id);
        break;
      }
      seen.add(cur.id);
      visitedIds.push(cur.id);
      if ('prev' in cur.fields) isDoubly = true;
      const v = readNodeDisplayVal(cur);
      const nextVal: JavaVal = cur.fields.next ?? null;
      const ptrs = nodePtrMap.get(cur.id);
      nodes.push({
        id: String(cur.id),
        val: formatDisplayVal(v, 14),
        nextId: isJavaObjectKind<JavaObject>(nextVal, 'object') ? String(nextVal.id) : null,
        active: activeIds.has(cur.id),
        pointers: ptrs && ptrs.length > 0 ? ptrs : undefined,
      });
      cur = nextVal;
    }
    return {
      snapshot: { name, nodes, isDoubly: isDoubly || undefined, cycleToId },
      visitedIds,
    };
  }

  function extractBinaryTree(
    root: JavaObject,
    name: string,
    activeIds: Set<number>
  ): { snapshot: BinaryTreeSnapshot; visitedIds: number[] } | null {
    if (!('left' in root.fields) && !('right' in root.fields)) return null;
    const seen = new Set<number>();
    const visitedIds: number[] = [];
    let foundActiveId: string | undefined;
    const walk = (node: JavaVal, depth: number): BinaryTreeNodeSnapshot | undefined => {
      if (!isJavaObjectKind<JavaObject>(node, 'object') || seen.has(node.id) || depth > 7) return undefined;
      seen.add(node.id);
      visitedIds.push(node.id);
      const isActive = activeIds.has(node.id);
      if (isActive && !foundActiveId) foundActiveId = String(node.id);
      const v = 'val' in node.fields ? node.fields.val : 'data' in node.fields ? node.fields.data : node.id;
      return {
        id: String(node.id),
        val: formatDisplayVal(v, 10),
        active: isActive,
        left: walk(node.fields.left ?? null, depth + 1),
        right: walk(node.fields.right ?? null, depth + 1),
      };
    };
    return { snapshot: { name, root: walk(root, 0), activeNodeId: foundActiveId }, visitedIds };
  }

  function extractDataStructures(): DataStructureSnapshot {
    const arrays: ArraySnapshot[] = [];
    const grids: GridSnapshot[] = [];
    const lists: ListSnapshot[] = [];
    const linkedLists: LinkedListSnapshot[] = [];
    const binaryTrees: BinaryTreeSnapshot[] = [];
    const graphs: GraphSnapshot[] = [];
    const memoTables: MemoTableSnapshot[] = [];
    const strings: StringVarSnapshot[] = [];
    const stringBuilders: StringBuilderSnapshot[] = [];
    const heapObjects: HeapObjectSnapshot[] = [];
    const classHierarchy: ClassHierarchySnapshot[] = [];

    const activeFrame = frames[frames.length - 1];

    const DS_NODE_FIELDS = new Set(['val', 'data', 'value', 'item', 'key', 'info', 'elem', 'element', 'next', 'prev', 'left', 'right']);
    const isPureDsNodeClass = (c: ClassIR) =>
      !c.superClass &&
      c.interfaces.length === 0 &&
      !c.isAbstract &&
      !c.isInterface &&
      c.fields.length > 0 &&
      c.fields.every((f) => DS_NODE_FIELDS.has(f.name)) &&
      c.fields.some((f) => f.name === 'next' || f.name === 'left' || f.name === 'right');

    // Build class hierarchy snapshot if multiple classes / OOP constructs exist (skip pure LinkedList/Tree Node boilerplate)
    const uniqueUserClasses = Array.from(new Set(Object.values(program.classes))).filter(
      (c) => c.name !== '__Entry' && !c.name.startsWith('__Anon_')
    );
    const hasOopRelations = uniqueUserClasses.some(
      (c) =>
        !isPureDsNodeClass(c) &&
        (Boolean(c.superClass) ||
          c.interfaces.length > 0 ||
          c.isAbstract ||
          c.isInterface ||
          Boolean(c.packageName) ||
          c.constructors.length > 0 ||
          c.fields.some((f) => !f.isStatic))
    );
    if (hasOopRelations) {
      for (const c of uniqueUserClasses) {
        const key = c.fqn ?? c.name;
        const methodSigs = Object.values(c.methods)
          .flat()
          .filter((m) => m.name !== 'main')
          .map((m) => `${m.isOverride ? '@Override ' : ''}${m.name}(${m.params.map((p) => p.name).join(', ')})`);
        classHierarchy.push({
          name: c.name,
          packageName: c.packageName,
          superClass: c.superClass,
          interfaces: c.interfaces,
          isAbstract: c.isAbstract,
          isInterface: c.isInterface,
          fields: c.fields.map((f) => `${f.type} ${f.name}`),
          methods: methodSigs,
          activeExecution: activeFrame?.className === key || activeFrame?.className === c.name,
        });
      }
    }

    const seenVars = new Map<string, { val: JavaVal; type: string }>();

    // Collect static fields first, then active frame args/locals (innermost wins)
    if (program.mainClassName && staticFields[program.mainClassName]) {
      for (const [k, entry] of Object.entries(staticFields[program.mainClassName])) {
        seenVars.set(k, entry);
      }
    }
    if (activeFrame) {
      if (activeFrame.thisObj) {
        seenVars.set('this', { val: activeFrame.thisObj, type: activeFrame.thisObj.className });
      }
      for (const [k, entry] of Object.entries(activeFrame.args)) {
        seenVars.set(k, entry);
      }
      for (const sc of activeFrame.scopes) {
        for (const [k, entry] of Object.entries(sc.vars)) {
          seenVars.set(k, entry);
        }
      }
    }

    // Active object IDs from current stack frame (used to highlight current Tree/List node)
    const activeObjIds = new Set<number>();
    if (activeFrame) {
      for (const entry of Object.values(activeFrame.args)) {
        if (isJavaObjectKind<JavaObject>(entry.val, 'object')) activeObjIds.add(entry.val.id);
      }
      for (const sc of activeFrame.scopes) {
        for (const entry of Object.values(sc.vars)) {
          if (isJavaObjectKind<JavaObject>(entry.val, 'object')) activeObjIds.add(entry.val.id);
        }
      }
    }

    // Collect pointer variables from active frame
    const pointers: Record<string, number> = {};
    for (const [k, entry] of seenVars.entries()) {
      if (POINTER_VAR_NAMES.has(k) && typeof entry.val === 'number' && Number.isInteger(entry.val)) {
        pointers[k] = entry.val;
      }
    }

    // Helper arrays for graph coloring / visited highlighting
    const colorsVar = seenVars.get('colors')?.val ?? seenVars.get('color')?.val;
    const colorsArr = isJavaObjectKind<JavaArray>(colorsVar, 'array') ? colorsVar.items : undefined;
    const visVar = seenVars.get('vis')?.val ?? seenVars.get('visited')?.val;
    const visArr = isJavaObjectKind<JavaArray>(visVar, 'array') && !isJavaObjectKind<JavaArray>(visVar.items[0], 'array') ? visVar.items : undefined;
    const activeVertex =
      typeof seenVars.get('node')?.val === 'number'
        ? (seenVars.get('node')!.val as number)
        : typeof seenVars.get('v')?.val === 'number'
        ? (seenVars.get('v')!.val as number)
        : typeof seenVars.get('u')?.val === 'number'
        ? (seenVars.get('u')!.val as number)
        : undefined;

    const seenObjects = new Set<object>();
    const visualizedDsNodeIds = new Set<number>();
    const llCandidates: Array<{ name: string; obj: JavaObject; role: 'primary' | 'detached' | 'constructing' }> = [];
    const llNodePointerMap = new Map<number, string[]>();
    const llNullPointers: string[] = [];
    const llClassNames = new Set<string>();
    const emptyLlWrappers: string[] = [];
    const isInNodeConstructor =
      Boolean(activeFrame?.thisObj) &&
      isLinkedListNodeObj(activeFrame!.thisObj!) &&
      activeFrame!.methodName === `${activeFrame!.thisObj!.className}()`;

    const addNodePointer = (nodeId: number, label: string) => {
      const arr = llNodePointerMap.get(nodeId) ?? [];
      if (!arr.includes(label)) arr.push(label);
      llNodePointerMap.set(nodeId, arr);
    };

    const registerWrapperFields = (wrapperName: string, obj: JavaObject, role: 'primary' | 'detached') => {
      const hasHeadField = 'head' in obj.fields || 'first' in obj.fields || 'front' in obj.fields;
      const headCand = obj.fields.head ?? obj.fields.first ?? obj.fields.front;
      const headLabel = wrapperName === 'this' ? 'this.head' : `${wrapperName}.head`;
      if (isJavaObjectKind<JavaObject>(headCand, 'object') && isLinkedListNodeObj(headCand)) {
        llClassNames.add(headCand.className);
        llCandidates.push({ name: headLabel, obj: headCand, role });
        addNodePointer(headCand.id, headLabel);
      } else if (hasHeadField && (headCand === null || headCand === undefined)) {
        emptyLlWrappers.push(headLabel);
        if (!llNullPointers.includes(headLabel)) llNullPointers.push(headLabel);
      }
      const tailCand = obj.fields.tail ?? obj.fields.last;
      if (isJavaObjectKind<JavaObject>(tailCand, 'object') && isLinkedListNodeObj(tailCand)) {
        const tailLabel = wrapperName === 'this' ? 'this.tail' : `${wrapperName}.tail`;
        addNodePointer(tailCand.id, tailLabel);
      }
    };

    for (const [name, entry] of seenVars.entries()) {
      const val = entry.val;
      if (isJavaObjectKind<JavaObject>(val, 'object')) {
        if (isLinkedListNodeObj(val)) {
          llClassNames.add(val.className);
          if (name === 'this' && isInNodeConstructor) {
            const ctorLabel = `new ${val.className}#${val.id}`;
            llCandidates.push({ name: ctorLabel, obj: val, role: 'constructing' });
            addNodePointer(val.id, 'new');
          } else {
            const low = name.toLowerCase();
            const isPrimary =
              low === 'head' || low === 'root' || low === 'list' || low === 'newhead' || low === 'rev' || low === 'merged';
            llCandidates.push({ name, obj: val, role: isPrimary ? 'primary' : 'detached' });
            addNodePointer(val.id, name);
          }
        } else {
          registerWrapperFields(name, val, 'primary');
        }
      }
    }

    // While inside a helper/Node constructor, keep outer frame list heads visible so the list never vanishes mid-construction
    if (frames.length > 1) {
      for (let fi = frames.length - 2; fi >= 0; fi--) {
        const outerFrame = frames[fi];
        if (outerFrame.thisObj && !isLinkedListNodeObj(outerFrame.thisObj)) {
          registerWrapperFields(`${outerFrame.methodName}.this`, outerFrame.thisObj, 'primary');
        }
        for (const sc of outerFrame.scopes) {
          for (const [vn, ve] of Object.entries(sc.vars)) {
            if (isJavaObjectKind<JavaObject>(ve.val, 'object') && !isLinkedListNodeObj(ve.val)) {
              const hasHeadField = 'head' in ve.val.fields || 'first' in ve.val.fields || 'front' in ve.val.fields;
              if (hasHeadField) {
                registerWrapperFields(vn, ve.val, 'primary');
              }
            }
          }
        }
      }
    }

    for (const [name, entry] of seenVars.entries()) {
      if (entry.val === null && (llClassNames.has(entry.type) || /node/i.test(entry.type))) {
        if (!llNullPointers.includes(name)) llNullPointers.push(name);
      }
    }

    // Prioritize primary list head variables (`head`, `list`, `a`, `b`, `rev`, `newHead`, etc.) before cursors (`curr`, `prev`, `temp`)
    const llPriority = (n: string, role: 'primary' | 'detached' | 'constructing') => {
      if (role === 'constructing') return 4;
      const low = n.toLowerCase();
      if (low === 'head' || low === 'root' || low === 'list' || low.endsWith('.head')) return 0;
      if (low === 'newhead' || low === 'rev' || low === 'merged' || low === 'a' || low === 'b' || low === 'l1' || low === 'l2') return 1;
      if (low === 'curr' || low === 'cur' || low === 'prev' || low === 'next' || low === 'nxt' || low === 'temp' || low === 'slow' || low === 'fast') return 3;
      return 2;
    };
    llCandidates.sort((x, y) => llPriority(x.name, x.role) - llPriority(y.name, y.role));

    // Pre-extract candidate chains so longer chains supersede strict subsets (e.g. during reverse() re-linking) without duplicating any Node#id
    const preExtracted = llCandidates
      .map((cand) => ({
        cand,
        ext: extractLinkedList(cand.obj, cand.name, activeObjIds, llNodePointerMap),
      }))
      .filter((x): x is { cand: typeof llCandidates[number]; ext: NonNullable<ReturnType<typeof extractLinkedList>> } =>
        Boolean(x.ext && x.ext.snapshot.nodes.length > 0)
      );

    const isStrictSubsetChain = (
      aIds: number[],
      aRole: 'primary' | 'detached' | 'constructing',
      idxA: number
    ): boolean => {
      return preExtracted.some((other, idxB) => {
        if (idxA === idxB) return false;
        const bIds = other.ext.visitedIds;
        if (bIds.length < aIds.length) return false;
        if (bIds.length === aIds.length) {
          if (other.cand.role === 'primary' && aRole !== 'primary') return true;
          return idxB < idxA && aIds.every((id) => bIds.includes(id));
        }
        return aIds.every((id) => bIds.includes(id));
      });
    };

    const coveredLlIds = new Set<number>();
    for (let i = 0; i < preExtracted.length; i++) {
      const { cand, ext } = preExtracted[i];
      if (isStrictSubsetChain(ext.visitedIds, cand.role, i)) continue;
      if (ext.visitedIds.some((id) => coveredLlIds.has(id))) {
        // Skip only if head is already covered; non-overlapping tails keep disjoint visualization
        if (coveredLlIds.has(cand.obj.id)) continue;
      }
      ext.snapshot.role = cand.role;
      if (linkedLists.length === 0 && llNullPointers.length > 0) {
        ext.snapshot.nullPointers = llNullPointers;
      }
      linkedLists.push(ext.snapshot);
      for (const id of ext.visitedIds) {
        coveredLlIds.add(id);
        visualizedDsNodeIds.add(id);
      }
    }

    const hasPrimaryLl = linkedLists.some((l) => l.role === 'primary');
    if (!hasPrimaryLl && emptyLlWrappers.length > 0) {
      linkedLists.unshift({
        name: emptyLlWrappers[0],
        nodes: [],
        nullPointers: llNullPointers.length > 0 ? llNullPointers : [emptyLlWrappers[0]],
        role: 'primary',
      });
    }

    for (const [name, entry] of seenVars.entries()) {
      const val = entry.val;
      if (isJavaObjectKind<JavaArray>(val, 'array')) {
        if (name === 'args' && activeFrame?.methodName === 'main' && val.items.length === 0) continue;
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);

        // Check if 2D array
        const is2D = val.items.length > 0 && isJavaObjectKind<JavaArray>(val.items[0], 'array');
        if (is2D) {
          const rows: (string | number | boolean)[][] = [];
          const cellStates: Record<string, GridCellState> = {};
          let hasQueens = false;
          for (let r = 0; r < val.items.length; r++) {
            const rowArr = val.items[r];
            if (!isJavaObjectKind<JavaArray>(rowArr, 'array')) continue;
            const rowVals: (string | number | boolean)[] = [];
            for (let c = 0; c < rowArr.items.length; c++) {
              const cell = rowArr.items[c];
              const display = isJavaChar(cell) ? cell.ch : typeof cell === 'boolean' ? cell : typeof cell === 'number' ? cell : toJavaString(cell);
              rowVals.push(display);
              if (display === 'Q') {
                hasQueens = true;
                cellStates[`${r},${c}`] = 'queen';
              } else if (display === true && (name.toLowerCase().includes('board') || name.toLowerCase().includes('queen'))) {
                hasQueens = true;
                cellStates[`${r},${c}`] = 'queen';
              } else if (display === true || display === 'V' || display === '*') {
                cellStates[`${r},${c}`] = 'visited';
              } else if (display === '#' || display === -1) {
                cellStates[`${r},${c}`] = 'blocked';
              }
            }
            rows.push(rowVals);
          }

          const mod = recentGridCells.get(val);
          let currentCell: [number, number] | undefined;
          if (mod) {
            cellStates[`${mod.r},${mod.c}`] = mod.state;
            currentCell = [mod.r, mod.c];
          }

          const isChessboard =
            hasQueens || name.toLowerCase().includes('board') || name.toLowerCase().includes('queen');
          const isSudoku = rows.length === 9 && rows[0]?.length === 9 && (name.toLowerCase().includes('board') || name.toLowerCase().includes('sudoku') || name.toLowerCase().includes('grid'));

          // Detect Graph Adjacency Matrix (square matrix named graph/adj/g with 0/1 entries)
          const lowerName = name.toLowerCase();
          const isGraphNamed = lowerName === 'graph' || lowerName === 'adj' || lowerName === 'g' || lowerName === 'edges';
          const isSquareBinary =
            rows.length >= 2 &&
            rows.length <= 12 &&
            rows.every((r) => r.length === rows.length && r.every((v) => v === 0 || v === 1));

          if (isGraphNamed && isSquareBinary) {
            const n = rows.length;
            const gNodes: GraphNodeSnapshot[] = [];
            for (let idx = 0; idx < n; idx++) {
              const colorId = colorsArr && typeof colorsArr[idx] === 'number' ? (colorsArr[idx] as number) : undefined;
              const visited = visArr ? Boolean(visArr[idx]) : undefined;
              gNodes.push({
                id: idx,
                label: String(idx),
                colorId,
                visited,
                active: activeVertex === idx,
              });
            }
            const gEdges: GraphEdgeSnapshot[] = [];
            let symmetric = true;
            for (let r = 0; r < n && symmetric; r++) {
              for (let c = r + 1; c < n; c++) {
                if (rows[r][c] !== rows[c][r]) {
                  symmetric = false;
                  break;
                }
              }
            }
            for (let r = 0; r < n; r++) {
              const startC = symmetric ? r + 1 : 0;
              for (let c = startC; c < n; c++) {
                if (rows[r][c] === 1) {
                  gEdges.push({ from: r, to: c, directed: !symmetric });
                }
              }
            }
            graphs.push({ name, nodes: gNodes, edges: gEdges });
          }

          grids.push({
            name,
            rows,
            cellStates,
            isChessboard: isChessboard && !isSudoku,
            isSudoku,
            currentCell,
          });
        } else {
          // 1D array
          const values = val.items.map((it) =>
            isJavaChar(it) ? it.ch : typeof it === 'number' ? it : toJavaString(it)
          );
          const highlights: Record<number, ArrayCellState> = {};
          const mod = recentArrayMods.get(val);
          if (mod && mod.idx >= 0 && mod.idx < values.length) {
            highlights[mod.idx] = mod.state;
          }
          const arrPointers: Record<string, number> = {};
          for (const [pName, pIdx] of Object.entries(pointers)) {
            if (pIdx >= 0 && pIdx < values.length) {
              arrPointers[pName] = pIdx;
            }
          }
          arrays.push({ name, values, highlights, pointers: arrPointers });

          // Also expose memo array as MemoTable if named dp/memo
          if (name.toLowerCase().includes('dp') || name.toLowerCase().includes('memo')) {
            const entries: Array<{ key: string; value: string }> = [];
            for (let idx = 0; idx < Math.min(values.length, 30); idx++) {
              const v = values[idx];
              if (v !== -1 && v !== 0 && v !== 'null') {
                entries.push({ key: String(idx), value: String(v) });
              }
            }
            if (entries.length > 0) {
              memoTables.push({ name, entries });
            }
          }
        }
      } else if (isJavaObjectKind<JavaList>(val, 'list')) {
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);
        // Check if Adjacency List (List<List<Integer>> named adj/graph/g)
        const lowerName = name.toLowerCase();
        const isAdjList =
          (lowerName === 'adj' || lowerName === 'graph' || lowerName === 'g') &&
          val.items.length >= 2 &&
          val.items.length <= 15 &&
          val.items.every((item) => isJavaObjectKind<JavaList>(item, 'list'));
        if (isAdjList) {
          const gNodes: GraphNodeSnapshot[] = [];
          const gEdges: GraphEdgeSnapshot[] = [];
          for (let u = 0; u < val.items.length; u++) {
            const colorId = colorsArr && typeof colorsArr[u] === 'number' ? (colorsArr[u] as number) : undefined;
            const visited = visArr ? Boolean(visArr[u]) : undefined;
            gNodes.push({ id: u, label: String(u), colorId, visited, active: activeVertex === u });
            const nbrs = val.items[u] as JavaList;
            for (const v of nbrs.items) {
              if (typeof v === 'number') {
                gEdges.push({ from: u, to: v, directed: true });
              }
            }
          }
          graphs.push({ name, nodes: gNodes, edges: gEdges });
        } else {
          const label = val.subtype === 'LinkedList' ? `${name} (LinkedList)` : `${name} (ArrayList)`;
          lists.push({ name: label, items: val.items.map((x) => formatDisplayVal(x, 24)) });
        }
      } else if (isJavaObjectKind<JavaQueue>(val, 'queue')) {
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);
        const qLabel =
          val.subtype === 'PriorityQueue'
            ? `${name} (PriorityQueue${val.reverseOrder ? ' Max-Heap' : ' Min-Heap'})`
            : `${name} (${val.subtype ?? 'ArrayDeque'})`;
        lists.push({ name: qLabel, items: val.items.map((x) => formatDisplayVal(x, 24)) });
      } else if (isJavaObjectKind<JavaStack>(val, 'stack')) {
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);
        lists.push({ name: `${name} (Stack)`, items: val.items.map((x) => formatDisplayVal(x, 24)) });
      } else if (isJavaObjectKind<JavaSet>(val, 'set')) {
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);
        lists.push({
          name: `${name} (${val.subtype ?? 'HashSet'})`,
          items: Array.from(val.items.values()).map((x) => formatDisplayVal(x, 24)),
        });
      } else if (isJavaObjectKind<JavaStringBuilder>(val, 'sb')) {
        stringBuilders.push({
          varName: name,
          addressLabel: `@SB_${val.id}`,
          text: val.text,
          length: val.text.length,
          capacity: val.capacity,
          lastOp: val.lastOp,
        });
      } else if (typeof val === 'string' || isJavaObjectKind<JavaHeapString>(val, 'heapString')) {
        const isHeap = isJavaObjectKind<JavaHeapString>(val, 'heapString');
        const strVal = isHeap ? val.value : val;
        const trackKey = `${activeFrame?.frameId ?? 'global'}:${name}`;
        const prev = varLastStringValue.get(trackKey);
        const addressLabel = isHeap ? `@HP_${val.id}` : getPoolAddress(strVal);
        strings.push({
          varName: name,
          value: strVal,
          addressLabel,
          location: isHeap ? 'heap' : 'pool',
          reassignedFrom: prev !== undefined && prev !== strVal ? prev : undefined,
        });
        varLastStringValue.set(trackKey, strVal);
      } else if (isJavaObjectKind<JavaMap>(val, 'map')) {
        if (seenObjects.has(val)) continue;
        seenObjects.add(val);
        const entries: Array<{ key: string; value: string }> = [];
        val.entries.forEach(({ rawKey, val: mv }) => {
          entries.push({ key: formatDisplayVal(rawKey, 16), value: formatDisplayVal(mv, 16) });
        });
        memoTables.push({ name: `${name} (${val.subtype ?? 'HashMap'})`, entries });
      } else if (isJavaObjectKind<JavaObject>(val, 'object')) {
        const bt = !seenObjects.has(val) ? extractBinaryTree(val, name, activeObjIds) : null;
        if (bt && bt.snapshot.root) {
          binaryTrees.push(bt.snapshot);
          for (const id of bt.visitedIds) visualizedDsNodeIds.add(id);
        }
        seenObjects.add(val);
      }
    }

    // Collect all live JavaObject heap instances across all stack frames & static fields (plus 1-hop nested objects)
    const objRefsMap = new Map<number, { obj: JavaObject; refs: string[] }>();
    const registerObjRef = (obj: JavaObject, refLabel: string, depth = 0) => {
      let rec = objRefsMap.get(obj.id);
      if (!rec) {
        rec = { obj, refs: [] };
        objRefsMap.set(obj.id, rec);
      }
      if (refLabel && !rec.refs.includes(refLabel)) {
        rec.refs.push(refLabel);
      }
      if (depth < 1) {
        for (const [fn, fv] of Object.entries(obj.fields)) {
          if (isJavaObjectKind<JavaObject>(fv, 'object')) {
            registerObjRef(fv, `${obj.className}#${obj.id}.${fn}`, depth + 1);
          }
        }
      }
    };

    for (const f of frames) {
      if (f.thisObj) registerObjRef(f.thisObj, f === activeFrame ? 'this' : `${f.methodName}.this`);
      for (const [k, entry] of Object.entries(f.args)) {
        if (isJavaObjectKind<JavaObject>(entry.val, 'object')) {
          registerObjRef(entry.val, f === activeFrame ? k : `${f.methodName}.${k}`);
        }
      }
      for (const sc of f.scopes) {
        for (const [k, entry] of Object.entries(sc.vars)) {
          if (isJavaObjectKind<JavaObject>(entry.val, 'object')) {
            registerObjRef(entry.val, f === activeFrame ? k : `${f.methodName}.${k}`);
          }
        }
      }
    }
    for (const [clsN, sf] of Object.entries(staticFields)) {
      for (const [k, entry] of Object.entries(sf)) {
        if (isJavaObjectKind<JavaObject>(entry.val, 'object')) {
          registerObjRef(entry.val, `${clsN}.${k}`);
        }
      }
    }

    // Omit standard linked-list/tree nodes if the dedicated BinaryTree/LinkedList renderer already handles plain `Node` unless custom OOP fields exist
    for (const { obj, refs } of objRefsMap.values()) {
      const isPlainDsNode =
        visualizedDsNodeIds.has(obj.id) &&
        Object.keys(obj.fields).every((fn) => DS_NODE_FIELDS.has(fn));
      if (isPlainDsNode) continue;
      const chain = getInheritanceChain(obj.className);
      heapObjects.push({
        id: obj.id,
        label: `${obj.className}#${obj.id}`,
        className: obj.className,
        inheritanceChain: chain,
        fields: Object.entries(obj.fields).map(([fn, fv]) => ({
          name: fn,
          value: formatDisplayVal(fv, 28),
          isRef: isJavaObjectKind<JavaObject>(fv, 'object'),
        })),
        referencedBy: refs,
        isActiveThis: activeFrame?.thisObj?.id === obj.id,
      });
    }

    return {
      arrays,
      grids,
      lists,
      linkedLists,
      binaryTrees,
      graphs,
      memoTables,
      strings,
      stringBuilders,
      heapObjects,
      classHierarchy,
      pointers: Object.keys(pointers).length > 0 ? pointers : undefined,
    };
  }

  function recordStep(
    line: number,
    highlightType: LineHighlightType,
    explanation: string,
    returnFlight?: ReturnFlightEvent
  ) {
    if (options.mode !== 'visual') {
      stepCounter++;
      if (stepCounter > maxSteps) throw new StepLimitSignal();
      return;
    }
    if (steps.length >= maxSteps) {
      throw new StepLimitSignal();
    }
    const activeFrame = frames[frames.length - 1];
    steps.push({
      stepIndex: steps.length,
      line,
      highlightType,
      inlineVars: buildInlineVars(activeFrame),
      callStack: snapshotCallStack(),
      treeNodes: cloneTreeNodes(),
      rootNodeId,
      activeNodeId: activeFrame?.treeNodeId,
      dataStructures: extractDataStructures(),
      consoleOutput,
      explanation,
      returnFlight,
      metrics: {
        totalCalls,
        maxDepth: maxDepthReached,
        baseCasesHit,
      },
    });
  }

  function findStaticFieldInHierarchy(
    className: string,
    fieldName: string,
    checkAccessLine?: number
  ): { val: JavaVal; type: string } | undefined {
    const callerCls = getActiveCallerClass();
    const resolved = resolveClassForClass(className, callerCls, checkAccessLine ?? 1, false);
    const startKey = resolved ? (resolved.fqn ?? resolved.name) : className;
    const chain = getInheritanceChain(startKey);
    for (const cName of chain) {
      if (staticFields[cName] && Object.prototype.hasOwnProperty.call(staticFields[cName], fieldName)) {
        if (checkAccessLine !== undefined) {
          const declCls = program.classes[cName];
          const fDef = declCls?.fields.find((f) => f.isStatic && f.name === fieldName);
          if (declCls && fDef) {
            checkMemberAccess(declCls, fDef.access, callerCls, `${declCls.name}.${fieldName}`, checkAccessLine);
          }
        }
        return staticFields[cName][fieldName];
      }
    }
    for (const iface of collectInterfaces(startKey)) {
      if (staticFields[iface] && Object.prototype.hasOwnProperty.call(staticFields[iface], fieldName)) {
        return staticFields[iface][fieldName];
      }
    }
    return undefined;
  }

  function findInstanceFieldDecl(classKey: string, fieldName: string) {
    const chain = getInheritanceChain(classKey);
    for (const cName of chain) {
      const declCls = program.classes[cName];
      if (!declCls) continue;
      const fDef = declCls.fields.find((f) => !f.isStatic && f.name === fieldName);
      if (fDef) return { cls: declCls, field: fDef };
    }
    return undefined;
  }

  function findVarCell(frame: RuntimeFrame, name: string): { val: JavaVal; type: string } | undefined {
    for (let i = frame.scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(frame.scopes[i].vars, name)) return frame.scopes[i].vars[name];
    }
    if (Object.prototype.hasOwnProperty.call(frame.args, name)) return frame.args[name];
    if (frame.thisObj) {
      let curObj: JavaObject | undefined = frame.thisObj;
      while (curObj) {
        if (Object.prototype.hasOwnProperty.call(curObj.fields, name)) {
          return { val: curObj.fields[name], type: 'Object' };
        }
        curObj = enclosingOuterObjects.get(curObj);
      }
      const cap = anonCapturedVars.get(frame.thisObj);
      if (cap && Object.prototype.hasOwnProperty.call(cap, name)) return cap[name];
    }
    const hierStatic = findStaticFieldInHierarchy(frame.className, name);
    if (hierStatic) return hierStatic;
    if (program.mainClassName) {
      const mainStatic = staticFields[program.mainClassName];
      if (mainStatic && Object.prototype.hasOwnProperty.call(mainStatic, name)) return mainStatic[name];
    }
    return undefined;
  }

  function setVar(frame: RuntimeFrame, name: string, val: JavaVal) {
    for (let i = frame.scopes.length - 1; i >= 0; i--) {
      if (name in frame.scopes[i].vars) {
        frame.scopes[i].vars[name].val = coerceByType(frame.scopes[i].vars[name].type, val);
        return;
      }
    }
    if (name in frame.args) {
      frame.args[name].val = coerceByType(frame.args[name].type, val);
      return;
    }
    if (frame.thisObj) {
      let curObj: JavaObject | undefined = frame.thisObj;
      while (curObj) {
        if (Object.prototype.hasOwnProperty.call(curObj.fields, name)) {
          curObj.fields[name] = val;
          return;
        }
        curObj = enclosingOuterObjects.get(curObj);
      }
    }
    const clsStatic = staticFields[frame.className] ?? (program.mainClassName ? staticFields[program.mainClassName] : undefined);
    if (clsStatic && name in clsStatic) {
      clsStatic[name].val = coerceByType(clsStatic[name].type, val);
      return;
    }
    throw new RuntimeErrorSignal(
      frame.currentLine,
      `Compile/Runtime Error: cannot find symbol — variable "${name}" is not declared.`,
      program.classes[frame.className]?.sourceFile
    );
  }

  function coerceByType(typeStr: string, val: JavaVal): JavaVal {
    const t = typeStr.trim();
    if (t === 'int' || t === 'long' || t === 'short' || t === 'byte') {
      if (typeof val === 'number') return Math.trunc(val);
      if (isJavaChar(val)) return val.code;
    }
    if (t === 'char') {
      if (typeof val === 'number') return makeChar(val);
      if (isJavaChar(val)) return val;
    }
    return val;
  }

  function instantiateArrayFromInit(expr: ExprIR, elemType: string, frame: RuntimeFrame): JavaArray {
    if (expr.kind !== 'arrayInit') return { __kind: 'array', elementType: elemType, items: [] };
    const items = expr.elements.map((el) => {
      if (el.kind === 'arrayInit') {
        return instantiateArrayFromInit(el, elemType.replace(/\[\]$/, ''), frame);
      }
      return coerceByType(elemType, evalExpr(el, frame));
    });
    return { __kind: 'array', elementType: elemType, items };
  }

  function ensureSbCapacity(sb: JavaStringBuilder, newLen: number) {
    if (newLen > sb.capacity) {
      sb.capacity = Math.max(newLen, sb.capacity * 2 + 2);
    }
  }

  function scoreArgMatch(paramType: string, val: JavaVal): number {
    const clean = paramType.replace(/<.*>$/, '').trim();
    if (val === null || val === undefined) {
      if (clean === 'int' || clean === 'long' || clean === 'short' || clean === 'byte' || clean === 'double' || clean === 'float' || clean === 'boolean' || clean === 'char') {
        return -Infinity;
      }
      return 50;
    }

    if (clean === 'String' || clean === 'CharSequence') {
      return typeof val === 'string' || isJavaObjectKind<JavaHeapString>(val, 'heapString') ? 105 : -Infinity;
    }
    if (clean === 'StringBuilder') {
      return isJavaObjectKind<JavaStringBuilder>(val, 'sb') ? 105 : -Infinity;
    }
    if (clean === 'char' || clean === 'Character') {
      return isJavaChar(val) ? 105 : -Infinity;
    }
    if (clean === 'boolean' || clean === 'Boolean') {
      return typeof val === 'boolean' ? 105 : -Infinity;
    }
    if (clean === 'int' || clean === 'Integer' || clean === 'short' || clean === 'byte') {
      if (typeof val === 'number') return Number.isInteger(val) ? 104 : 70;
      if (isJavaChar(val)) return 60; // widening char -> int
      return -Infinity;
    }
    if (clean === 'long' || clean === 'Long') {
      if (typeof val === 'number') return Number.isInteger(val) ? 102 : 70;
      if (isJavaChar(val)) return 55;
      return -Infinity;
    }
    if (clean === 'double' || clean === 'Double' || clean === 'float' || clean === 'Float') {
      if (typeof val === 'number') return Number.isInteger(val) ? 85 : 104;
      if (isJavaChar(val)) return 50;
      return -Infinity;
    }
    if (clean.endsWith('[]')) {
      if (!isJavaObjectKind<JavaArray>(val, 'array')) return -Infinity;
      const expectedDims = (clean.match(/\[\]/g) ?? []).length;
      let cur: JavaVal = val;
      let actualDims = 0;
      while (isJavaObjectKind<JavaArray>(cur, 'array')) {
        actualDims++;
        cur = cur.items[0];
      }
      if (actualDims === expectedDims || val.items.length === 0) return 100;
      return 60;
    }
    if (clean === 'List' || clean === 'ArrayList' || clean === 'LinkedList') {
      return isJavaObjectKind<JavaList>(val, 'list') ? 100 : -Infinity;
    }
    if (clean === 'Map' || clean === 'HashMap' || clean === 'LinkedHashMap' || clean === 'TreeMap') {
      return isJavaObjectKind<JavaMap>(val, 'map') ? 100 : -Infinity;
    }
    if (clean === 'Set' || clean === 'HashSet' || clean === 'LinkedHashSet' || clean === 'TreeSet') {
      return isJavaObjectKind<JavaSet>(val, 'set') ? 100 : -Infinity;
    }
    if (clean === 'Queue' || clean === 'Deque' || clean === 'ArrayDeque' || clean === 'PriorityQueue') {
      return isJavaObjectKind<JavaQueue>(val, 'queue') ? 100 : -Infinity;
    }
    if (clean === 'Stack') {
      return isJavaObjectKind<JavaStack>(val, 'stack') ? 100 : -Infinity;
    }
    if (clean === 'Object') {
      return 20;
    }
    if (isJavaObjectKind<JavaObject>(val, 'object')) {
      if (val.className === clean) return 105;
      const chain = getInheritanceChain(val.className);
      const dist = chain.indexOf(clean);
      if (dist !== -1) return Math.max(60, 100 - dist * 10);
      if (collectInterfaces(val.className).has(clean)) return 80;
      return -Infinity;
    }
    return -Infinity;
  }

  function scoreOverload(params: Array<{ type: string }>, argVals: JavaVal[]): number {
    if (params.length !== argVals.length) return -Infinity;
    let total = 0;
    for (let i = 0; i < params.length; i++) {
      const s = scoreArgMatch(params[i].type, argVals[i]);
      if (s === -Infinity) return -Infinity;
      total += s;
    }
    return total;
  }

  function bindParamsToFrame(
    params: Array<{ name: string; type: string; isVarargs?: boolean }>,
    argVals: JavaVal[],
    targetArgs: Record<string, { val: JavaVal; type: string }>
  ) {
    params.forEach((p, idx) => {
      if (p.isVarargs) {
        const passed = argVals[idx];
        if (argVals.length === params.length && isJavaObjectKind<JavaArray>(passed, 'array')) {
          targetArgs[p.name] = { val: passed, type: p.type };
        } else {
          const elemType = p.type.replace(/\[\]$/, '');
          const items = argVals.slice(idx).map((v) => coerceByType(elemType, v));
          targetArgs[p.name] = { val: { __kind: 'array', elementType: elemType, items } as JavaArray, type: p.type };
        }
      } else {
        targetArgs[p.name] = {
          val: coerceByType(p.type, argVals[idx] ?? defaultValueForType(p.type)),
          type: p.type,
        };
      }
    });
  }

  function runConstructor(
    clsName: string,
    obj: JavaObject,
    argVals: JavaVal[],
    callLine: number,
    callerForAccess?: ClassIR
  ) {
    const cls = resolveClassForClass(clsName, callerForAccess ?? getActiveCallerClass(), callLine, false);
    if (!cls) return;
    const canonicalClsKey = cls.fqn ?? cls.name;
    let ctor = cls.constructors[0];
    if (cls.constructors.length > 0) {
      let bestScore = -Infinity;
      let bestCtor: typeof ctor | undefined;
      for (const c of cls.constructors) {
        const sc = scoreOverload(c.params, argVals);
        if (sc > bestScore) {
          bestScore = sc;
          bestCtor = c;
        }
      }
      ctor =
        bestCtor ??
        cls.constructors.find((c) => c.params.length === argVals.length) ??
        cls.constructors[0];
    }
    if (!ctor) {
      if (callerForAccess && program.isProjectMode) {
        checkClassAccess(cls, callerForAccess, callLine);
      }
      // No explicit constructor in child -> implicitly invoke parent no-arg constructor if present
      if (cls.superClass) {
        runConstructor(cls.superClass, obj, [], callLine, cls);
      }
      return;
    }

    if (callerForAccess) {
      checkMemberAccess(cls, ctor.access, callerForAccess, `${cls.name}()`, callLine);
    }

    const parentFrame = frames[frames.length - 1];
    const ctorFrame: RuntimeFrame = {
      frameId: `f${nextFrameId++}`,
      methodName: `${cls.name}()`,
      className: canonicalClsKey,
      thisObj: obj,
      args: {},
      scopes: [{ vars: {} }],
      currentLine: ctor.line,
      status: 'ACTIVE',
      depth: frames.length,
      parentFrameId: parentFrame?.frameId,
      hasCalledChildInBlock: false,
    };
    bindParamsToFrame(ctor.params, argVals, ctorFrame.args);

    frames.push(ctorFrame);
    recordStep(
      ctor.line,
      'executing',
      `Line ${ctor.line}: Constructing ${obj.className}#${obj.id} via constructor ${cls.name}(...).`
    );

    try {
      // Handle explicit super(...) / this(...) or implicit super()
      if (ctor.explicitCall) {
        const expArgs = ctor.explicitCall.args.map((a) => evalExpr(a, ctorFrame));
        if (ctor.explicitCall.kind === 'super' && cls.superClass) {
          runConstructor(cls.superClass, obj, expArgs, ctor.explicitCall.line, cls);
        } else if (ctor.explicitCall.kind === 'this') {
          runConstructor(canonicalClsKey, obj, expArgs, ctor.explicitCall.line, cls);
        }
      } else if (cls.superClass) {
        runConstructor(cls.superClass, obj, [], ctor.line, cls);
      }

      for (const s of ctor.body) {
        execStmt(s, ctorFrame);
      }
    } catch (sig) {
      if (!(sig instanceof ReturnSignal)) throw sig;
    } finally {
      frames.pop();
    }
  }

  function invokeLambda(lam: JavaLambda, argVals: JavaVal[], callLine: number): JavaVal {
    const parentFrame = frames[frames.length - 1];
    const lamFrame: RuntimeFrame = {
      frameId: `f${nextFrameId++}`,
      methodName: 'lambda',
      className: lam.capturedClassName,
      thisObj: lam.capturedThis,
      args: {},
      scopes: [{ vars: { ...lam.capturedVars } }],
      currentLine: callLine,
      status: 'ACTIVE',
      depth: frames.length,
      parentFrameId: parentFrame?.frameId,
      hasCalledChildInBlock: false,
    };
    bindParamsToFrame(lam.params, argVals, lamFrame.args);
    frames.push(lamFrame);
    try {
      if (lam.exprBody) {
        return evalExpr(lam.exprBody as ExprIR, lamFrame);
      }
      if (lam.blockBody) {
        for (const s of lam.blockBody as StmtIR[]) {
          execStmt(s, lamFrame);
        }
      }
      return undefined;
    } catch (sig) {
      if (sig instanceof ReturnSignal) return sig.value;
      throw sig;
    } finally {
      frames.pop();
    }
  }

  function instantiateObject(
    className: string,
    argVals: JavaVal[],
    frame: RuntimeFrame,
    anonBase?: string,
    outerObj?: JavaObject
  ): JavaVal {
    const cleanName = className.replace(/<.*>$/, '');
    const callerCls = program.classes[frame.className];
    const hasExplicitJavaUtil = cleanName.startsWith('java.util.') || cleanName.startsWith('java.lang.') || cleanName.startsWith('java.io.');
    const simpleClean = hasExplicitJavaUtil ? cleanName.split('.').pop()! : cleanName;
    const userClsMatch =
      !hasExplicitJavaUtil && !outerObj
        ? resolveClassForClass(cleanName, callerCls, frame.currentLine, false)
        : undefined;

    if (!userClsMatch) {
      if (simpleClean === 'ArrayList' || simpleClean === 'List' || simpleClean === 'LinkedList') {
        const subtype = simpleClean === 'LinkedList' ? 'LinkedList' : 'ArrayList';
        if (argVals.length === 1 && isJavaObjectKind<JavaList>(argVals[0], 'list')) {
          return { __kind: 'list', subtype, items: [...argVals[0].items] };
        }
        return { __kind: 'list', subtype, items: [] };
      }
      if (simpleClean === 'ArrayDeque' || simpleClean === 'Deque' || simpleClean === 'Queue') {
        return { __kind: 'queue', subtype: 'ArrayDeque', items: [] };
      }
      if (simpleClean === 'PriorityQueue') {
        const isRev = argVals.some((a) => a === '__REVERSE_ORDER__');
        const cmp = argVals.find((a) => isJavaObjectKind<JavaLambda>(a, 'lambda')) as JavaLambda | undefined;
        return { __kind: 'queue', subtype: 'PriorityQueue', reverseOrder: isRev, comparator: cmp, items: [] };
      }
      if (simpleClean === 'StringBuilder') {
        const initText = argVals[0] !== undefined && typeof argVals[0] !== 'number' ? toJavaString(argVals[0]) : '';
        const initCap = typeof argVals[0] === 'number' ? Math.max(1, argVals[0]) : initText.length + 16;
        return { __kind: 'sb', id: nextObjId++, text: initText, capacity: initCap, lastOp: 'new StringBuilder()' };
      }
      if (simpleClean === 'HashMap' || simpleClean === 'Map' || simpleClean === 'LinkedHashMap' || simpleClean === 'TreeMap') {
        const subtype =
          simpleClean === 'TreeMap' ? 'TreeMap' : simpleClean === 'LinkedHashMap' ? 'LinkedHashMap' : 'HashMap';
        return { __kind: 'map', subtype, entries: new Map() };
      }
      if (simpleClean === 'HashSet' || simpleClean === 'Set' || simpleClean === 'LinkedHashSet' || simpleClean === 'TreeSet') {
        const subtype =
          simpleClean === 'TreeSet' ? 'TreeSet' : simpleClean === 'LinkedHashSet' ? 'LinkedHashSet' : 'HashSet';
        return { __kind: 'set', subtype, items: new Map() };
      }
      if (simpleClean === 'Stack') {
        return { __kind: 'stack', items: [] };
      }
      if (simpleClean === 'Scanner') {
        const raw = typeof argVals[0] === 'string' && argVals[0] !== '__SYSTEM_IN__' ? argVals[0] : (options.stdinInput ?? '');
        return { __kind: 'scanner', rawText: raw, pos: 0 } as JavaScanner;
      }
      if (simpleClean === 'BufferedReader' || simpleClean === 'InputStreamReader') {
        const lines = (options.stdinInput ?? '').split(/\r?\n/);
        return { __kind: 'reader', lines, lineIdx: 0 } as JavaBufferedReader;
      }
      if (simpleClean === 'String') {
        return {
          __kind: 'heapString',
          id: nextObjId++,
          value: argVals[0] !== undefined ? toJavaString(argVals[0]) : '',
        } as JavaHeapString;
      }

      if (
        simpleClean === 'Exception' ||
        simpleClean === 'RuntimeException' ||
        simpleClean === 'IllegalArgumentException' ||
        simpleClean === 'ArithmeticException' ||
        simpleClean === 'NullPointerException' ||
        simpleClean === 'IndexOutOfBoundsException'
      ) {
        return {
          __kind: 'object',
          className: simpleClean,
          id: nextObjId++,
          fields: { message: argVals[0] !== undefined ? toJavaString(argVals[0]) : '' },
        };
      }
    }

    let cls: ClassIR | undefined;
    if (outerObj) {
      const outerCls = program.classes[outerObj.className];
      const innerSimple = cleanName.includes('.') ? cleanName.split('.').pop()! : cleanName;
      cls = outerCls?.innerClasses[innerSimple] ?? resolveClassForClass(cleanName, callerCls, frame.currentLine, true);
      if (cls && callerCls && program.isProjectMode) checkClassAccess(cls, callerCls, frame.currentLine);
    } else {
      cls = resolveClassForClass(cleanName, callerCls, frame.currentLine, true);
    }
    if (!cls) {
      return { __kind: 'object', className: cleanName, id: nextObjId++, fields: {} };
    }
    const canonicalName = cls.fqn ?? cls.name;
    const obj: JavaObject = { __kind: 'object', className: canonicalName, id: nextObjId++, fields: {} };

    // Link enclosing outer object when created via `outer.new Inner()` or from an enclosing instance method
    if (outerObj) {
      enclosingOuterObjects.set(obj, outerObj);
    } else if (frame.thisObj) {
      const outerCls = program.classes[frame.thisObj.className];
      const simpleInner = cleanName.includes('.') ? cleanName.split('.').pop()! : cleanName;
      if (outerCls && Object.prototype.hasOwnProperty.call(outerCls.innerClasses, simpleInner)) {
        enclosingOuterObjects.set(obj, frame.thisObj);
      }
    }

    // Fix anonymous class parent vs interface distinction once base class/interface table is populated
    if (anonBase) {
      const baseCls = resolveClassForClass(anonBase, callerCls, frame.currentLine, false);
      const baseKey = baseCls ? (baseCls.fqn ?? baseCls.name) : anonBase;
      if (baseCls?.isInterface) {
        cls.superClass = undefined;
        cls.interfaces = [baseKey];
      } else {
        cls.superClass = baseKey;
        cls.interfaces = [];
      }
      // Capture enclosing local variables & args so anonymous classes can reference them
      const cap: Record<string, { val: JavaVal; type: string }> = {};
      for (const [k, entry] of Object.entries(frame.args)) cap[k] = { ...entry };
      for (const sc of frame.scopes) {
        for (const [k, entry] of Object.entries(sc.vars)) cap[k] = { ...entry };
      }
      anonCapturedVars.set(obj, cap);
    }

    // Initialize non-static fields from top ancestor class down to concrete subclass (preserving shadowed parent values)
    const chain = getInheritanceChain(canonicalName).reverse();
    const superMap = new Map<string, JavaVal>();
    for (const cName of chain) {
      const ancestor = program.classes[cName];
      if (!ancestor) continue;
      const initFrame: RuntimeFrame = {
        frameId: frame.frameId,
        methodName: '<init>',
        className: cName,
        thisObj: obj,
        args: {},
        scopes: [{ vars: {} }],
        currentLine: frame.currentLine,
        status: 'ACTIVE',
        depth: frame.depth,
        hasCalledChildInBlock: false,
      };
      frames.push(initFrame);
      try {
        for (const f of ancestor.fields) {
          if (!f.isStatic) {
            const fVal = f.initializer ? evalExpr(f.initializer, initFrame) : defaultValueForType(f.type);
            if (f.name in obj.fields && cName !== canonicalName) {
              superMap.set(`${cName}.${f.name}`, fVal);
            } else if (f.name in obj.fields) {
              for (const prevCls of chain) {
                if (prevCls === cName) break;
                if (program.classes[prevCls]?.fields.some((pf) => !pf.isStatic && pf.name === f.name) && !superMap.has(`${prevCls}.${f.name}`)) {
                  superMap.set(`${prevCls}.${f.name}`, obj.fields[f.name]);
                }
              }
            }
            obj.fields[f.name] = fVal;
          }
        }
      } finally {
        frames.pop();
      }
    }
    if (superMap.size > 0) shadowedSuperFields.set(obj, superMap);

    if (anonBase && cls.constructors.length === 0 && cls.superClass) {
      runConstructor(cls.superClass, obj, argVals, frame.currentLine, callerCls);
    } else {
      runConstructor(canonicalName, obj, argVals, frame.currentLine, callerCls);
    }
    return obj;
  }

  function resolveUserMethod(
    className: string,
    methodName: string,
    argVals: JavaVal[],
    allowMainFallback = false
  ): { cls: ClassIR; method: MethodIR } | undefined {
    const chain = getInheritanceChain(className);
    let bestCandidate: { cls: ClassIR; method: MethodIR } | undefined;
    let bestScore = -Infinity;
    let firstArityFallback: { cls: ClassIR; method: MethodIR } | undefined;
    let firstAnyFallback: { cls: ClassIR; method: MethodIR } | undefined;

    for (let depthIdx = 0; depthIdx < chain.length; depthIdx++) {
      const cls = program.classes[chain[depthIdx]];
      if (!cls) continue;
      const candidates = Object.prototype.hasOwnProperty.call(cls.methods, methodName)
        ? cls.methods[methodName]
        : undefined;
      if (candidates && candidates.length > 0) {
        const concrete = candidates.filter((m) => !m.isAbstract);
        const pool = concrete.length > 0 ? concrete : (cls.isInterface ? candidates : []);
        const specificityBonus = (chain.length - depthIdx) * 5;
        for (const m of pool) {
          if (!firstAnyFallback) firstAnyFallback = { cls, method: m };
          const hasVarargs = m.params.length > 0 && Boolean(m.params[m.params.length - 1].isVarargs);
          const arityMatches = hasVarargs ? argVals.length >= m.params.length - 1 : m.params.length === argVals.length;
          if (arityMatches) {
            if (!firstArityFallback) firstArityFallback = { cls, method: m };
            if (hasVarargs) {
              if (10 + specificityBonus > bestScore) {
                bestScore = 10 + specificityBonus;
                bestCandidate = { cls, method: m };
              }
            } else {
              const sc = scoreOverload(m.params, argVals);
              if (sc !== -Infinity && sc + specificityBonus > bestScore) {
                bestScore = sc + specificityBonus;
                bestCandidate = { cls, method: m };
              }
            }
          }
        }
      }
    }
    if (bestCandidate) return bestCandidate;

    // Check implemented interfaces (for default methods — ignore abstract/static declarations)
    for (const ifaceName of collectInterfaces(className)) {
      const iface = program.classes[ifaceName];
      const candidates = iface && Object.prototype.hasOwnProperty.call(iface.methods, methodName)
        ? iface.methods[methodName]
        : undefined;
      if (candidates && candidates.length > 0) {
        const concreteDefaults = candidates.filter((m) => !m.isAbstract && !m.isStatic);
        for (const m of concreteDefaults) {
          const hasVarargs = m.params.length > 0 && Boolean(m.params[m.params.length - 1].isVarargs);
          const arityMatches = hasVarargs ? argVals.length >= m.params.length - 1 : m.params.length === argVals.length;
          if (arityMatches) {
            const sc = hasVarargs ? 10 : scoreOverload(m.params, argVals);
            if (sc !== -Infinity && sc > bestScore) {
              bestScore = sc;
              bestCandidate = { cls: iface, method: m };
            }
          }
        }
        if (!firstArityFallback) {
          const exact = concreteDefaults.find((m) => m.params.length === argVals.length);
          if (exact) firstArityFallback = { cls: iface, method: exact };
        }
      }
    }
    if (bestCandidate) return bestCandidate;
    if (firstArityFallback) return firstArityFallback;

    if (allowMainFallback) {
      const mainCls = program.mainClassName ? program.classes[program.mainClassName] : undefined;
      const mainCands = mainCls && Object.prototype.hasOwnProperty.call(mainCls.methods, methodName)
        ? mainCls.methods[methodName]
        : undefined;
      if (mainCls && mainCands && mainCands.length > 0) {
        for (const m of mainCands) {
          if (m.params.length === argVals.length) {
            const sc = scoreOverload(m.params, argVals);
            if (sc !== -Infinity && sc > bestScore) {
              bestScore = sc;
              bestCandidate = { cls: mainCls, method: m };
            }
          }
        }
        if (bestCandidate) return bestCandidate;
        const exact = mainCands.find((m) => m.params.length === argVals.length);
        return { cls: mainCls, method: exact ?? mainCands[0] };
      }
    }
    return firstAnyFallback;
  }

  function callUserMethod(
    cls: ClassIR,
    method: MethodIR,
    argVals: JavaVal[],
    callLine: number,
    thisObj?: JavaObject,
    skipAccessCheck = false
  ): JavaVal {
    const parentFrame = frames[frames.length - 1];
    const isMain = method.name === 'main';
    const nextDepth = frames.length;

    if (!skipAccessCheck && !isMain && frames.length > 0) {
      checkMemberAccess(cls, method.access, getActiveCallerClass(), `${cls.name}.${method.name}()`, callLine);
    }

    if (nextDepth > maxDepthLimit) {
      const argsStr = argVals.map((v) => formatDisplayVal(v, 14)).join(', ');
      throw new StackOverflowSignal(method.name, argsStr);
    }

    totalCalls++;
    if (nextDepth + 1 > maxDepthReached) {
      maxDepthReached = nextDepth + 1;
    }

    const argsSummary = argVals.map((v) => formatDisplayVal(v, 16)).join(', ');
    const callLabel = `${method.name}(${argsSummary})`;

    // Manage recursion tree node (skip 'main' node so tree starts cleanly at recursive call)
    let treeNodeId: string | undefined;
    if (!isMain) {
      treeNodeId = `tn${nextTreeNodeId++}`;
      const parentTreeId = parentFrame?.treeNodeId;
      treeNodes[treeNodeId] = {
        id: treeNodeId,
        parentId: parentTreeId,
        label: callLabel,
        methodName: method.name,
        argsSummary,
        status: 'active',
        depth: parentTreeId ? (treeNodes[parentTreeId]?.depth ?? 0) + 1 : 0,
        lineCalledFrom: callLine,
        childrenIds: [],
      };
      if (parentTreeId && treeNodes[parentTreeId]) {
        treeNodes[parentTreeId].childrenIds.push(treeNodeId);
        treeNodes[parentTreeId].status = 'paused';
      }
      if (!rootNodeId) {
        rootNodeId = treeNodeId;
      }
    }

    if (parentFrame) {
      parentFrame.status = 'PAUSED';
      parentFrame.waitingAtLine = callLine;
      parentFrame.hasCalledChildInBlock = true;
      recordStep(
        callLine,
        'recursive-call',
        `Line ${callLine}: Calling ${callLabel}! Pausing ${parentFrame.methodName}(...) on the stack until ${callLabel} finishes.`
      );
    }

    const frame: RuntimeFrame = {
      frameId: `f${nextFrameId++}`,
      methodName: method.name,
      className: cls.fqn ?? cls.name,
      thisObj,
      args: {},
      scopes: [{ vars: {} }],
      currentLine: method.line,
      status: 'ACTIVE',
      depth: nextDepth,
      parentFrameId: parentFrame?.frameId,
      treeNodeId,
      hasCalledChildInBlock: false,
    };
    bindParamsToFrame(method.params, argVals, frame.args);

    frames.push(frame);
    if (!isMain) {
      recordStep(
        method.line,
        'executing',
        `Entered ${callLabel} — a new stack frame is pushed on top.`
      );
    }

    let returnVal: JavaVal = undefined;
    let returnLine = method.line;

    try {
      for (const s of method.body) {
        execStmt(s, frame);
      }
      // Implicit void return
      if (treeNodeId && treeNodes[treeNodeId]) {
        treeNodes[treeNodeId].status = 'completed';
        if (method.returnType === 'void') {
          treeNodes[treeNodeId].returnValue = 'void';
        }
      }
      if (!isMain && parentFrame) {
        frame.status = 'RETURNING';
        frame.returnValue = method.returnType === 'void' ? 'void' : formatDisplayVal(returnVal, 20);
        recordStep(
          frame.currentLine,
          'return',
          `${callLabel} finished and returns control to ${parentFrame.methodName}(...).`,
          {
            fromFrameId: frame.frameId,
            toFrameId: parentFrame.frameId,
            value: frame.returnValue,
            line: frame.currentLine,
          }
        );
      }
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        returnVal = sig.value;
        returnLine = frame.currentLine;
        const formattedRet = method.returnType === 'void' ? 'void' : formatDisplayVal(returnVal, 20);
        if (treeNodeId && treeNodes[treeNodeId]) {
          treeNodes[treeNodeId].status = 'completed';
          treeNodes[treeNodeId].returnValue = formattedRet;
        }
        frame.status = 'RETURNING';
        frame.returnValue = formattedRet;
        if (!isMain && parentFrame) {
          recordStep(
            returnLine,
            'return',
            `Line ${returnLine}: ${callLabel} is returning ${formattedRet} back to ${parentFrame.methodName}(...).`,
            {
              fromFrameId: frame.frameId,
              toFrameId: parentFrame.frameId,
              value: formattedRet,
              line: returnLine,
            }
          );
        } else if (!isMain && !parentFrame) {
          recordStep(
            returnLine,
            'return',
            `Line ${returnLine}: ${callLabel} returned final result ${formattedRet}.`
          );
        }
      } else {
        frames.pop();
        throw sig;
      }
    }

    frames.pop();
    if (parentFrame) {
      parentFrame.status = 'ACTIVE';
      parentFrame.waitingAtLine = undefined;
      if (parentFrame.treeNodeId && treeNodes[parentFrame.treeNodeId]) {
        treeNodes[parentFrame.treeNodeId].status = 'active';
      }
    }

    return returnVal === undefined && method.returnType !== 'void'
      ? defaultValueForType(method.returnType)
      : returnVal;
  }

  function throwJavaException(className: string, line: number, msg: string): never {
    throw new ThrownExceptionSignal(
      {
        __kind: 'object',
        className,
        id: nextObjId++,
        fields: { message: msg },
      },
      line
    );
  }

  function throwNpe(line: number, msg: string): never {
    throwJavaException('NullPointerException', line, msg);
  }

  function invokeMemberMethod(targetVal: JavaVal, name: string, argVals: JavaVal[], line: number): JavaVal {
    // Handle Java built-ins on String & HeapString (`new String(...)`)
    if (typeof targetVal === 'string' || isJavaObjectKind<JavaHeapString>(targetVal, 'heapString')) {
      const str = typeof targetVal === 'string' ? targetVal : targetVal.value;
      switch (name) {
        case 'length': return str.length;
        case 'charAt': return makeChar(str.charAt(toNumber(argVals[0])));
        case 'substring': {
          const s = toNumber(argVals[0]);
          const e = argVals.length > 1 ? toNumber(argVals[1]) : str.length;
          return str.substring(s, e);
        }
        case 'subSequence': {
          const s = toNumber(argVals[0]);
          const e = toNumber(argVals[1]);
          return str.substring(s, e);
        }
        case 'equals': return str === toJavaString(argVals[0]);
        case 'equalsIgnoreCase': return str.toLowerCase() === toJavaString(argVals[0]).toLowerCase();
        case 'compareTo': {
          const o = toJavaString(argVals[0]);
          return str < o ? -1 : str > o ? 1 : 0;
        }
        case 'concat': return str + toJavaString(argVals[0]);
        case 'repeat': return str.repeat(Math.max(0, toNumber(argVals[0])));
        case 'indexOf': return str.indexOf(toJavaString(argVals[0]), argVals[1] !== undefined ? toNumber(argVals[1]) : 0);
        case 'lastIndexOf': return str.lastIndexOf(toJavaString(argVals[0]));
        case 'contains': return str.includes(toJavaString(argVals[0]));
        case 'startsWith': return str.startsWith(toJavaString(argVals[0]), argVals[1] !== undefined ? toNumber(argVals[1]) : 0);
        case 'endsWith': return str.endsWith(toJavaString(argVals[0]));
        case 'isEmpty': return str.length === 0;
        case 'isBlank': return str.trim().length === 0;
        case 'trim':
        case 'strip': return str.trim();
        case 'toLowerCase': return str.toLowerCase();
        case 'toUpperCase': return str.toUpperCase();
        case 'replace': return str.split(toJavaString(argVals[0])).join(toJavaString(argVals[1]));
        case 'replaceAll': return str.replace(new RegExp(toJavaString(argVals[0]), 'g'), toJavaString(argVals[1]));
        case 'replaceFirst': return str.replace(new RegExp(toJavaString(argVals[0])), toJavaString(argVals[1]));
        case 'intern': return str;
        case 'toCharArray':
          return { __kind: 'array', elementType: 'char', items: str.split('').map((c) => makeChar(c)) };
        case 'split':
          return { __kind: 'array', elementType: 'String', items: str.split(toJavaString(argVals[0])) };
        case 'toString': return str;
      }
    }

    if (isJavaObjectKind<JavaStringBuilder>(targetVal, 'sb')) {
      switch (name) {
        case 'append': {
          const added = toJavaString(argVals[0]);
          targetVal.text += added;
          ensureSbCapacity(targetVal, targetVal.text.length);
          targetVal.lastOp = `append("${added.slice(0, 14)}")`;
          return targetVal;
        }
        case 'deleteCharAt': {
          const idx = toNumber(argVals[0]);
          targetVal.text = targetVal.text.slice(0, idx) + targetVal.text.slice(idx + 1);
          targetVal.lastOp = `deleteCharAt(${idx})`;
          return targetVal;
        }
        case 'delete': {
          const s = toNumber(argVals[0]);
          const e = toNumber(argVals[1]);
          targetVal.text = targetVal.text.slice(0, s) + targetVal.text.slice(e);
          targetVal.lastOp = `delete(${s}, ${e})`;
          return targetVal;
        }
        case 'setCharAt': {
          const idx = toNumber(argVals[0]);
          const ch = toJavaString(argVals[1])[0] ?? '';
          targetVal.text = targetVal.text.slice(0, idx) + ch + targetVal.text.slice(idx + 1);
          targetVal.lastOp = `setCharAt(${idx}, '${ch}')`;
          return undefined;
        }
        case 'insert': {
          const idx = toNumber(argVals[0]);
          const str = toJavaString(argVals[1]);
          targetVal.text = targetVal.text.slice(0, idx) + str + targetVal.text.slice(idx);
          ensureSbCapacity(targetVal, targetVal.text.length);
          targetVal.lastOp = `insert(${idx}, "${str.slice(0, 12)}")`;
          return targetVal;
        }
        case 'replace': {
          const s = toNumber(argVals[0]);
          const e = toNumber(argVals[1]);
          const str = toJavaString(argVals[2]);
          targetVal.text = targetVal.text.slice(0, s) + str + targetVal.text.slice(e);
          ensureSbCapacity(targetVal, targetVal.text.length);
          targetVal.lastOp = `replace(${s}, ${e}, "${str.slice(0, 10)}")`;
          return targetVal;
        }
        case 'charAt': return makeChar(targetVal.text.charAt(toNumber(argVals[0])));
        case 'length': return targetVal.text.length;
        case 'capacity': return targetVal.capacity;
        case 'setLength': {
          const len = toNumber(argVals[0]);
          targetVal.text = targetVal.text.slice(0, len);
          targetVal.lastOp = `setLength(${len})`;
          return undefined;
        }
        case 'reverse':
          targetVal.text = targetVal.text.split('').reverse().join('');
          targetVal.lastOp = 'reverse()';
          return targetVal;
        case 'toString': return targetVal.text;
        case 'substring': {
          const s = toNumber(argVals[0]);
          const e = argVals.length > 1 ? toNumber(argVals[1]) : targetVal.text.length;
          return targetVal.text.substring(s, e);
        }
      }
    }

    if (isJavaObjectKind<JavaList>(targetVal, 'list')) {
      switch (name) {
        case 'add':
          if (argVals.length === 2 && typeof argVals[0] === 'number') {
            targetVal.items.splice(argVals[0], 0, argVals[1]);
          } else {
            targetVal.items.push(argVals[0]);
          }
          return true;
        case 'addFirst': targetVal.items.unshift(argVals[0]); return undefined;
        case 'addLast': targetVal.items.push(argVals[0]); return undefined;
        case 'removeFirst':
        case 'pollFirst': return targetVal.items.shift() ?? null;
        case 'removeLast':
        case 'pollLast': return targetVal.items.pop() ?? null;
        case 'peekFirst': return targetVal.items[0] ?? null;
        case 'peekLast': return targetVal.items[targetVal.items.length - 1] ?? null;
        case 'addAll':
          if (isJavaObjectKind<JavaList>(argVals[0], 'list')) {
            targetVal.items.push(...argVals[0].items);
          }
          return true;
        case 'get': return targetVal.items[toNumber(argVals[0])];
        case 'set': {
          const idx = toNumber(argVals[0]);
          const old = targetVal.items[idx];
          targetVal.items[idx] = argVals[1];
          return old;
        }
        case 'remove': {
          if (typeof argVals[0] === 'number') {
            return targetVal.items.splice(argVals[0], 1)[0];
          }
          const idx = targetVal.items.findIndex((x) => deepEquals(x, argVals[0]));
          if (idx !== -1) {
            targetVal.items.splice(idx, 1);
            return true;
          }
          return false;
        }
        case 'size': return targetVal.items.length;
        case 'isEmpty': return targetVal.items.length === 0;
        case 'contains': return targetVal.items.some((x) => deepEquals(x, argVals[0]));
        case 'indexOf': return targetVal.items.findIndex((x) => deepEquals(x, argVals[0]));
        case 'clear': targetVal.items.length = 0; return undefined;
        case 'offer': targetVal.items.push(argVals[0]); return true;
        case 'poll': return targetVal.items.shift() ?? null;
        case 'peek': return targetVal.items[0] ?? null;
      }
    }

    if (isJavaObjectKind<JavaQueue>(targetVal, 'queue')) {
      const sortHeap = () => {
        if (targetVal.subtype === 'PriorityQueue') {
          targetVal.items.sort((a, b) => {
            if (targetVal.comparator) return toNumber(invokeLambda(targetVal.comparator, [a, b], line));
            return targetVal.reverseOrder ? toNumber(b) - toNumber(a) : toNumber(a) - toNumber(b);
          });
        }
      };
      switch (name) {
        case 'offer':
        case 'add':
        case 'offerLast':
        case 'addLast':
          targetVal.items.push(argVals[0]);
          sortHeap();
          return true;
        case 'offerFirst':
        case 'addFirst':
        case 'push':
          targetVal.items.unshift(argVals[0]);
          sortHeap();
          return undefined;
        case 'poll':
        case 'pollFirst':
        case 'remove':
        case 'removeFirst':
        case 'pop':
          return targetVal.items.shift() ?? null;
        case 'pollLast':
        case 'removeLast':
          return targetVal.items.pop() ?? null;
        case 'peek':
        case 'element':
        case 'peekFirst':
          return targetVal.items[0] ?? null;
        case 'peekLast':
          return targetVal.items[targetVal.items.length - 1] ?? null;
        case 'size': return targetVal.items.length;
        case 'isEmpty': return targetVal.items.length === 0;
        case 'contains': return targetVal.items.some((x) => deepEquals(x, argVals[0]));
        case 'clear': targetVal.items.length = 0; return undefined;
      }
    }

    if (isJavaObjectKind<JavaStack>(targetVal, 'stack')) {
      switch (name) {
        case 'push': targetVal.items.push(argVals[0]); return argVals[0];
        case 'pop': return targetVal.items.pop() ?? null;
        case 'peek': return targetVal.items[targetVal.items.length - 1] ?? null;
        case 'isEmpty': return targetVal.items.length === 0;
        case 'size': return targetVal.items.length;
      }
    }

    if (isJavaObjectKind<JavaMap>(targetVal, 'map')) {
      const sortTreeMap = () => {
        if (targetVal.subtype === 'TreeMap') {
          const sorted = Array.from(targetVal.entries.entries()).sort((a, b) =>
            toNumber(a[1].rawKey) - toNumber(b[1].rawKey)
          );
          targetVal.entries.clear();
          for (const [k, v] of sorted) targetVal.entries.set(k, v);
        }
      };
      switch (name) {
        case 'put': {
          const k = mapKey(argVals[0]);
          const prev = targetVal.entries.get(k)?.val ?? null;
          targetVal.entries.set(k, { rawKey: argVals[0], val: argVals[1] });
          sortTreeMap();
          return prev;
        }
        case 'putIfAbsent': {
          const k = mapKey(argVals[0]);
          if (targetVal.entries.has(k)) return targetVal.entries.get(k)!.val;
          targetVal.entries.set(k, { rawKey: argVals[0], val: argVals[1] });
          sortTreeMap();
          return null;
        }
        case 'get': return targetVal.entries.get(mapKey(argVals[0]))?.val ?? null;
        case 'getOrDefault': return targetVal.entries.get(mapKey(argVals[0]))?.val ?? argVals[1];
        case 'containsKey': return targetVal.entries.has(mapKey(argVals[0]));
        case 'floorKey': {
          const target = toNumber(argVals[0]);
          let best: JavaVal = null;
          for (const e of targetVal.entries.values()) {
            if (toNumber(e.rawKey) <= target && (best === null || toNumber(e.rawKey) > toNumber(best))) best = e.rawKey;
          }
          return best;
        }
        case 'ceilingKey': {
          const target = toNumber(argVals[0]);
          let best: JavaVal = null;
          for (const e of targetVal.entries.values()) {
            if (toNumber(e.rawKey) >= target && (best === null || toNumber(e.rawKey) < toNumber(best))) best = e.rawKey;
          }
          return best;
        }
        case 'firstKey': return Array.from(targetVal.entries.values())[0]?.rawKey ?? null;
        case 'lastKey': {
          const vals = Array.from(targetVal.entries.values());
          return vals[vals.length - 1]?.rawKey ?? null;
        }
        case 'remove': {
          const k = mapKey(argVals[0]);
          const prev = targetVal.entries.get(k)?.val ?? null;
          targetVal.entries.delete(k);
          return prev;
        }
        case 'size': return targetVal.entries.size;
        case 'isEmpty': return targetVal.entries.size === 0;
        case 'clear': targetVal.entries.clear(); return undefined;
        case 'keySet':
          return { __kind: 'list', subtype: 'ArrayList', items: Array.from(targetVal.entries.values()).map((e) => e.rawKey) } as JavaList;
        case 'values':
          return { __kind: 'list', subtype: 'ArrayList', items: Array.from(targetVal.entries.values()).map((e) => e.val) } as JavaList;
      }
    }

    if (isJavaObjectKind<JavaSet>(targetVal, 'set')) {
      const sortTreeSet = () => {
        if (targetVal.subtype === 'TreeSet') {
          const sorted = Array.from(targetVal.items.entries()).sort((a, b) => toNumber(a[1]) - toNumber(b[1]));
          targetVal.items.clear();
          for (const [k, v] of sorted) targetVal.items.set(k, v);
        }
      };
      switch (name) {
        case 'add': {
          const k = mapKey(argVals[0]);
          if (targetVal.items.has(k)) return false;
          targetVal.items.set(k, argVals[0]);
          sortTreeSet();
          return true;
        }
        case 'contains': return targetVal.items.has(mapKey(argVals[0]));
        case 'remove': return targetVal.items.delete(mapKey(argVals[0]));
        case 'first': return Array.from(targetVal.items.values())[0] ?? null;
        case 'last': {
          const vals = Array.from(targetVal.items.values());
          return vals[vals.length - 1] ?? null;
        }
        case 'floor': {
          const target = toNumber(argVals[0]);
          let best: JavaVal = null;
          for (const v of targetVal.items.values()) {
            if (toNumber(v) <= target && (best === null || toNumber(v) > toNumber(best))) best = v;
          }
          return best;
        }
        case 'ceiling': {
          const target = toNumber(argVals[0]);
          let best: JavaVal = null;
          for (const v of targetVal.items.values()) {
            if (toNumber(v) >= target && (best === null || toNumber(v) < toNumber(best))) best = v;
          }
          return best;
        }
        case 'size': return targetVal.items.size;
        case 'isEmpty': return targetVal.items.size === 0;
        case 'clear': targetVal.items.clear(); return undefined;
      }
    }

    if (isJavaObjectKind<JavaArray>(targetVal, 'array')) {
      if (name === 'clone') {
        return {
          __kind: 'array',
          elementType: targetVal.elementType,
          items: [...targetVal.items],
        } as JavaArray;
      }
    }

    if (isJavaObjectKind<JavaScanner>(targetVal, 'scanner')) {
      const readNextToken = (): string | null => {
        const s = targetVal.rawText;
        let i = targetVal.pos;
        while (i < s.length && /\s/.test(s[i])) i++;
        if (i >= s.length) return null;
        let j = i;
        while (j < s.length && !/\s/.test(s[j])) j++;
        targetVal.pos = j;
        return s.slice(i, j);
      };
      const peekHasToken = (): boolean => {
        const s = targetVal.rawText;
        let i = targetVal.pos;
        while (i < s.length && /\s/.test(s[i])) i++;
        return i < s.length;
      };
      switch (name) {
        case 'hasNext': return peekHasToken();
        case 'hasNextInt': {
          const s = targetVal.rawText;
          let i = targetVal.pos;
          while (i < s.length && /\s/.test(s[i])) i++;
          let j = i;
          while (j < s.length && !/\s/.test(s[j])) j++;
          return i < j && /^-?\d+$/.test(s.slice(i, j));
        }
        case 'next': {
          const tok = readNextToken();
          if (tok === null) {
            throw new InputMissingSignal(line, 'Input needed! Add values in the "Program Input (stdin)" box before running.');
          }
          return tok;
        }
        case 'nextInt':
        case 'nextLong': {
          const tok = readNextToken();
          if (tok === null) {
            throw new InputMissingSignal(line, 'Input needed! Your Scanner.nextInt() expects an integer in the "Program Input (stdin)" box.');
          }
          const n = parseInt(tok, 10);
          if (Number.isNaN(n)) {
            throw new InputMissingSignal(line, `Invalid integer input "${tok}" for nextInt().`);
          }
          return n;
        }
        case 'nextDouble':
        case 'nextFloat': {
          const tok = readNextToken();
          if (tok === null) {
            throw new InputMissingSignal(line, 'Input needed! Your Scanner.nextDouble() expects a number in the "Program Input (stdin)" box.');
          }
          return parseFloat(tok) || 0;
        }
        case 'nextLine': {
          const s = targetVal.rawText;
          if (targetVal.pos >= s.length) {
            throw new InputMissingSignal(line, 'Input needed! Your Scanner.nextLine() expects a line in the "Program Input (stdin)" box.');
          }
          // Skip leading newline if immediately following nextInt()
          if (s[targetVal.pos] === '\r') targetVal.pos++;
          if (s[targetVal.pos] === '\n') targetVal.pos++;
          const nl = s.indexOf('\n', targetVal.pos);
          const end = nl === -1 ? s.length : nl;
          const out = s.slice(targetVal.pos, end).replace(/\r$/, '');
          targetVal.pos = nl === -1 ? s.length : nl + 1;
          return out;
        }
        case 'close': return undefined;
      }
    }

    if (isJavaObjectKind<JavaBufferedReader>(targetVal, 'reader')) {
      if (name === 'readLine') {
        if (targetVal.lineIdx >= targetVal.lines.length) return null;
        return targetVal.lines[targetVal.lineIdx++];
      }
      if (name === 'close') return undefined;
    }

    if (isJavaObjectKind<JavaLambda>(targetVal, 'lambda')) {
      if (name === 'toString') return toJavaString(targetVal);
      return invokeLambda(targetVal, argVals, line);
    }

    if (isJavaObjectKind<JavaObject>(targetVal, 'object')) {
      const res = resolveUserMethod(targetVal.className, name, argVals, false);
      if (res) {
        return callUserMethod(res.cls, res.method, argVals, line, targetVal);
      }
      if (name === 'toString') return toJavaString(targetVal);
      if (name === 'equals') return deepEquals(targetVal, argVals[0]);
      if (name === 'getMessage') return toJavaString(targetVal.fields.message ?? '');
      if (name === 'name' && 'name' in targetVal.fields) return targetVal.fields.name;
      if (name === 'ordinal' && 'ordinal' in targetVal.fields) return targetVal.fields.ordinal;
    }

    return undefined;
  }

  function evalStaticCall(namespace: string, methodName: string, argVals: JavaVal[], line: number): JavaVal {
    if (namespace === 'System.out') {
      if (methodName === 'println') {
        const txt = argVals.length > 0 ? renderJavaString(argVals[0], line) : '';
        consoleOutput += txt + '\n';
        return undefined;
      }
      if (methodName === 'print') {
        const txt = argVals.length > 0 ? renderJavaString(argVals[0], line) : '';
        consoleOutput += txt;
        return undefined;
      }
      if (methodName === 'printf') {
        consoleOutput += argVals.map((a) => renderJavaString(a, line)).join(' ');
        return undefined;
      }
    }
    if (namespace === 'Math') {
      const a = toNumber(argVals[0]);
      const b = toNumber(argVals[1]);
      switch (methodName) {
        case 'max': return Math.max(a, b);
        case 'min': return Math.min(a, b);
        case 'abs': return Math.abs(a);
        case 'pow': return Math.pow(a, b);
        case 'sqrt': return Math.sqrt(a);
        case 'floor': return Math.floor(a);
        case 'ceil': return Math.ceil(a);
        case 'round': return Math.round(a);
        case 'log': return Math.log(a);
        case 'log10': return Math.log10(a);
        case 'random': return Math.random();
      }
    }
    if (namespace === 'Integer') {
      switch (methodName) {
        case 'parseInt':
        case 'valueOf':
          return parseInt(toJavaString(argVals[0]), 10) || 0;
        case 'compare': {
          const x = toNumber(argVals[0]);
          const y = toNumber(argVals[1]);
          return x < y ? -1 : x > y ? 1 : 0;
        }
        case 'toString': return String(toNumber(argVals[0]));
        case 'toBinaryString': return (toNumber(argVals[0]) >>> 0).toString(2);
      }
    }
    if (namespace === 'Long') {
      if (methodName === 'parseLong') return parseInt(toJavaString(argVals[0]), 10) || 0;
      if (methodName === 'compare') {
        const x = toNumber(argVals[0]);
        const y = toNumber(argVals[1]);
        return x < y ? -1 : x > y ? 1 : 0;
      }
    }
    if (namespace === 'Double') {
      if (methodName === 'parseDouble' || methodName === 'valueOf') return parseFloat(toJavaString(argVals[0])) || 0;
      if (methodName === 'compare') {
        const x = toNumber(argVals[0]);
        const y = toNumber(argVals[1]);
        return x < y ? -1 : x > y ? 1 : 0;
      }
    }
    if (namespace === 'Boolean') {
      if (methodName === 'parseBoolean' || methodName === 'valueOf') return toJavaString(argVals[0]).toLowerCase() === 'true';
    }
    if (namespace === 'String') {
      if (methodName === 'valueOf') return renderJavaString(argVals[0], line);
      if (methodName === 'format') {
        let fmt = toJavaString(argVals[0]);
        let argIdx = 1;
        fmt = fmt.replace(/%[sdifcb]/g, () => renderJavaString(argVals[argIdx++], line));
        return fmt;
      }
      if (methodName === 'join') {
        const delim = toJavaString(argVals[0]);
        if (isJavaObjectKind<JavaList>(argVals[1], 'list')) {
          return argVals[1].items.map((x) => renderJavaString(x, line)).join(delim);
        }
      }
    }
    if (namespace === 'Character') {
      const ch = isJavaChar(argVals[0]) ? argVals[0].ch : toJavaString(argVals[0])[0] ?? '\0';
      switch (methodName) {
        case 'isDigit': return /^[0-9]$/.test(ch);
        case 'isLetter': return /^[a-zA-Z]$/.test(ch);
        case 'isLetterOrDigit': return /^[a-zA-Z0-9]$/.test(ch);
        case 'isUpperCase': return /^[A-Z]$/.test(ch);
        case 'isLowerCase': return /^[a-z]$/.test(ch);
        case 'toLowerCase': return makeChar(ch.toLowerCase());
        case 'toUpperCase': return makeChar(ch.toUpperCase());
        case 'getNumericValue': return /^[0-9]$/.test(ch) ? Number(ch) : -1;
      }
    }
    if (namespace === 'Arrays') {
      const arr = argVals[0];
      if (isJavaObjectKind<JavaArray>(arr, 'array')) {
        switch (methodName) {
          case 'fill':
            arr.items.fill(argVals[1]);
            return undefined;
          case 'sort':
            if (isJavaObjectKind<JavaLambda>(argVals[1], 'lambda')) {
              const cmp = argVals[1];
              arr.items.sort((x, y) => toNumber(invokeLambda(cmp, [x, y], line)));
            } else if (argVals[1] === '__REVERSE_ORDER__') {
              arr.items.sort((x, y) => toNumber(y) - toNumber(x));
            } else {
              arr.items.sort((x, y) => toNumber(x) - toNumber(y));
            }
            return undefined;
          case 'copyOf': {
            const newLen = toNumber(argVals[1]);
            const items = arr.items.slice(0, newLen);
            while (items.length < newLen) items.push(defaultValueForType(arr.elementType));
            return { __kind: 'array', elementType: arr.elementType, items } as JavaArray;
          }
          case 'copyOfRange': {
            const from = toNumber(argVals[1]);
            const to = toNumber(argVals[2]);
            return { __kind: 'array', elementType: arr.elementType, items: arr.items.slice(from, to) } as JavaArray;
          }
          case 'toString':
          case 'deepToString':
            return toJavaString(arr);
        }
      }
      if (methodName === 'asList') {
        if (argVals.length === 1 && isJavaObjectKind<JavaArray>(argVals[0], 'array')) {
          return { __kind: 'list', subtype: 'ArrayList', items: [...argVals[0].items] } as JavaList;
        }
        return { __kind: 'list', subtype: 'ArrayList', items: [...argVals] } as JavaList;
      }
    }
    if (namespace === 'List' && methodName === 'of') {
      return { __kind: 'list', subtype: 'ArrayList', items: [...argVals] } as JavaList;
    }
    if (namespace === 'Comparator' && methodName === 'reverseOrder') {
      return '__REVERSE_ORDER__';
    }
    if (namespace === 'Collections') {
      if (methodName === 'reverseOrder') return '__REVERSE_ORDER__';
      const list = argVals[0];
      if (isJavaObjectKind<JavaList>(list, 'list')) {
        switch (methodName) {
          case 'sort':
            if (isJavaObjectKind<JavaLambda>(argVals[1], 'lambda')) {
              const cmp = argVals[1];
              list.items.sort((a, b) => toNumber(invokeLambda(cmp, [a, b], line)));
            } else if (argVals[1] === '__REVERSE_ORDER__') {
              list.items.sort((a, b) => toNumber(b) - toNumber(a));
            } else {
              list.items.sort((a, b) => toNumber(a) - toNumber(b));
            }
            return undefined;
          case 'reverse': list.items.reverse(); return undefined;
          case 'swap': {
            const i = toNumber(argVals[1]);
            const j = toNumber(argVals[2]);
            const tmp = list.items[i];
            list.items[i] = list.items[j];
            list.items[j] = tmp;
            return undefined;
          }
          case 'max': return list.items.reduce((a, b) => (toNumber(a) >= toNumber(b) ? a : b));
          case 'min': return list.items.reduce((a, b) => (toNumber(a) <= toNumber(b) ? a : b));
          case 'binarySearch': {
            const key = toNumber(argVals[1]);
            return list.items.findIndex((x) => toNumber(x) === key);
          }
        }
      }
    }

    // Static method or Enum values() on a user class
    const targetStaticCls = resolveClassForClass(namespace, getActiveCallerClass(), line, true);
    if (targetStaticCls) {
      const clsKey = targetStaticCls.fqn ?? targetStaticCls.name;
      if (targetStaticCls.isEnum && methodName === 'values' && targetStaticCls.enumConstants) {
        return {
          __kind: 'array',
          elementType: targetStaticCls.name,
          items: targetStaticCls.enumConstants.map((cn) => staticFields[clsKey]?.[cn]?.val ?? null),
        } as JavaArray;
      }
      const res = resolveUserMethod(clsKey, methodName, argVals, false);
      if (res) {
        return callUserMethod(res.cls, res.method, argVals, line);
      }
    }
    return undefined;
  }

  function getStaticNamespace(expr: ExprIR): string | null {
    if (expr.kind === 'var') return expr.name;
    if (expr.kind === 'fieldAccess') {
      const left = getStaticNamespace(expr.target);
      return left ? `${left}.${expr.field}` : null;
    }
    return null;
  }

  function assignTarget(target: ExprIR, op: string, rhsEval: () => JavaVal, frame: RuntimeFrame): JavaVal {
    if (target.kind === 'var') {
      const cur = findVarCell(frame, target.name)?.val ?? 0;
      const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
      setVar(frame, target.name, next);
      return next;
    }
    if (target.kind === 'fieldAccess') {
      const obj = evalExpr(target.target, frame);
      if (isJavaObjectKind<JavaObject>(obj, 'object')) {
        const callerCls = program.classes[frame.className];
        const fieldDecl = findInstanceFieldDecl(obj.className, target.field);
        if (fieldDecl) {
          checkMemberAccess(fieldDecl.cls, fieldDecl.field.access, callerCls, `${fieldDecl.cls.name}.${target.field}`, target.line);
        }
        if (Object.prototype.hasOwnProperty.call(obj.fields, target.field)) {
          const cur = obj.fields[target.field] ?? 0;
          const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
          obj.fields[target.field] = next;
          return next;
        }
        const staticCell = findStaticFieldInHierarchy(obj.className, target.field, target.line);
        if (staticCell) {
          const cur = staticCell.val;
          const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
          staticCell.val = coerceByType(staticCell.type, next);
          return next;
        }
        const next = op === '=' ? rhsEval() : applyCompoundOp(op, 0, rhsEval());
        obj.fields[target.field] = next;
        return next;
      }
      const ns = getStaticNamespace(target.target);
      if (ns) {
        const staticCell = findStaticFieldInHierarchy(ns, target.field, target.line);
        if (staticCell) {
          const cur = staticCell.val;
          const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
          staticCell.val = coerceByType(staticCell.type, next);
          return next;
        }
      }
      if (obj === null || obj === undefined) {
        throwNpe(target.line, `Cannot assign field "${target.field}" because reference is null`);
      }
    }
    if (target.kind === 'index') {
      // Detect 2D vs 1D array mutation for visual highlights
      if (target.target.kind === 'index') {
        const gridVal = evalExpr(target.target.target, frame);
        const r = toNumber(evalExpr(target.target.index, frame));
        const c = toNumber(evalExpr(target.index, frame));
        if (isJavaObjectKind<JavaArray>(gridVal, 'array')) {
          if (r < 0 || r >= gridVal.items.length) {
            throwJavaException('ArrayIndexOutOfBoundsException', target.line, `Index ${r} out of bounds for length ${gridVal.items.length}`);
          }
          const rowArr = gridVal.items[r];
          if (rowArr === null || rowArr === undefined) {
            throwNpe(target.line, 'Cannot store into array row because row is null');
          }
          if (isJavaObjectKind<JavaArray>(rowArr, 'array')) {
            if (c < 0 || c >= rowArr.items.length) {
              throwJavaException('ArrayIndexOutOfBoundsException', target.line, `Index ${c} out of bounds for length ${rowArr.items.length}`);
            }
            const cur = rowArr.items[c] ?? 0;
            const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
            const coerced = coerceByType(rowArr.elementType, next);
            rowArr.items[c] = coerced;
            const isUndo =
              frame.hasCalledChildInBlock &&
              (coerced === false || coerced === 0 || (isJavaChar(coerced) && (coerced.ch === '.' || coerced.ch === '0')));
            recentGridCells.set(gridVal, { r, c, state: isUndo ? 'backtrack' : 'active' });
            return coerced;
          }
        }
      } else {
        const arrVal = evalExpr(target.target, frame);
        const idx = toNumber(evalExpr(target.index, frame));
        if (isJavaObjectKind<JavaArray>(arrVal, 'array')) {
          if (idx < 0 || idx >= arrVal.items.length) {
            throwJavaException('ArrayIndexOutOfBoundsException', target.line, `Index ${idx} out of bounds for length ${arrVal.items.length}`);
          }
          const cur = arrVal.items[idx] ?? 0;
          const next = op === '=' ? rhsEval() : applyCompoundOp(op, cur, rhsEval());
          const coerced = coerceByType(arrVal.elementType, next);
          arrVal.items[idx] = coerced;
          recentArrayMods.set(arrVal, {
            idx,
            state: frame.hasCalledChildInBlock ? 'backtrack' : 'active',
          });
          return coerced;
        }
      }
    }
    return undefined;
  }

  function applyCompoundOp(op: string, cur: JavaVal, rhs: JavaVal): JavaVal {
    switch (op) {
      case '+=':
        if (
          typeof cur === 'string' ||
          typeof rhs === 'string' ||
          isJavaObjectKind<JavaHeapString>(cur, 'heapString') ||
          isJavaObjectKind<JavaHeapString>(rhs, 'heapString')
        ) {
          return renderJavaString(cur) + renderJavaString(rhs);
        }
        return toNumber(cur) + toNumber(rhs);
      case '-=': return toNumber(cur) - toNumber(rhs);
      case '*=': return toNumber(cur) * toNumber(rhs);
      case '/=': {
        const b = toNumber(rhs);
        return b === 0 ? 0 : Math.trunc(toNumber(cur) / b);
      }
      case '%=': return toNumber(cur) % toNumber(rhs);
      default: return rhs;
    }
  }

  function evalExpr(expr: ExprIR, frame: RuntimeFrame): JavaVal {
    switch (expr.kind) {
      case 'literal': {
        switch (expr.valueType) {
          case 'int': {
            const clean = expr.raw.replace(/[lL_]$/g, '').replace(/_/g, '');
            if (clean.startsWith('0x') || clean.startsWith('0X')) return parseInt(clean, 16);
            if (clean.startsWith('0b') || clean.startsWith('0B')) return parseInt(clean.slice(2), 2);
            return parseInt(clean, 10);
          }
          case 'double':
            return parseFloat(expr.raw.replace(/[fFdD_]$/g, ''));
          case 'boolean':
            return expr.raw === 'true';
          case 'char': {
            const inner = expr.raw.slice(1, -1);
            if (inner === '\\n') return makeChar('\n');
            if (inner === '\\t') return makeChar('\t');
            if (inner === '\\0') return makeChar('\0');
            if (inner === "\\'") return makeChar("'");
            if (inner === '\\\\') return makeChar('\\');
            return makeChar(inner);
          }
          case 'string': {
            const inner = expr.raw.slice(1, -1)
              .replace(/\\n/g, '\n')
              .replace(/\\t/g, '\t')
              .replace(/\\"/g, '"')
              .replace(/\\\\/g, '\\');
            return inner;
          }
          case 'null':
            return null;
        }
        break;
      }
      case 'this':
      case 'super':
        return frame.thisObj ?? null;
      case 'var': {
        const cell = findVarCell(frame, expr.name);
        if (cell) return cell.val;
        throw new RuntimeErrorSignal(
          expr.line,
          `Compile/Runtime Error: cannot find symbol — variable "${expr.name}" is not declared.`,
          program.classes[frame.className]?.sourceFile
        );
      }
      case 'assign':
        return assignTarget(expr.target, expr.op, () => evalExpr(expr.value, frame), frame);
      case 'unary': {
        if (expr.op === '++' || expr.op === '--') {
          const delta = expr.op === '++' ? 1 : -1;
          const oldVal = evalExpr(expr.operand, frame);
          const newVal = isJavaChar(oldVal) ? makeChar(oldVal.code + delta) : toNumber(oldVal) + delta;
          assignTarget(expr.operand, '=', () => newVal, frame);
          return expr.prefix ? newVal : oldVal;
        }
        const v = evalExpr(expr.operand, frame);
        if (expr.op === '-') return -toNumber(v);
        if (expr.op === '+') return +toNumber(v);
        if (expr.op === '!') return !toBool(v);
        if (expr.op === '~') return ~toNumber(v);
        return v;
      }
      case 'binary': {
        if (expr.op === '&&') {
          return toBool(evalExpr(expr.left, frame)) && toBool(evalExpr(expr.right, frame));
        }
        if (expr.op === '||') {
          return toBool(evalExpr(expr.left, frame)) || toBool(evalExpr(expr.right, frame));
        }
        const l = evalExpr(expr.left, frame);
        const r = evalExpr(expr.right, frame);
        switch (expr.op) {
          case '+':
            if (
              typeof l === 'string' ||
              typeof r === 'string' ||
              isJavaObjectKind<JavaHeapString>(l, 'heapString') ||
              isJavaObjectKind<JavaHeapString>(r, 'heapString')
            ) {
              return renderJavaString(l, expr.line) + renderJavaString(r, expr.line);
            }
            return toNumber(l) + toNumber(r);
          case '-': return toNumber(l) - toNumber(r);
          case '*': return toNumber(l) * toNumber(r);
          case '/': {
            const rn = toNumber(r);
            const ln = toNumber(l);
            const isIntDiv = Number.isInteger(ln) && Number.isInteger(rn) && !isFloatExpr(expr.left) && !isFloatExpr(expr.right);
            if (rn === 0) {
              if (isIntDiv) throwJavaException('ArithmeticException', expr.line, '/ by zero');
              return ln / rn;
            }
            if (isIntDiv) {
              return Math.trunc(ln / rn);
            }
            return ln / rn;
          }
          case '%': {
            const rn = toNumber(r);
            const ln = toNumber(l);
            if (rn === 0 && Number.isInteger(ln) && Number.isInteger(rn) && !isFloatExpr(expr.left) && !isFloatExpr(expr.right)) {
              throwJavaException('ArithmeticException', expr.line, '/ by zero');
            }
            return ln % rn;
          }
          case '<': return toNumber(l) < toNumber(r);
          case '<=': return toNumber(l) <= toNumber(r);
          case '>': return toNumber(l) > toNumber(r);
          case '>=': return toNumber(l) >= toNumber(r);
          case '==': return deepEquals(l, r);
          case '!=': return !deepEquals(l, r);
          case 'instanceof': return isInstanceOfType(l, toJavaString(r));
          case '&': return toNumber(l) & toNumber(r);
          case '|': return toNumber(l) | toNumber(r);
          case '^': return toNumber(l) ^ toNumber(r);
          case '<<': return toNumber(l) << toNumber(r);
          case '>>': return toNumber(l) >> toNumber(r);
          case '>>>': return toNumber(l) >>> toNumber(r);
        }
        return false;
      }
      case 'ternary': {
        return toBool(evalExpr(expr.cond, frame))
          ? evalExpr(expr.thenExpr, frame)
          : evalExpr(expr.elseExpr, frame);
      }
      case 'cast': {
        const v = evalExpr(expr.operand, frame);
        const t = expr.targetType.trim();
        if (t === 'char') return makeChar(toNumber(v));
        if (t === 'int' || t === 'long') return Math.trunc(toNumber(v));
        if (t === 'double' || t === 'float') return toNumber(v);
        return v;
      }
      case 'fieldAccess': {
        const rawNs = getStaticNamespace(expr.target);
        const ns = rawNs ? rawNs.replace(/^java\.(lang|util)\./, '') : null;
        if (ns === 'System' && expr.field === 'in') return '__SYSTEM_IN__';
        if (ns === 'Integer' && expr.field === 'MAX_VALUE') return 2147483647;
        if (ns === 'Integer' && expr.field === 'MIN_VALUE') return -2147483648;
        if (ns === 'Long' && expr.field === 'MAX_VALUE') return 9007199254740991;
        if (ns === 'Long' && expr.field === 'MIN_VALUE') return -9007199254740991;
        if (ns === 'Math' && expr.field === 'PI') return Math.PI;
        if (ns) {
          const foundStatic = findStaticFieldInHierarchy(ns, expr.field, expr.line);
          if (foundStatic) return foundStatic.val;
        }
        const tVal = evalExpr(expr.target, frame);
        if (isJavaObjectKind<JavaArray>(tVal, 'array') && expr.field === 'length') {
          return tVal.items.length;
        }
        if (isJavaObjectKind<JavaObject>(tVal, 'object')) {
          const callerCls = program.classes[frame.className];
          const fieldDecl = findInstanceFieldDecl(tVal.className, expr.field);
          if (fieldDecl) {
            checkMemberAccess(fieldDecl.cls, fieldDecl.field.access, callerCls, `${fieldDecl.cls.name}.${expr.field}`, expr.line);
          }
          if (expr.target.kind === 'super') {
            const parentName = callerCls?.superClass;
            const parentCls = parentName ? resolveClassForClass(parentName, callerCls, expr.line, false) : undefined;
            const parentKey = parentCls ? (parentCls.fqn ?? parentCls.name) : parentName;
            const sMap = shadowedSuperFields.get(tVal);
            if (parentKey && sMap?.has(`${parentKey}.${expr.field}`)) {
              return sMap.get(`${parentKey}.${expr.field}`) ?? null;
            }
          }
          if (Object.prototype.hasOwnProperty.call(tVal.fields, expr.field)) {
            return tVal.fields[expr.field] ?? null;
          }
          const staticInHier = findStaticFieldInHierarchy(tVal.className, expr.field, expr.line);
          if (staticInHier) return staticInHier.val;
          return null;
        }
        if (tVal === null || tVal === undefined) {
          const isStaticNamespace =
            rawNs &&
            !findVarCell(frame, rawNs.split('.')[0]) &&
            Boolean(resolveClassForClass(rawNs, getActiveCallerClass(), expr.line, false));
          if (!isStaticNamespace) {
            throwNpe(expr.line, `Cannot read field "${expr.field}" because reference is null`);
          }
        }
        return null;
      }
      case 'index': {
        const tVal = evalExpr(expr.target, frame);
        const idx = toNumber(evalExpr(expr.index, frame));
        if (isJavaObjectKind<JavaArray>(tVal, 'array')) {
          if (idx < 0 || idx >= tVal.items.length) {
            throwJavaException('ArrayIndexOutOfBoundsException', expr.line, `Index ${idx} out of bounds for length ${tVal.items.length}`);
          }
          return tVal.items[idx] ?? null;
        }
        if (tVal === null || tVal === undefined) {
          throwNpe(expr.line, 'Cannot access array element because array is null');
        }
        return null;
      }
      case 'newArray': {
        if (expr.initializer) {
          return instantiateArrayFromInit(expr.initializer, expr.elementType, frame);
        }
        const dims = expr.dimExprs.map((d) => toNumber(evalExpr(d, frame)));
        return createMultiDimArray(dims, expr.elementType);
      }
      case 'arrayInit':
        return instantiateArrayFromInit(expr, 'int', frame);
      case 'newObject': {
        const argVals = expr.args.map((a) => evalExpr(a, frame));
        const outerVal = expr.outerTarget ? evalExpr(expr.outerTarget, frame) : undefined;
        const outerObj = isJavaObjectKind<JavaObject>(outerVal, 'object') ? outerVal : undefined;
        return instantiateObject(expr.className, argVals, frame, expr.anonBase, outerObj);
      }
      case 'lambda': {
        const capturedVars: Record<string, { val: JavaVal; type: string }> = {};
        for (const [k, entry] of Object.entries(frame.args)) {
          capturedVars[k] = { ...entry };
        }
        for (const sc of frame.scopes) {
          for (const [k, entry] of Object.entries(sc.vars)) {
            capturedVars[k] = { ...entry };
          }
        }
        return {
          __kind: 'lambda',
          id: nextObjId++,
          params: expr.params,
          exprBody: expr.exprBody,
          blockBody: expr.blockBody,
          capturedVars,
          capturedThis: frame.thisObj,
          capturedClassName: frame.className,
        } as JavaLambda;
      }
      case 'call': {
        const argVals = expr.args.map((a) => evalExpr(a, frame));
        if (!expr.target) {
          const targetClass = frame.thisObj ? frame.thisObj.className : frame.className;
          const res = resolveUserMethod(targetClass, expr.name, argVals, false);
          if (res) {
            return callUserMethod(res.cls, res.method, argVals, expr.line, res.method.isStatic ? undefined : frame.thisObj);
          }
          // Walk enclosing outer objects if called inside an inner class
          let outerCur = frame.thisObj ? enclosingOuterObjects.get(frame.thisObj) : undefined;
          while (outerCur) {
            const outerRes = resolveUserMethod(outerCur.className, expr.name, argVals, false);
            if (outerRes) {
              return callUserMethod(outerRes.cls, outerRes.method, argVals, expr.line, outerRes.method.isStatic ? undefined : outerCur);
            }
            outerCur = enclosingOuterObjects.get(outerCur);
          }
          const mainRes = resolveUserMethod(targetClass, expr.name, argVals, true);
          if (mainRes) {
            return callUserMethod(mainRes.cls, mainRes.method, argVals, expr.line, mainRes.method.isStatic ? undefined : frame.thisObj);
          }
          throw new RuntimeErrorSignal(
            expr.line,
            `Compile/Runtime Error: cannot find symbol — method "${expr.name}(...)".`,
            program.classes[frame.className]?.sourceFile
          );
        }
        if (expr.target.kind === 'super') {
          const callerCls = program.classes[frame.className];
          const rawSuper = expr.target.qualifier ?? callerCls?.superClass;
          const resolvedSuper = rawSuper ? resolveClassForClass(rawSuper, callerCls, expr.line, false) : undefined;
          const targetSuperKey = resolvedSuper ? (resolvedSuper.fqn ?? resolvedSuper.name) : rawSuper;
          if (targetSuperKey) {
            const res = resolveUserMethod(targetSuperKey, expr.name, argVals, false);
            if (res) {
              return callUserMethod(res.cls, res.method, argVals, expr.line, frame.thisObj);
            }
          }
          return undefined;
        }
        const rawNs = getStaticNamespace(expr.target);
        const ns = rawNs ? rawNs.replace(/^java\.(lang|util)\./, '') : null;
        const rootVarExists = rawNs ? Boolean(findVarCell(frame, rawNs.split('.')[0])) : false;
        if (
          ns &&
          (ns === 'System.out' ||
            ns === 'Math' ||
            ns === 'Integer' ||
            ns === 'Long' ||
            ns === 'Double' ||
            ns === 'Boolean' ||
            ns === 'String' ||
            ns === 'Character' ||
            ns === 'Arrays' ||
            ns === 'Collections' ||
            ns === 'List' ||
            ns === 'Comparator' ||
            (!rootVarExists && Boolean(resolveClassForClass(rawNs!, getActiveCallerClass(), expr.line, true))))
        ) {
          return evalStaticCall(ns === rawNs ? ns : (rawNs!.startsWith('java.') ? ns : rawNs!), expr.name, argVals, expr.line);
        }
        const targetVal = evalExpr(expr.target, frame);
        if (targetVal === null || targetVal === undefined) {
          throwNpe(expr.line, `Cannot invoke "${expr.name}()" because reference is null`);
        }
        return invokeMemberMethod(targetVal, expr.name, argVals, expr.line);
      }
    }
    return undefined;
  }

  function isFloatExpr(e: ExprIR): boolean {
    return e.kind === 'literal' && e.valueType === 'double';
  }

  function stmtContainsReturn(s?: StmtIR): boolean {
    if (!s) return false;
    if (s.kind === 'return') return true;
    if (s.kind === 'block') return s.stmts.some(stmtContainsReturn);
    return false;
  }

  function isBacktrackExpr(expr: ExprIR, frame: RuntimeFrame): boolean {
    if (!frame.hasCalledChildInBlock) return false;
    if (expr.kind === 'call' && (expr.name === 'remove' || expr.name === 'deleteCharAt' || expr.name === 'pop' || expr.name === 'setLength')) {
      return true;
    }
    if (expr.kind === 'assign' && expr.target.kind === 'index') {
      return true;
    }
    return false;
  }

  function execStmt(stmt: StmtIR, frame: RuntimeFrame) {
    frame.currentLine = stmt.line;

    switch (stmt.kind) {
      case 'empty':
        return;

      case 'block': {
        frame.scopes.push({ vars: {} });
        const prevChildFlag = frame.hasCalledChildInBlock;
        frame.hasCalledChildInBlock = false;
        try {
          for (const s of stmt.stmts) {
            execStmt(s, frame);
          }
        } finally {
          frame.hasCalledChildInBlock = prevChildFlag;
          frame.scopes.pop();
        }
        return;
      }

      case 'varDecl': {
        const curScope = frame.scopes[frame.scopes.length - 1];
        for (const d of stmt.declarators) {
          const fullType = stmt.type + '[]'.repeat(d.dims);
          let val: JavaVal = defaultValueForType(fullType);
          if (d.init) {
            if (d.init.kind === 'arrayInit') {
              val = instantiateArrayFromInit(d.init, fullType.replace(/\[\]$/, ''), frame);
            } else {
              val = coerceByType(fullType, evalExpr(d.init, frame));
            }
          }
          curScope.vars[d.name] = { val, type: fullType };
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: Initialized ${d.name} = ${formatDisplayVal(val, 24)}.`
          );
        }
        return;
      }

      case 'exprStmt': {
        const isBacktrack = isBacktrackExpr(stmt.expr, frame);
        const isPrint =
          stmt.expr.kind === 'call' &&
          stmt.expr.target &&
          getStaticNamespace(stmt.expr.target) === 'System.out';

        const val = evalExpr(stmt.expr, frame);
        if (isPrint) {
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: Printed output to console.`
          );
        } else if (isBacktrack) {
          recordStep(
            stmt.line,
            'backtrack',
            `Line ${stmt.line}: Backtracking! Undoing the previous choice so we can explore other options.`
          );
        } else {
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: Executed statement${val !== undefined ? ` (result: ${formatDisplayVal(val, 20)})` : ''}.`
          );
        }
        return;
      }

      case 'if': {
        const condVal = toBool(evalExpr(stmt.cond, frame));
        const isBaseCase = condVal && stmtContainsReturn(stmt.thenBranch) && frame.depth >= 1;
        if (isBaseCase) {
          baseCasesHit++;
          if (frame.treeNodeId && treeNodes[frame.treeNodeId]) {
            treeNodes[frame.treeNodeId].status = 'base-case';
          }
          recordStep(
            stmt.line,
            'base-case',
            `Line ${stmt.line}: Base case condition evaluated TRUE! Stopping deeper recursion on this branch.`
          );
        } else {
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: Condition evaluated to ${condVal ? 'TRUE' : 'FALSE'}.`
          );
        }
        if (condVal) {
          execStmt(stmt.thenBranch, frame);
        } else if (stmt.elseBranch) {
          execStmt(stmt.elseBranch, frame);
        }
        return;
      }

      case 'while': {
        while (true) {
          const condVal = toBool(evalExpr(stmt.cond, frame));
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: While loop condition is ${condVal ? 'TRUE — entering loop body' : 'FALSE — exiting loop'}.`
          );
          if (!condVal) break;
          try {
            execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        return;
      }

      case 'doWhile': {
        while (true) {
          try {
            execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (!(sig instanceof ContinueSignal)) throw sig;
          }
          const condVal = toBool(evalExpr(stmt.cond, frame));
          recordStep(
            stmt.line,
            'executing',
            `Line ${stmt.line}: Do-while condition is ${condVal ? 'TRUE — repeating' : 'FALSE — exiting'}.`
          );
          if (!condVal) break;
        }
        return;
      }

      case 'for': {
        frame.scopes.push({ vars: {} });
        try {
          if (stmt.initVar) {
            const sc = frame.scopes[frame.scopes.length - 1];
            for (const d of stmt.initVar.declarators) {
              const fullType = stmt.initVar.type + '[]'.repeat(d.dims);
              const val = d.init ? coerceByType(fullType, evalExpr(d.init, frame)) : defaultValueForType(fullType);
              sc.vars[d.name] = { val, type: fullType };
            }
          } else if (stmt.initExprs) {
            for (const ie of stmt.initExprs) evalExpr(ie, frame);
          }

          while (true) {
            const condVal = stmt.cond ? toBool(evalExpr(stmt.cond, frame)) : true;
            recordStep(
              stmt.line,
              'executing',
              `Line ${stmt.line}: For-loop condition is ${condVal ? 'TRUE' : 'FALSE — loop finished'}.`
            );
            if (!condVal) break;
            try {
              execStmt(stmt.body, frame);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
            if (stmt.updates) {
              for (const up of stmt.updates) evalExpr(up, frame);
            }
          }
        } finally {
          frame.scopes.pop();
        }
        return;
      }

      case 'forEach': {
        const iterable = evalExpr(stmt.iterable, frame);
        let items: JavaVal[] = [];
        if (isJavaObjectKind<JavaArray>(iterable, 'array')) items = iterable.items;
        else if (isJavaObjectKind<JavaList>(iterable, 'list')) items = iterable.items;
        else if (isJavaObjectKind<JavaQueue>(iterable, 'queue')) items = iterable.items;
        else if (isJavaObjectKind<JavaStack>(iterable, 'stack')) items = iterable.items;
        else if (isJavaObjectKind<JavaSet>(iterable, 'set')) items = Array.from(iterable.items.values());

        frame.scopes.push({ vars: {} });
        try {
          for (const item of items) {
            frame.scopes[frame.scopes.length - 1].vars[stmt.varName] = { val: item, type: stmt.varType };
            recordStep(
              stmt.line,
              'executing',
              `Line ${stmt.line}: For-each iteration ${stmt.varName} = ${formatDisplayVal(item, 20)}.`
            );
            try {
              execStmt(stmt.body, frame);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
          }
        } finally {
          frame.scopes.pop();
        }
        return;
      }

      case 'switch': {
        const targetVal = evalExpr(stmt.expr, frame);
        let matchedIdx = -1;
        let defaultIdx = -1;
        for (let i = 0; i < stmt.cases.length; i++) {
          const c = stmt.cases[i];
          if (c.values === 'default') {
            defaultIdx = i;
          } else if (
            c.values.some((ve) => {
              if (
                ve.kind === 'var' &&
                isJavaObjectKind<JavaObject>(targetVal, 'object') &&
                program.classes[targetVal.className]?.isEnum
              ) {
                const enumVal = staticFields[targetVal.className]?.[ve.name]?.val;
                if (enumVal !== undefined && deepEquals(targetVal, enumVal)) return true;
              }
              return deepEquals(targetVal, evalExpr(ve, frame));
            })
          ) {
            matchedIdx = i;
            break;
          }
        }
        const startIdx = matchedIdx !== -1 ? matchedIdx : defaultIdx;
        if (startIdx !== -1) {
          try {
            for (let i = startIdx; i < stmt.cases.length; i++) {
              for (const s of stmt.cases[i].stmts) execStmt(s, frame);
              if (stmt.cases[i].isArrowRule) break;
            }
          } catch (sig) {
            if (!(sig instanceof BreakSignal)) throw sig;
          }
        }
        return;
      }

      case 'throw': {
        const excVal = evalExpr(stmt.expr, frame);
        recordStep(
          stmt.line,
          'backtrack',
          `Line ${stmt.line}: Threw exception ${renderJavaString(excVal, stmt.line)}.`
        );
        throw new ThrownExceptionSignal(excVal, stmt.line);
      }

      case 'tryCatch': {
        try {
          execStmt(stmt.tryBlock, frame);
        } catch (sig) {
          if (sig instanceof ThrownExceptionSignal) {
            const matchClause = stmt.catches.find(
              (c) =>
                c.excTypes.some((t) => t === 'Exception' || t === 'Throwable' || isInstanceOfType(sig.value, t)) ||
                (isJavaObjectKind<JavaObject>(sig.value, 'object') &&
                  c.excTypes.includes(sig.value.className))
            );
            if (matchClause) {
              frame.scopes.push({ vars: { [matchClause.varName]: { val: sig.value, type: 'Exception' } } });
              recordStep(
                stmt.line,
                'executing',
                `Line ${stmt.line}: Caught exception in catch(${matchClause.excTypes.join(' | ')} ${matchClause.varName}).`
              );
              try {
                execStmt(matchClause.block, frame);
              } finally {
                frame.scopes.pop();
              }
            } else {
              if (stmt.finallyBlock) execStmt(stmt.finallyBlock, frame);
              throw sig;
            }
          } else {
            if (stmt.finallyBlock) execStmt(stmt.finallyBlock, frame);
            throw sig;
          }
        }
        if (stmt.finallyBlock) {
          execStmt(stmt.finallyBlock, frame);
        }
        return;
      }

      case 'return': {
        const val = stmt.expr ? evalExpr(stmt.expr, frame) : undefined;
        frame.currentLine = stmt.line;
        throw new ReturnSignal(val);
      }

      case 'break':
        throw new BreakSignal();

      case 'continue':
        throw new ContinueSignal();
    }
  }

  // Initialize static fields of all classes
  const bootstrapFrame: RuntimeFrame = {
    frameId: 'f0',
    methodName: '<clinit>',
    className: program.mainClassName ?? 'Main',
    args: {},
    scopes: [{ vars: {} }],
    currentLine: 1,
    status: 'ACTIVE',
    depth: 0,
    hasCalledChildInBlock: false,
  };
  const initializedClsMap = new WeakMap<ClassIR, Record<string, { val: JavaVal; type: string }>>();
  for (const [cName, cls] of Object.entries(program.classes)) {
    const existingBucket = initializedClsMap.get(cls);
    if (existingBucket) {
      staticFields[cName] = existingBucket;
      continue;
    }
    const bucket: Record<string, { val: JavaVal; type: string }> = {};
    initializedClsMap.set(cls, bucket);
    staticFields[cName] = bucket;
    const canonicalName = cls.fqn ?? cls.name;
    if (cls.isEnum && cls.enumConstants) {
      cls.enumConstants.forEach((cn, ord) => {
        bucket[cn] = {
          val: {
            __kind: 'object',
            className: canonicalName,
            id: nextObjId++,
            fields: { name: cn, ordinal: ord },
          },
          type: canonicalName,
        };
      });
    }
    const clinitFrame: RuntimeFrame = {
      ...bootstrapFrame,
      className: canonicalName,
    };
    frames.push(clinitFrame);
    try {
      for (const f of cls.fields) {
        if (f.isStatic) {
          let val = defaultValueForType(f.type);
          if (f.initializer) {
            if (f.initializer.kind === 'arrayInit') {
              val = instantiateArrayFromInit(f.initializer, f.type.replace(/\[\]$/, ''), clinitFrame);
            } else {
              val = coerceByType(f.type, evalExpr(f.initializer, clinitFrame));
            }
          }
          bucket[f.name] = { val, type: f.type };
        }
      }
    } finally {
      frames.pop();
    }
  }

  // Run entry point
  let stackOverflow = false;
  let stackOverflowReason: string | undefined;

  try {
    if (program.detectedEntryMode === 'main' && program.mainClassName) {
      const mainCls = program.classes[program.mainClassName];
      const mainMethod = mainCls?.methods.main?.[0];
      if (!mainMethod) {
        return evalContextError(1, 'No main(String[] args) method found.');
      }
      const emptyArgs: JavaArray = { __kind: 'array', elementType: 'String', items: [] };
      callUserMethod(mainCls, mainMethod, [emptyArgs], mainMethod.line);
    } else if (program.standaloneSignature && program.mainClassName) {
      const callStr = options.standaloneCall?.trim();
      if (!callStr) {
        return evalContextError(1, 'Please provide a sample call for your standalone method (e.g. fact(4)).');
      }
      const parsed = parseStandaloneCallExpr(callStr);
      if (parsed.error || !parsed.expr) {
        return evalContextError(1, parsed.error?.message ?? 'Invalid sample call expression.');
      }
      const entryFrame: RuntimeFrame = {
        frameId: 'f_entry',
        methodName: 'entry',
        className: program.mainClassName,
        args: {},
        scopes: [{ vars: {} }],
        currentLine: 1,
        status: 'ACTIVE',
        depth: 0,
        hasCalledChildInBlock: false,
      };
      frames.push(entryFrame);
      const res = evalExpr(parsed.expr, entryFrame);
      if (res !== undefined) {
        consoleOutput += `Return value: ${toJavaString(res)}\n`;
      }
      frames.pop();
    } else {
      return evalContextError(
        1,
        'No executable class or method found. Add a class with public static void main(String[] args) or a standalone recursive method.'
      );
    }
  } catch (sig) {
    if (sig instanceof StackOverflowSignal) {
      stackOverflow = true;
      stackOverflowReason =
        `StackOverflowError! ${sig.methodName}(${sig.argsSummary}) exceeded the max recursion depth guard (${maxDepthLimit} frames). ` +
        `This happens when the base case condition never evaluates to true, or recursive arguments do not move closer to the base case.`;
      if (options.mode === 'visual' && steps.length > 0) {
        const last = steps[steps.length - 1];
        steps.push({
          ...last,
          stepIndex: steps.length,
          highlightType: 'backtrack',
          explanation: stackOverflowReason,
        });
      }
    } else if (sig instanceof AccessViolationSignal || sig instanceof RuntimeErrorSignal) {
      return evalContextError(sig.line, sig.message, sig.file);
    } else if (sig instanceof InputMissingSignal) {
      return evalContextError(sig.line, sig.message);
    } else if (sig instanceof ThrownExceptionSignal) {
      return evalContextError(sig.line, `Uncaught exception: ${renderJavaString(sig.value, sig.line)}`);
    } else if (sig instanceof StepLimitSignal) {
      // Gracefully capped visual recording at maxSteps
      if (options.mode === 'visual' && steps.length > 0) {
        const last = steps[steps.length - 1];
        steps.push({
          ...last,
          stepIndex: steps.length,
          explanation: `Execution trace reached the ${maxSteps}-step playback cap. Use Fast Compiler Mode for larger inputs!`,
        });
      }
    } else {
      return evalContextError(1, sig instanceof Error ? sig.message : 'Runtime execution error.');
    }
  }

  return {
    success: !stackOverflow,
    errors: [],
    steps,
    consoleOutput,
    totalCalls,
    maxDepth: maxDepthReached,
    baseCasesHit,
    executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
    stackOverflow,
    stackOverflowReason,
    detectedEntryMode: program.detectedEntryMode,
    standaloneSignature: program.standaloneSignature,
  };
}
