export interface JavaChar {
  readonly __kind: 'char';
  readonly code: number;
  readonly ch: string;
}

export interface JavaArray {
  readonly __kind: 'array';
  elementType: string;
  items: JavaVal[];
  lastModifiedIdx?: number;
  lastModifiedType?: 'active' | 'backtrack' | 'sorted' | 'pivot';
}

export interface JavaList {
  readonly __kind: 'list';
  subtype?: 'ArrayList' | 'LinkedList';
  items: JavaVal[];
}

export interface JavaStringBuilder {
  readonly __kind: 'sb';
  id: number;
  text: string;
  capacity: number;
  lastOp?: string;
}

export interface JavaHeapString {
  readonly __kind: 'heapString';
  id: number;
  value: string;
}

export interface JavaMap {
  readonly __kind: 'map';
  subtype?: 'HashMap' | 'LinkedHashMap' | 'TreeMap';
  entries: Map<string, { rawKey: JavaVal; val: JavaVal }>;
}

export interface JavaSet {
  readonly __kind: 'set';
  subtype?: 'HashSet' | 'LinkedHashSet' | 'TreeSet';
  items: Map<string, JavaVal>;
}

export interface JavaStack {
  readonly __kind: 'stack';
  items: JavaVal[];
}

export interface JavaQueue {
  readonly __kind: 'queue';
  subtype?: 'ArrayDeque' | 'PriorityQueue' | 'LinkedList';
  reverseOrder?: boolean;
  comparator?: JavaLambda;
  items: JavaVal[];
}

export interface JavaLambda {
  readonly __kind: 'lambda';
  id: number;
  params: Array<{ name: string; type: string; isVarargs?: boolean }>;
  exprBody?: unknown;
  blockBody?: unknown[];
  capturedVars: Record<string, { val: JavaVal; type: string }>;
  capturedThis?: JavaObject;
  capturedClassName: string;
}

export interface JavaScanner {
  readonly __kind: 'scanner';
  rawText: string;
  pos: number;
}

export interface JavaBufferedReader {
  readonly __kind: 'reader';
  lines: string[];
  lineIdx: number;
}

export interface JavaObject {
  readonly __kind: 'object';
  className: string;
  id: number;
  fields: Record<string, JavaVal>;
}

export type JavaVal =
  | number
  | boolean
  | string
  | null
  | undefined
  | JavaChar
  | JavaArray
  | JavaList
  | JavaStringBuilder
  | JavaHeapString
  | JavaMap
  | JavaSet
  | JavaStack
  | JavaQueue
  | JavaScanner
  | JavaBufferedReader
  | JavaObject
  | JavaLambda;

export function makeChar(ch: string | number): JavaChar {
  if (typeof ch === 'number') {
    const code = ch & 0xffff;
    return { __kind: 'char', code, ch: String.fromCharCode(code) };
  }
  const c = ch.length > 0 ? ch[0] : '\0';
  return { __kind: 'char', code: c.charCodeAt(0), ch: c };
}

export function isJavaChar(v: JavaVal): v is JavaChar {
  return typeof v === 'object' && v !== null && '__kind' in v && v.__kind === 'char';
}

export function isJavaObjectKind<T extends Extract<JavaVal, { __kind: string }>>(
  v: JavaVal,
  kind: T['__kind']
): v is T {
  return typeof v === 'object' && v !== null && '__kind' in v && v.__kind === kind;
}

export function toNumber(v: JavaVal): number {
  if (typeof v === 'number') return v;
  if (isJavaChar(v)) return v.code;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }
  if (isJavaObjectKind<JavaHeapString>(v, 'heapString')) {
    const n = Number(v.value);
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}

export function toBool(v: JavaVal): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  return v !== null && v !== undefined;
}

export function toJavaString(v: JavaVal): string {
  if (v === null) return 'null';
  if (v === undefined) return 'void';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (isJavaChar(v)) return v.ch;
  if (isJavaObjectKind<JavaHeapString>(v, 'heapString')) return v.value;
  if (isJavaObjectKind<JavaStringBuilder>(v, 'sb')) return v.text;
  if (isJavaObjectKind<JavaArray>(v, 'array')) {
    return '[' + v.items.map(toJavaString).join(', ') + ']';
  }
  if (isJavaObjectKind<JavaList>(v, 'list')) {
    return '[' + v.items.map(toJavaString).join(', ') + ']';
  }
  if (isJavaObjectKind<JavaStack>(v, 'stack')) {
    return '[' + v.items.map(toJavaString).join(', ') + ']';
  }
  if (isJavaObjectKind<JavaQueue>(v, 'queue')) {
    return '[' + v.items.map(toJavaString).join(', ') + ']';
  }
  if (isJavaObjectKind<JavaSet>(v, 'set')) {
    return '[' + Array.from(v.items.values()).map(toJavaString).join(', ') + ']';
  }
  if (isJavaObjectKind<JavaMap>(v, 'map')) {
    const parts: string[] = [];
    v.entries.forEach(({ rawKey, val }) => {
      parts.push(`${toJavaString(rawKey)}=${toJavaString(val)}`);
    });
    return '{' + parts.join(', ') + '}';
  }
  if (isJavaObjectKind<JavaObject>(v, 'object')) {
    if ('val' in v.fields) return `${v.className}(${toJavaString(v.fields.val)})`;
    if ('data' in v.fields) return `${v.className}(${toJavaString(v.fields.data)})`;
    return `${v.className}#${v.id}`;
  }
  if (isJavaObjectKind<JavaLambda>(v, 'lambda')) {
    return `Lambda#${v.id}(${v.params.map((p) => p.name).join(', ')})`;
  }
  return String(v);
}

export function formatDisplayVal(v: JavaVal, maxLen = 40): string {
  if (v === null) return 'null';
  if (v === undefined) return 'void';
  if (typeof v === 'string' || isJavaObjectKind<JavaHeapString>(v, 'heapString')) {
    const raw = typeof v === 'string' ? v : v.value;
    const s = `"${raw}"`;
    return s.length > maxLen ? s.slice(0, maxLen - 3) + '..."' : s;
  }
  if (isJavaChar(v)) return `'${v.ch}'`;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  const s = toJavaString(v);
  return s.length > maxLen ? s.slice(0, maxLen - 3) + '...' : s;
}

export function mapKey(v: JavaVal): string {
  if (v === null) return 'null';
  if (isJavaChar(v)) return `c:${v.ch}`;
  if (typeof v === 'string') return `s:${v}`;
  if (isJavaObjectKind<JavaHeapString>(v, 'heapString')) return `s:${v.value}`;
  if (typeof v === 'number') return `n:${v}`;
  if (typeof v === 'boolean') return `b:${v}`;
  if (isJavaObjectKind<JavaObject>(v, 'object')) return `o:${v.id}`;
  return `x:${toJavaString(v)}`;
}

export function defaultValueForType(typeStr: string): JavaVal {
  const t = typeStr.trim();
  if (t.endsWith('[]')) return null;
  if (t === 'int' || t === 'long' || t === 'short' || t === 'byte' || t === 'double' || t === 'float') {
    return 0;
  }
  if (t === 'boolean') return false;
  if (t === 'char') return makeChar(0);
  return null;
}

export function createMultiDimArray(dims: number[], elementType: string): JavaArray {
  const len = Math.max(0, dims[0] ?? 0);
  if (dims.length <= 1) {
    const items: JavaVal[] = [];
    for (let i = 0; i < len; i++) {
      items.push(defaultValueForType(elementType));
    }
    return { __kind: 'array', elementType, items };
  }
  const rest = dims.slice(1);
  const items: JavaVal[] = [];
  for (let i = 0; i < len; i++) {
    items.push(createMultiDimArray(rest, elementType));
  }
  return { __kind: 'array', elementType: elementType + '[]'.repeat(rest.length), items };
}

export function deepEquals(a: JavaVal, b: JavaVal): boolean {
  if (a === b) return true;
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
  if (isJavaChar(a) && isJavaChar(b)) return a.code === b.code;
  if (isJavaChar(a) && typeof b === 'number') return a.code === b;
  if (typeof a === 'number' && isJavaChar(b)) return a === b.code;
  if (typeof a === 'string' && typeof b === 'string') return a === b;
  return false;
}
