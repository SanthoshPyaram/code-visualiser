import { parse, type CstNode, type IToken, type CstElement } from 'java-parser';
import type { CompileError, StandaloneSignature } from '../types/visualizer';

export type AccessModifier = 'public' | 'protected' | 'private' | 'default';

export interface ImportDecl {
  path: string;
  wildcard: boolean;
  line: number;
}

export interface ParamIR {
  name: string;
  type: string;
  isVarargs?: boolean;
}

export interface FieldIR {
  name: string;
  type: string;
  isStatic: boolean;
  access: AccessModifier;
  initializer?: ExprIR;
  line: number;
}

export interface ConstructorIR {
  params: ParamIR[];
  access: AccessModifier;
  explicitCall?: { kind: 'super' | 'this'; args: ExprIR[]; line: number };
  body: StmtIR[];
  line: number;
}

export interface MethodIR {
  name: string;
  returnType: string;
  isStatic: boolean;
  access: AccessModifier;
  isAbstract?: boolean;
  isDefault?: boolean;
  isOverride?: boolean;
  params: ParamIR[];
  body: StmtIR[];
  line: number;
}

export interface ClassIR {
  name: string;
  fqn?: string;
  packageName?: string;
  imports?: ImportDecl[];
  sourceFile?: string;
  access: AccessModifier;
  superClass?: string;
  interfaces: string[];
  isAbstract: boolean;
  isInterface: boolean;
  isEnum?: boolean;
  enumConstants?: string[];
  fields: FieldIR[];
  constructors: ConstructorIR[];
  methods: Record<string, MethodIR[]>;
  innerClasses: Record<string, ClassIR>;
}

export interface ProgramIR {
  classes: Record<string, ClassIR>;
  mainClassName?: string;
  detectedEntryMode: 'main' | 'standalone';
  standaloneSignature?: StandaloneSignature;
  isProjectMode?: boolean;
  errors: CompileError[];
}

export type StmtIR =
  | { kind: 'block'; stmts: StmtIR[]; line: number }
  | { kind: 'empty'; line: number }
  | {
      kind: 'varDecl';
      type: string;
      declarators: Array<{ name: string; dims: number; init?: ExprIR }>;
      line: number;
    }
  | { kind: 'exprStmt'; expr: ExprIR; line: number }
  | { kind: 'if'; cond: ExprIR; thenBranch: StmtIR; elseBranch?: StmtIR; line: number }
  | { kind: 'while'; cond: ExprIR; body: StmtIR; line: number }
  | { kind: 'doWhile'; body: StmtIR; cond: ExprIR; line: number }
  | {
      kind: 'for';
      initVar?: { type: string; declarators: Array<{ name: string; dims: number; init?: ExprIR }> };
      initExprs?: ExprIR[];
      cond?: ExprIR;
      updates?: ExprIR[];
      body: StmtIR;
      line: number;
    }
  | {
      kind: 'forEach';
      varName: string;
      varType: string;
      iterable: ExprIR;
      body: StmtIR;
      line: number;
    }
  | {
      kind: 'switch';
      expr: ExprIR;
      cases: Array<{ values: ExprIR[] | 'default'; stmts: StmtIR[]; isArrowRule?: boolean }>;
      line: number;
    }
  | {
      kind: 'tryCatch';
      tryBlock: StmtIR;
      catches: Array<{ excTypes: string[]; varName: string; block: StmtIR }>;
      finallyBlock?: StmtIR;
      line: number;
    }
  | { kind: 'throw'; expr: ExprIR; line: number }
  | { kind: 'return'; expr?: ExprIR; line: number }
  | { kind: 'break'; line: number }
  | { kind: 'continue'; line: number };

export type ExprIR =
  | { kind: 'literal'; valueType: 'int' | 'double' | 'boolean' | 'char' | 'string' | 'null'; raw: string; line: number }
  | { kind: 'var'; name: string; line: number }
  | { kind: 'this'; line: number }
  | { kind: 'super'; qualifier?: string; line: number }
  | { kind: 'assign'; target: ExprIR; op: string; value: ExprIR; line: number }
  | { kind: 'binary'; op: string; left: ExprIR; right: ExprIR; line: number }
  | { kind: 'unary'; op: string; prefix: boolean; operand: ExprIR; line: number }
  | { kind: 'ternary'; cond: ExprIR; thenExpr: ExprIR; elseExpr: ExprIR; line: number }
  | { kind: 'cast'; targetType: string; operand: ExprIR; line: number }
  | { kind: 'call'; target?: ExprIR; name: string; args: ExprIR[]; line: number }
  | { kind: 'fieldAccess'; target: ExprIR; field: string; line: number }
  | { kind: 'index'; target: ExprIR; index: ExprIR; line: number }
  | { kind: 'newObject'; className: string; args: ExprIR[]; anonBase?: string; outerTarget?: ExprIR; line: number }
  | { kind: 'newArray'; elementType: string; dimExprs: ExprIR[]; extraDims: number; initializer?: ExprIR; line: number }
  | { kind: 'arrayInit'; elements: ExprIR[]; line: number }
  | { kind: 'lambda'; params: ParamIR[]; exprBody?: ExprIR; blockBody?: StmtIR[]; line: number };

let currentAnonRegistry: ClassIR[] = [];

function isToken(el: CstElement): el is IToken {
  return 'image' in el;
}

function getLine(node?: CstNode | IToken): number {
  if (!node) return 1;
  if ('image' in node) return node.startLine ?? 1;
  return node.location?.startLine ?? 1;
}

function parseChevrotainError(err: unknown): CompileError {
  const msg = err instanceof Error ? err.message : String(err);
  const locMatch = msg.match(/in line:\s*(\d+),\s*column:\s*(\d+)/i);
  const foundMatch = msg.match(/but found:\s*([^\n]+)/i);
  const line = locMatch ? parseInt(locMatch[1], 10) : 1;
  const column = locMatch ? parseInt(locMatch[2], 10) : 1;
  let cleanMsg = 'Syntax error in Java code.';
  if (foundMatch) {
    cleanMsg = `Syntax error near ${foundMatch[1].trim()}`;
  } else if (msg) {
    cleanMsg = msg.split('\n')[0].replace(/^Sad sad panda,?\s*/i, '');
  }
  return { line, column, message: cleanMsg };
}

function extractTypeString(node: CstNode | undefined): string {
  if (!node) return 'Object';
  const ch = node.children as Record<string, CstElement[]>;
  if (ch.Void) return 'void';
  if (ch.unannType?.[0]) return extractTypeString(ch.unannType[0] as CstNode);
  if (ch.localVariableType?.[0]) {
    const lvt = ch.localVariableType[0] as CstNode;
    if ((lvt.children as Record<string, CstElement[]>).Var) return 'var';
    return extractTypeString((lvt.children as Record<string, CstNode[]>).unannType?.[0]);
  }
  if (ch.unannPrimitiveTypeWithOptionalDimsSuffix?.[0]) {
    const p = ch.unannPrimitiveTypeWithOptionalDimsSuffix[0] as CstNode;
    const base = extractTypeString((p.children as Record<string, CstNode[]>).unannPrimitiveType?.[0]);
    const dims = (p.children as Record<string, CstNode[]>).dims?.[0];
    const dimCount = dims ? ((dims.children as Record<string, IToken[]>).LSquare?.length ?? 0) : 0;
    return base + '[]'.repeat(dimCount);
  }
  if (ch.unannPrimitiveType?.[0]) return extractTypeString(ch.unannPrimitiveType[0] as CstNode);
  if (ch.primitiveType?.[0]) return extractTypeString(ch.primitiveType[0] as CstNode);
  if (ch.numericType?.[0]) return extractTypeString(ch.numericType[0] as CstNode);
  if (ch.integralType?.[0]) {
    const it = (ch.integralType[0] as CstNode).children as Record<string, IToken[]>;
    for (const k of ['Int', 'Long', 'Short', 'Byte', 'Char']) {
      if (it[k]?.[0]) return it[k][0].image;
    }
  }
  if (ch.floatingPointType?.[0]) {
    const ft = (ch.floatingPointType[0] as CstNode).children as Record<string, IToken[]>;
    if (ft.Double?.[0]) return 'double';
    if (ft.Float?.[0]) return 'float';
  }
  if (ch.Boolean?.[0]) return 'boolean';
  if (ch.unannReferenceType?.[0]) return extractTypeString(ch.unannReferenceType[0] as CstNode);
  if (ch.referenceType?.[0]) return extractTypeString(ch.referenceType[0] as CstNode);
  if (ch.unannClassOrInterfaceType?.[0]) return extractTypeString(ch.unannClassOrInterfaceType[0] as CstNode);
  if (ch.classOrInterfaceType?.[0]) return extractTypeString(ch.classOrInterfaceType[0] as CstNode);
  if (ch.unannClassType?.[0]) return extractTypeString(ch.unannClassType[0] as CstNode);
  if (ch.classType?.[0]) return extractTypeString(ch.classType[0] as CstNode);

  // Fallback: gather identifiers + LSquare/RSquare
  const tokens: string[] = [];
  const collect = (n: CstNode) => {
    const entries = Object.entries(n.children);
    const all: Array<{ off: number; el: CstElement }> = [];
    for (const [k, arr] of entries) {
      if (k === 'typeArguments' || k === 'typeArgumentsOrDiamond' || k === 'annotation') continue;
      for (const item of arr) {
        const off = isToken(item) ? item.startOffset : item.location?.startOffset ?? 0;
        all.push({ off, el: item });
      }
    }
    all.sort((a, b) => a.off - b.off);
    for (const { el } of all) {
      if (isToken(el)) {
        if (el.image === '[' || el.image === ']' || el.image === '.' || /^[A-Za-z_]\w*$/.test(el.image)) {
          tokens.push(el.image);
        }
      } else {
        collect(el);
      }
    }
  };
  collect(node);
  return tokens.join('') || 'Object';
}

function lowerVariableDeclarators(
  listNode: CstNode,
  baseType: string
): Array<{ name: string; dims: number; init?: ExprIR }> {
  const decls = ((listNode.children as Record<string, CstNode[]>).variableDeclarator ?? []) as CstNode[];
  return decls.map((d) => {
    const idNode = (d.children as Record<string, CstNode[]>).variableDeclaratorId[0];
    const nameTok = (idNode.children as Record<string, IToken[]>).Identifier[0];
    const dimsNode = (idNode.children as Record<string, CstNode[]>).dims?.[0];
    const dims = dimsNode ? ((dimsNode.children as Record<string, IToken[]>).LSquare?.length ?? 0) : 0;
    const initNode = (d.children as Record<string, CstNode[]>).variableInitializer?.[0];
    let init: ExprIR | undefined;
    if (initNode) {
      const ich = initNode.children as Record<string, CstNode[]>;
      if (ich.expression?.[0]) {
        init = lowerExpression(ich.expression[0]);
      } else if (ich.arrayInitializer?.[0]) {
        init = lowerArrayInitializer(ich.arrayInitializer[0]);
      }
    }
    return { name: nameTok.image, dims, init };
  });
}

function lowerArrayInitializer(node: CstNode): ExprIR {
  const line = getLine(node);
  const ch = node.children as Record<string, CstNode[]>;
  const list = ch.variableInitializerList?.[0];
  const elements: ExprIR[] = [];
  if (list) {
    const inits = (list.children as Record<string, CstNode[]>).variableInitializer ?? [];
    for (const vi of inits) {
      const vch = vi.children as Record<string, CstNode[]>;
      if (vch.expression?.[0]) elements.push(lowerExpression(vch.expression[0]));
      else if (vch.arrayInitializer?.[0]) elements.push(lowerArrayInitializer(vch.arrayInitializer[0]));
    }
  }
  return { kind: 'arrayInit', elements, line };
}

function lowerLiteral(node: CstNode): ExprIR {
  const line = getLine(node);
  const ch = node.children as Record<string, CstElement[]>;
  if (ch.integerLiteral?.[0]) {
    const ic = (ch.integerLiteral[0] as CstNode).children as Record<string, IToken[]>;
    const tok = ic.DecimalLiteral?.[0] ?? ic.HexLiteral?.[0] ?? ic.OctalLiteral?.[0] ?? ic.BinaryLiteral?.[0];
    return { kind: 'literal', valueType: 'int', raw: tok?.image ?? '0', line };
  }
  if (ch.floatingPointLiteral?.[0]) {
    const fc = (ch.floatingPointLiteral[0] as CstNode).children as Record<string, IToken[]>;
    const tok = fc.FloatLiteral?.[0] ?? fc.HexFloatLiteral?.[0];
    return { kind: 'literal', valueType: 'double', raw: tok?.image ?? '0.0', line };
  }
  if (ch.booleanLiteral?.[0]) {
    const bc = (ch.booleanLiteral[0] as CstNode).children as Record<string, IToken[]>;
    return { kind: 'literal', valueType: 'boolean', raw: bc.True?.[0] ? 'true' : 'false', line };
  }
  if (ch.CharLiteral?.[0]) {
    return { kind: 'literal', valueType: 'char', raw: (ch.CharLiteral[0] as IToken).image, line };
  }
  if (ch.StringLiteral?.[0]) {
    return { kind: 'literal', valueType: 'string', raw: (ch.StringLiteral[0] as IToken).image, line };
  }
  if (ch.TextBlock?.[0]) {
    return { kind: 'literal', valueType: 'string', raw: (ch.TextBlock[0] as IToken).image, line };
  }
  return { kind: 'literal', valueType: 'null', raw: 'null', line };
}

const PRECEDENCE: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '|': 3,
  '^': 4,
  '&': 5,
  '==': 6,
  '!=': 6,
  '<': 7,
  '>': 7,
  '<=': 7,
  '>=': 7,
  'instanceof': 7,
  '<<': 8,
  '>>': 8,
  '>>>': 8,
  '+': 9,
  '-': 9,
  '*': 10,
  '/': 10,
  '%': 10,
};

function lowerBinaryExpression(node: CstNode): ExprIR {
  const ch = node.children as Record<string, CstElement[]>;
  const line = getLine(node);

  // Gather all items sorted by startOffset
  const items: Array<{ offset: number; kind: string; el: CstElement }> = [];
  for (const [key, list] of Object.entries(ch)) {
    for (const el of list) {
      const offset = isToken(el) ? el.startOffset : el.location?.startOffset ?? 0;
      items.push({ offset, kind: key, el });
    }
  }
  items.sort((a, b) => a.offset - b.offset);

  // Handle assignment: `unaryExpression AssignmentOperator expression`
  const assignIdx = items.findIndex((it) => it.kind === 'AssignmentOperator');
  if (assignIdx !== -1) {
    const lhs = lowerUnaryExpression(items[0].el as CstNode);
    const opTok = items[assignIdx].el as IToken;
    const rhsNode = items.find((it) => it.kind === 'expression')?.el as CstNode;
    const rhs = lowerExpression(rhsNode);
    return { kind: 'assign', target: lhs, op: opTok.image, value: rhs, line };
  }

  // Handle `instanceof`: treat cleanly
  const instIdx = items.findIndex((it) => it.kind === 'Instanceof');
  if (instIdx !== -1) {
    const lhs = lowerUnaryExpression(items[0].el as CstNode);
    const refNode = items.find((it) => it.kind === 'referenceType')?.el as CstNode | undefined;
    const typeStr = extractTypeString(refNode);
    return {
      kind: 'binary',
      op: 'instanceof',
      left: lhs,
      right: { kind: 'literal', valueType: 'string', raw: `"${typeStr}"`, line },
      line,
    };
  }

  // Standard binary operators with precedence climbing (shunting yard)
  const operands: ExprIR[] = [];
  const ops: Array<{ op: string; line: number }> = [];

  const applyTopOp = () => {
    const opInfo = ops.pop()!;
    const right = operands.pop()!;
    const left = operands.pop()!;
    operands.push({ kind: 'binary', op: opInfo.op, left, right, line: opInfo.line });
  };

  for (const item of items) {
    if (item.kind === 'unaryExpression') {
      operands.push(lowerUnaryExpression(item.el as CstNode));
    } else if (item.kind === 'BinaryOperator') {
      const tok = item.el as IToken;
      const op = tok.image;
      const prec = PRECEDENCE[op] ?? 5;
      while (ops.length > 0 && (PRECEDENCE[ops[ops.length - 1].op] ?? 5) >= prec) {
        applyTopOp();
      }
      ops.push({ op, line: tok.startLine ?? line });
    } else if (item.kind === 'shiftOperator') {
      const sn = item.el as CstNode;
      const sch = sn.children as Record<string, IToken[]>;
      const op = sch.Less ? '<<' : sch.Greater && sch.Greater.length === 3 ? '>>>' : '>>';
      const prec = PRECEDENCE[op] ?? 8;
      while (ops.length > 0 && (PRECEDENCE[ops[ops.length - 1].op] ?? 5) >= prec) {
        applyTopOp();
      }
      ops.push({ op, line: getLine(sn) });
    }
  }

  while (ops.length > 0) {
    applyTopOp();
  }

  return operands[0];
}

function lowerUnaryExpression(node: CstNode): ExprIR {
  const ch = node.children as Record<string, CstElement[]>;
  const line = getLine(node);
  const prefixes = ((ch.UnaryPrefixOperator ?? ch.UnaryPrefixOperatorNotPlusMinus) as IToken[] | undefined) ?? [];
  const suffixes = (ch.UnarySuffixOperator as IToken[] | undefined) ?? [];
  const primaryNode = (ch.primary?.[0] as CstNode) ?? (node as CstNode);
  let expr = lowerPrimary(primaryNode);

  for (const suf of suffixes) {
    expr = { kind: 'unary', op: suf.image, prefix: false, operand: expr, line: suf.startLine ?? line };
  }
  for (let i = prefixes.length - 1; i >= 0; i--) {
    const pre = prefixes[i];
    expr = { kind: 'unary', op: pre.image, prefix: true, operand: expr, line: pre.startLine ?? line };
  }
  return expr;
}

function lowerFqnOrRefTypeParts(node: CstNode): string[] {
  const ch = node.children as Record<string, CstNode[]>;
  const parts: string[] = [];
  const first = ch.fqnOrRefTypePartFirst?.[0];
  if (first) {
    const common = (first.children as Record<string, CstNode[]>).fqnOrRefTypePartCommon?.[0];
    const cch = common?.children as Record<string, IToken[]> | undefined;
    const id = cch?.Identifier?.[0]?.image ?? (cch?.Super?.[0] ? 'super' : cch?.This?.[0] ? 'this' : undefined);
    if (id) parts.push(id);
  }
  for (const rest of ch.fqnOrRefTypePartRest ?? []) {
    const common = (rest.children as Record<string, CstNode[]>).fqnOrRefTypePartCommon?.[0];
    const cch = common?.children as Record<string, IToken[]> | undefined;
    const id = cch?.Identifier?.[0]?.image ?? (cch?.Super?.[0] ? 'super' : cch?.This?.[0] ? 'this' : undefined);
    if (id) parts.push(id);
  }
  return parts;
}

function lowerArgumentList(argListNode?: CstNode): ExprIR[] {
  if (!argListNode) return [];
  const exprs = (argListNode.children as Record<string, CstNode[]>).expression ?? [];
  return exprs.map(lowerExpression);
}

function lowerUnqualifiedClassInstance(u: CstNode, line: number, outerTarget?: ExprIR): ExprIR {
  const uch = u.children as Record<string, CstNode[]>;
  const typeNode = uch.classOrInterfaceTypeToInstantiate[0];
  const ids = (typeNode.children as Record<string, IToken[]>).Identifier ?? [];
  const baseName = ids.map((t) => t.image).join('.');
  const args = lowerArgumentList(uch.argumentList?.[0]);
  if (uch.classBody?.[0]) {
    const simpleBase = ids[ids.length - 1]?.image ?? baseName;
    const anonName = `__Anon_${simpleBase}_${currentAnonRegistry.length + 1}`;
    const anonIR: ClassIR = {
      name: anonName,
      access: 'default',
      superClass: baseName,
      interfaces: [baseName],
      isAbstract: false,
      isInterface: false,
      fields: [],
      constructors: [],
      methods: Object.create(null),
      innerClasses: Object.create(null),
    };
    lowerClassBodyInto(uch.classBody[0], anonIR);
    currentAnonRegistry.push(anonIR);
    return { kind: 'newObject', className: anonName, anonBase: baseName, outerTarget, args, line };
  }
  return { kind: 'newObject', className: baseName, outerTarget, args, line };
}

function lowerNewExpression(node: CstNode): ExprIR {
  const line = getLine(node);
  const ch = node.children as Record<string, CstNode[]>;
  if (ch.unqualifiedClassInstanceCreationExpression?.[0]) {
    return lowerUnqualifiedClassInstance(ch.unqualifiedClassInstanceCreationExpression[0], line);
  }
  if (ch.arrayCreationExpression?.[0]) {
    const ac = ch.arrayCreationExpression[0];
    const ach = ac.children as Record<string, CstNode[]>;
    const elementType = extractTypeString(ach.primitiveType?.[0] ?? ach.classOrInterfaceType?.[0]);
    if (ach.arrayCreationExpressionWithoutInitializerSuffix?.[0]) {
      const suf = ach.arrayCreationExpressionWithoutInitializerSuffix[0];
      const sch = suf.children as Record<string, CstNode[]>;
      const dimExprsNode = sch.dimExprs[0];
      const dimExprs = ((dimExprsNode.children as Record<string, CstNode[]>).dimExpr ?? []).map((de) =>
        lowerExpression((de.children as Record<string, CstNode[]>).expression[0])
      );
      const dimsNode = sch.dims?.[0];
      const extraDims = dimsNode ? ((dimsNode.children as Record<string, IToken[]>).LSquare?.length ?? 0) : 0;
      return { kind: 'newArray', elementType, dimExprs, extraDims, line };
    }
    if (ach.arrayCreationWithInitializerSuffix?.[0]) {
      const suf = ach.arrayCreationWithInitializerSuffix[0];
      const sch = suf.children as Record<string, CstNode[]>;
      const dimsNode = sch.dims?.[0];
      const extraDims = dimsNode ? ((dimsNode.children as Record<string, IToken[]>).LSquare?.length ?? 0) : 1;
      const initializer = lowerArrayInitializer(sch.arrayInitializer[0]);
      return { kind: 'newArray', elementType, dimExprs: [], extraDims, initializer, line };
    }
  }
  return { kind: 'literal', valueType: 'null', raw: 'null', line };
}

function lowerPrimary(node: CstNode): ExprIR {
  const ch = node.children as Record<string, CstNode[]>;
  const prefix = ch.primaryPrefix[0];
  const suffixes = ch.primarySuffix ?? [];
  const line = getLine(prefix);
  const pch = prefix.children as Record<string, CstElement[]>;

  let currentExpr: ExprIR;
  let pendingNameParts: string[] | null = null;

  if (pch.literal?.[0]) {
    currentExpr = lowerLiteral(pch.literal[0] as CstNode);
  } else if (pch.This?.[0]) {
    currentExpr = { kind: 'this', line };
  } else if (pch.parenthesisExpression?.[0]) {
    const pe = pch.parenthesisExpression[0] as CstNode;
    currentExpr = lowerExpression((pe.children as Record<string, CstNode[]>).expression[0]);
  } else if (pch.newExpression?.[0]) {
    currentExpr = lowerNewExpression(pch.newExpression[0] as CstNode);
  } else if (pch.castExpression?.[0]) {
    const ce = pch.castExpression[0] as CstNode;
    const cech = ce.children as Record<string, CstNode[]>;
    if (cech.primitiveCastExpression?.[0]) {
      const pce = cech.primitiveCastExpression[0];
      const pceCh = pce.children as Record<string, CstNode[]>;
      const targetType = extractTypeString(pceCh.primitiveType[0]);
      const operand = lowerUnaryExpression(pceCh.unaryExpression[0]);
      currentExpr = { kind: 'cast', targetType, operand, line };
    } else if (cech.referenceTypeCastExpression?.[0]) {
      const rce = cech.referenceTypeCastExpression[0];
      const rceCh = rce.children as Record<string, CstNode[]>;
      const targetType = extractTypeString(rceCh.referenceType[0]);
      const operand = rceCh.unaryExpressionNotPlusMinus?.[0]
        ? lowerUnaryExpression(rceCh.unaryExpressionNotPlusMinus[0])
        : ({ kind: 'literal', valueType: 'null', raw: 'null', line } as ExprIR);
      currentExpr = { kind: 'cast', targetType, operand, line };
    } else {
      currentExpr = { kind: 'literal', valueType: 'null', raw: 'null', line };
    }
  } else if (pch.fqnOrRefType?.[0]) {
    const parts = lowerFqnOrRefTypeParts(pch.fqnOrRefType[0] as CstNode);
    // If first suffix is methodInvocationSuffix, then parts is the method call!
    if (suffixes.length > 0 && (suffixes[0].children as Record<string, unknown>).methodInvocationSuffix) {
      pendingNameParts = parts;
      currentExpr = parts[0] === 'super' ? { kind: 'super', line } : { kind: 'var', name: parts.join('.'), line };
    } else {
      currentExpr =
        parts[0] === 'super'
          ? { kind: 'super', line }
          : parts[0] === 'this'
          ? { kind: 'this', line }
          : { kind: 'var', name: parts[0] ?? '', line };
      for (let i = 1; i < parts.length; i++) {
        currentExpr = { kind: 'fieldAccess', target: currentExpr, field: parts[i], line };
      }
    }
  } else {
    currentExpr = { kind: 'literal', valueType: 'null', raw: 'null', line };
  }

  // Apply primary suffixes left-to-right
  for (let i = 0; i < suffixes.length; i++) {
    const suf = suffixes[i];
    const sch = suf.children as Record<string, CstElement[]>;
    const sLine = getLine(suf);

    if (sch.methodInvocationSuffix?.[0]) {
      const mis = sch.methodInvocationSuffix[0] as CstNode;
      const args = lowerArgumentList((mis.children as Record<string, CstNode[]>).argumentList?.[0]);
      if (i === 0 && pendingNameParts) {
        if (pendingNameParts.length === 1) {
          currentExpr = { kind: 'call', name: pendingNameParts[0], args, line: sLine };
        } else if (pendingNameParts.length >= 3 && pendingNameParts[1] === 'super') {
          let target: ExprIR = { kind: 'super', qualifier: pendingNameParts[0], line: sLine };
          for (let j = 2; j < pendingNameParts.length - 1; j++) {
            target = { kind: 'fieldAccess', target, field: pendingNameParts[j], line: sLine };
          }
          currentExpr = {
            kind: 'call',
            target,
            name: pendingNameParts[pendingNameParts.length - 1],
            args,
            line: sLine,
          };
        } else {
          let target: ExprIR =
            pendingNameParts[0] === 'super'
              ? { kind: 'super', line: sLine }
              : pendingNameParts[0] === 'this'
              ? { kind: 'this', line: sLine }
              : { kind: 'var', name: pendingNameParts[0], line: sLine };
          for (let j = 1; j < pendingNameParts.length - 1; j++) {
            target = { kind: 'fieldAccess', target, field: pendingNameParts[j], line: sLine };
          }
          currentExpr = {
            kind: 'call',
            target,
            name: pendingNameParts[pendingNameParts.length - 1],
            args,
            line: sLine,
          };
        }
        pendingNameParts = null;
      } else if (currentExpr.kind === 'fieldAccess') {
        currentExpr = {
          kind: 'call',
          target: currentExpr.target,
          name: currentExpr.field,
          args,
          line: sLine,
        };
      } else if (currentExpr.kind === 'var') {
        currentExpr = { kind: 'call', name: currentExpr.name, args, line: sLine };
      }
    } else if (sch.unqualifiedClassInstanceCreationExpression?.[0]) {
      currentExpr = lowerUnqualifiedClassInstance(
        sch.unqualifiedClassInstanceCreationExpression[0] as CstNode,
        sLine,
        currentExpr
      );
    } else if (sch.arrayAccessSuffix?.[0]) {
      const aas = sch.arrayAccessSuffix[0] as CstNode;
      const idxExpr = lowerExpression((aas.children as Record<string, CstNode[]>).expression[0]);
      currentExpr = { kind: 'index', target: currentExpr, index: idxExpr, line: sLine };
    } else if (sch.Identifier?.[0]) {
      const fieldName = (sch.Identifier[0] as IToken).image;
      currentExpr = { kind: 'fieldAccess', target: currentExpr, field: fieldName, line: sLine };
    }
  }

  return currentExpr;
}

function lowerConditionalExpression(node: CstNode): ExprIR {
  const ch = node.children as Record<string, CstNode[]>;
  const base = lowerBinaryExpression(ch.binaryExpression[0]);
  if (ch.QuestionMark && ch.expression && ch.expression.length === 2) {
    return {
      kind: 'ternary',
      cond: base,
      thenExpr: lowerExpression(ch.expression[0]),
      elseExpr: lowerExpression(ch.expression[1]),
      line: getLine(node),
    };
  }
  return base;
}

function lowerLambdaExpression(node: CstNode): ExprIR {
  const line = getLine(node);
  const ch = node.children as Record<string, CstNode[]>;
  const params: ParamIR[] = [];

  const lp = ch.lambdaParameters?.[0];
  const lpCh = lp?.children as Record<string, CstElement[]> | undefined;
  if (lpCh?.Identifier?.[0]) {
    params.push({ name: (lpCh.Identifier[0] as IToken).image, type: 'Object' });
  } else if (lpCh?.lambdaParametersWithBraces?.[0]) {
    const pb = lpCh.lambdaParametersWithBraces[0] as CstNode;
    const list = (pb.children as Record<string, CstNode[]>).lambdaParameterList?.[0];
    const listCh = list?.children as Record<string, CstNode[]> | undefined;
    if (listCh?.conciseLambdaParameterList?.[0]) {
      const clp = listCh.conciseLambdaParameterList[0];
      for (const item of (clp.children as Record<string, CstNode[]>).conciseLambdaParameter ?? []) {
        const id = (item.children as Record<string, IToken[]>).Identifier?.[0]?.image;
        if (id) params.push({ name: id, type: 'Object' });
      }
    } else if (listCh?.normalLambdaParameterList?.[0]) {
      const nlp = listCh.normalLambdaParameterList[0];
      for (const item of (nlp.children as Record<string, CstNode[]>).normalLambdaParameter ?? []) {
        const reg = (item.children as Record<string, CstNode[]>).regularLambdaParameter?.[0];
        if (reg) {
          const rCh = reg.children as Record<string, CstNode[]>;
          const pType = rCh.lambdaParameterType?.[0]
            ? extractTypeString((rCh.lambdaParameterType[0].children as Record<string, CstNode[]>).unannType?.[0] ?? rCh.lambdaParameterType[0])
            : 'Object';
          const id = (rCh.variableDeclaratorId?.[0]?.children as Record<string, IToken[]> | undefined)?.Identifier?.[0]?.image;
          if (id) params.push({ name: id, type: pType });
        }
      }
    }
  }

  const lb = ch.lambdaBody?.[0];
  const lbCh = lb?.children as Record<string, CstNode[]> | undefined;
  if (lbCh?.expression?.[0]) {
    return { kind: 'lambda', params, exprBody: lowerExpression(lbCh.expression[0]), line };
  }
  if (lbCh?.block?.[0]) {
    const blk = lowerBlock(lbCh.block[0]);
    return { kind: 'lambda', params, blockBody: blk.kind === 'block' ? blk.stmts : [], line };
  }
  return { kind: 'lambda', params, blockBody: [], line };
}

export function lowerExpression(node: CstNode): ExprIR {
  const ch = node.children as Record<string, CstNode[]>;
  if (ch.conditionalExpression?.[0]) {
    return lowerConditionalExpression(ch.conditionalExpression[0]);
  }
  if (ch.lambdaExpression?.[0]) {
    return lowerLambdaExpression(ch.lambdaExpression[0]);
  }
  return { kind: 'literal', valueType: 'null', raw: 'null', line: getLine(node) };
}

function lowerBlock(node: CstNode): StmtIR {
  const ch = node.children as Record<string, CstNode[]>;
  const stmts: StmtIR[] = [];
  const bs = ch.blockStatements?.[0];
  if (bs) {
    const list = (bs.children as Record<string, CstNode[]>).blockStatement ?? [];
    for (const item of list) {
      const ich = item.children as Record<string, CstNode[]>;
      if (ich.localVariableDeclarationStatement?.[0]) {
        const lvds = ich.localVariableDeclarationStatement[0];
        const lvd = (lvds.children as Record<string, CstNode[]>).localVariableDeclaration[0];
        const lvdCh = lvd.children as Record<string, CstNode[]>;
        const typeStr = extractTypeString(lvdCh.localVariableType[0]);
        const declarators = lowerVariableDeclarators(lvdCh.variableDeclaratorList[0], typeStr);
        stmts.push({ kind: 'varDecl', type: typeStr, declarators, line: getLine(lvds) });
      } else if (ich.statement?.[0]) {
        stmts.push(lowerStatement(ich.statement[0]));
      }
    }
  }
  return { kind: 'block', stmts, line: getLine(node) };
}

function lowerStatement(node: CstNode): StmtIR {
  const ch = node.children as Record<string, CstNode[]>;
  const line = getLine(node);

  if (ch.ifStatement?.[0]) {
    const ifs = ch.ifStatement[0];
    const ich = ifs.children as Record<string, CstNode[]>;
    const cond = lowerExpression(ich.expression[0]);
    const thenBranch = lowerStatement(ich.statement[0]);
    const elseBranch = ich.statement[1] ? lowerStatement(ich.statement[1]) : undefined;
    return { kind: 'if', cond, thenBranch, elseBranch, line: getLine(ifs) };
  }

  if (ch.whileStatement?.[0]) {
    const ws = ch.whileStatement[0];
    const wch = ws.children as Record<string, CstNode[]>;
    return {
      kind: 'while',
      cond: lowerExpression(wch.expression[0]),
      body: lowerStatement(wch.statement[0]),
      line: getLine(ws),
    };
  }

  if (ch.forStatement?.[0]) {
    const fs = ch.forStatement[0];
    const fch = fs.children as Record<string, CstNode[]>;
    if (fch.basicForStatement?.[0]) {
      const bfs = fch.basicForStatement[0];
      const bch = bfs.children as Record<string, CstNode[]>;
      let initVar: { type: string; declarators: Array<{ name: string; dims: number; init?: ExprIR }> } | undefined;
      let initExprs: ExprIR[] | undefined;

      if (bch.forInit?.[0]) {
        const fi = bch.forInit[0];
        const fich = fi.children as Record<string, CstNode[]>;
        if (fich.localVariableDeclaration?.[0]) {
          const lvd = fich.localVariableDeclaration[0];
          const lvdCh = lvd.children as Record<string, CstNode[]>;
          const typeStr = extractTypeString(lvdCh.localVariableType[0]);
          initVar = {
            type: typeStr,
            declarators: lowerVariableDeclarators(lvdCh.variableDeclaratorList[0], typeStr),
          };
        } else if (fich.statementExpressionList?.[0]) {
          const sel = fich.statementExpressionList[0];
          initExprs = ((sel.children as Record<string, CstNode[]>).statementExpression ?? []).map((se) =>
            lowerExpression((se.children as Record<string, CstNode[]>).expression[0])
          );
        }
      }

      const cond = bch.expression?.[0] ? lowerExpression(bch.expression[0]) : undefined;
      const updates = bch.forUpdate?.[0]
        ? (
            (
              (bch.forUpdate[0].children as Record<string, CstNode[]>).statementExpressionList[0]
                .children as Record<string, CstNode[]>
            ).statementExpression ?? []
          ).map((se) => lowerExpression((se.children as Record<string, CstNode[]>).expression[0]))
        : undefined;

      return {
        kind: 'for',
        initVar,
        initExprs,
        cond,
        updates,
        body: lowerStatement(bch.statement[0]),
        line: getLine(bfs),
      };
    }

    if (fch.enhancedForStatement?.[0]) {
      const efs = fch.enhancedForStatement[0];
      const ech = efs.children as Record<string, CstNode[]>;
      const lvd = ech.localVariableDeclaration[0];
      const lvdCh = lvd.children as Record<string, CstNode[]>;
      const varType = extractTypeString(lvdCh.localVariableType[0]);
      const decls = lowerVariableDeclarators(lvdCh.variableDeclaratorList[0], varType);
      return {
        kind: 'forEach',
        varName: decls[0]?.name ?? '_item',
        varType,
        iterable: lowerExpression(ech.expression[0]),
        body: lowerStatement(ech.statement[0]),
        line: getLine(efs),
      };
    }
  }

  if (ch.labeledStatement?.[0]) {
    return lowerStatement((ch.labeledStatement[0].children as Record<string, CstNode[]>).statement[0]);
  }

  if (ch.statementWithoutTrailingSubstatement?.[0]) {
    const sw = ch.statementWithoutTrailingSubstatement[0];
    const sch = sw.children as Record<string, CstNode[]>;
    if (sch.block?.[0]) return lowerBlock(sch.block[0]);
    if (sch.emptyStatement?.[0]) return { kind: 'empty', line: getLine(sch.emptyStatement[0]) };
    if (sch.expressionStatement?.[0]) {
      const es = sch.expressionStatement[0];
      const se = (es.children as Record<string, CstNode[]>).statementExpression[0];
      const expr = lowerExpression((se.children as Record<string, CstNode[]>).expression[0]);
      return { kind: 'exprStmt', expr, line: getLine(es) };
    }
    if (sch.returnStatement?.[0]) {
      const rs = sch.returnStatement[0];
      const rch = rs.children as Record<string, CstNode[]>;
      return {
        kind: 'return',
        expr: rch.expression?.[0] ? lowerExpression(rch.expression[0]) : undefined,
        line: getLine(rs),
      };
    }
    if (sch.breakStatement?.[0]) return { kind: 'break', line: getLine(sch.breakStatement[0]) };
    if (sch.continueStatement?.[0]) return { kind: 'continue', line: getLine(sch.continueStatement[0]) };
    if (sch.doStatement?.[0]) {
      const ds = sch.doStatement[0];
      const dch = ds.children as Record<string, CstNode[]>;
      return {
        kind: 'doWhile',
        body: lowerStatement(dch.statement[0]),
        cond: lowerExpression(dch.expression[0]),
        line: getLine(ds),
      };
    }
    if (sch.switchStatement?.[0]) {
      const ss = sch.switchStatement[0];
      const ssch = ss.children as Record<string, CstNode[]>;
      const expr = lowerExpression(ssch.expression[0]);
      const sb = ssch.switchBlock[0];
      const sbch = sb.children as Record<string, CstNode[]>;
      const cases: Array<{ values: ExprIR[] | 'default'; stmts: StmtIR[]; isArrowRule?: boolean }> = [];

      if (sbch.switchBlockStatementGroup) {
        for (const grp of sbch.switchBlockStatementGroup) {
          const gch = grp.children as Record<string, CstNode[]>;
          const labels = gch.switchLabel ?? [];
          let values: ExprIR[] | 'default' = [];
          for (const lbl of labels) {
            const lch = lbl.children as Record<string, CstElement[]>;
            if (lch.Default) {
              values = 'default';
            } else if (lch.caseConstant && values !== 'default') {
              for (const cc of lch.caseConstant as CstNode[]) {
                const ce = (cc.children as Record<string, CstNode[]>).conditionalExpression[0];
                values.push(lowerConditionalExpression(ce));
              }
            }
          }
          const stmts: StmtIR[] = [];
          const bs = gch.blockStatements?.[0];
          if (bs) {
            for (const item of (bs.children as Record<string, CstNode[]>).blockStatement ?? []) {
              const ich = item.children as Record<string, CstNode[]>;
              if (ich.localVariableDeclarationStatement?.[0]) {
                const lvds = ich.localVariableDeclarationStatement[0];
                const lvd = (lvds.children as Record<string, CstNode[]>).localVariableDeclaration[0];
                const lvdCh = lvd.children as Record<string, CstNode[]>;
                const typeStr = extractTypeString(lvdCh.localVariableType[0]);
                stmts.push({
                  kind: 'varDecl',
                  type: typeStr,
                  declarators: lowerVariableDeclarators(lvdCh.variableDeclaratorList[0], typeStr),
                  line: getLine(lvds),
                });
              } else if (ich.statement?.[0]) {
                stmts.push(lowerStatement(ich.statement[0]));
              }
            }
          }
          cases.push({ values, stmts });
        }
      }

      if (sbch.switchRule) {
        for (const rule of sbch.switchRule) {
          const rch = rule.children as Record<string, CstNode[]>;
          const lbl = rch.switchLabel[0];
          const lch = lbl.children as Record<string, CstElement[]>;
          let values: ExprIR[] | 'default' = [];
          if (lch.Default) values = 'default';
          else if (lch.caseConstant) {
            values = (lch.caseConstant as CstNode[]).map((cc) =>
              lowerConditionalExpression((cc.children as Record<string, CstNode[]>).conditionalExpression[0])
            );
          }
          const stmts: StmtIR[] = [];
          if (rch.block?.[0]) stmts.push(lowerBlock(rch.block[0]));
          else if (rch.expression?.[0]) {
            stmts.push({ kind: 'exprStmt', expr: lowerExpression(rch.expression[0]), line: getLine(rule) });
          }
          cases.push({ values, stmts, isArrowRule: true });
        }
      }

      return { kind: 'switch', expr, cases, line: getLine(ss) };
    }
    if (sch.throwStatement?.[0]) {
      const ts = sch.throwStatement[0];
      const tch = ts.children as Record<string, CstNode[]>;
      return { kind: 'throw', expr: lowerExpression(tch.expression[0]), line: getLine(ts) };
    }
    if (sch.tryStatement?.[0]) {
      const ts = sch.tryStatement[0];
      const tch = ts.children as Record<string, CstNode[]>;
      const tryBlock = tch.block?.[0] ? lowerBlock(tch.block[0]) : ({ kind: 'block', stmts: [], line: getLine(ts) } as StmtIR);
      const catches: Array<{ excTypes: string[]; varName: string; block: StmtIR }> = [];
      const catchClauses = (tch.catches?.[0]?.children as Record<string, CstNode[]> | undefined)?.catchClause ?? [];
      for (const cc of catchClauses) {
        const cch = cc.children as Record<string, CstNode[]>;
        const fp = cch.catchFormalParameter?.[0];
        const fpCh = fp?.children as Record<string, CstNode[]> | undefined;
        const ct = fpCh?.catchType?.[0];
        const cTypes = ((ct?.children as Record<string, CstNode[]> | undefined)?.unannClassType ?? []).map((u) =>
          extractTypeString(u)
        );
        const vId = fpCh?.variableDeclaratorId?.[0];
        const varName = ((vId?.children as Record<string, IToken[]> | undefined)?.Identifier?.[0]?.image) ?? 'e';
        const cBlock = cch.block?.[0] ? lowerBlock(cch.block[0]) : ({ kind: 'block', stmts: [], line: getLine(cc) } as StmtIR);
        catches.push({ excTypes: cTypes.length > 0 ? cTypes : ['Exception'], varName, block: cBlock });
      }
      const fin = tch.finally?.[0];
      const finBlock = (fin?.children as Record<string, CstNode[]> | undefined)?.block?.[0];
      return {
        kind: 'tryCatch',
        tryBlock,
        catches,
        finallyBlock: finBlock ? lowerBlock(finBlock) : undefined,
        line: getLine(ts),
      };
    }
  }

  return { kind: 'empty', line };
}

function lowerFormalParameters(fplNode?: CstNode): ParamIR[] {
  if (!fplNode) return [];
  const params: ParamIR[] = [];
  const fps = (fplNode.children as Record<string, CstNode[]>).formalParameter ?? [];
  for (const fp of fps) {
    const fch = fp.children as Record<string, CstNode[]>;
    const reg = fch.variableParaRegularParameter?.[0];
    if (reg) {
      const rch = reg.children as Record<string, CstNode[]>;
      let pType = extractTypeString(rch.unannType[0]);
      const idNode = rch.variableDeclaratorId[0];
      const name = (idNode.children as Record<string, IToken[]>).Identifier[0].image;
      const dimsNode = (idNode.children as Record<string, CstNode[]>).dims?.[0];
      if (dimsNode) {
        const dc = (dimsNode.children as Record<string, IToken[]>).LSquare?.length ?? 0;
        pType += '[]'.repeat(dc);
      }
      params.push({ name, type: pType });
    } else if (fch.variableArityParameter?.[0]) {
      const vap = fch.variableArityParameter[0];
      const vch = vap.children as Record<string, CstNode[]>;
      const baseType = extractTypeString(vch.unannType[0]);
      const name = (vch.Identifier[0] as unknown as IToken).image;
      params.push({ name, type: `${baseType}[]`, isVarargs: true });
    }
  }
  return params;
}

function extractAccessModifier(mods: CstNode[] = [], defaultAccess: AccessModifier = 'default'): AccessModifier {
  for (const m of mods) {
    const ch = m.children as Record<string, IToken[]>;
    if (ch.Public) return 'public';
    if (ch.Protected) return 'protected';
    if (ch.Private) return 'private';
  }
  return defaultAccess;
}

function lowerClassDeclaration(normalClass: CstNode, outerClassMods: CstNode[] = []): ClassIR {
  const ch = normalClass.children as Record<string, CstElement[]>;
  const typeId = ch.typeIdentifier[0] as CstNode;
  const className = (typeId.children as Record<string, IToken[]>).Identifier[0].image;

  const classMods = [...outerClassMods, ...((ch.classModifier ?? []) as CstNode[])];
  const isAbstract = classMods.some((m) => Boolean((m.children as Record<string, IToken[]>).Abstract));
  const access = extractAccessModifier(classMods, 'default');

  let superClass: string | undefined;
  const extNode = ch.classExtends?.[0] as CstNode | undefined;
  if (extNode) {
    const clsType = (extNode.children as Record<string, CstNode[]>).classType?.[0];
    const ids = (clsType?.children as Record<string, IToken[]> | undefined)?.Identifier ?? [];
    if (ids.length > 0) superClass = ids.map((t) => t.image).join('.');
  }

  const interfaces: string[] = [];
  const implNode = ch.classImplements?.[0] as CstNode | undefined;
  if (implNode) {
    const itl = (implNode.children as Record<string, CstNode[]>).interfaceTypeList?.[0];
    const iTypes = (itl?.children as Record<string, CstNode[]> | undefined)?.interfaceType ?? [];
    for (const it of iTypes) {
      const clsType = (it.children as Record<string, CstNode[]>).classType?.[0];
      const ids = (clsType?.children as Record<string, IToken[]> | undefined)?.Identifier ?? [];
      if (ids.length > 0) interfaces.push(ids.map((t) => t.image).join('.'));
    }
  }

  const classIR: ClassIR = {
    name: className,
    access,
    superClass,
    interfaces,
    isAbstract,
    isInterface: false,
    fields: [],
    constructors: [],
    methods: Object.create(null),
    innerClasses: Object.create(null),
  };

  const classBody = ch.classBody[0] as CstNode;
  lowerClassBodyInto(classBody, classIR);
  return classIR;
}

function lowerClassBodyInto(classBody: CstNode, classIR: ClassIR): void {
  const bodyDecls = ((classBody.children as Record<string, CstNode[]>).classBodyDeclaration ?? []) as CstNode[];

  for (const decl of bodyDecls) {
    const dch = decl.children as Record<string, CstNode[]>;
    if (dch.constructorDeclaration?.[0]) {
      const cd = dch.constructorDeclaration[0];
      const cdCh = cd.children as Record<string, CstNode[]>;
      const declor = cdCh.constructorDeclarator[0];
      const params = lowerFormalParameters((declor.children as Record<string, CstNode[]>).formalParameterList?.[0]);
      const cbody = cdCh.constructorBody[0];
      const cbodyCh = cbody.children as Record<string, CstNode[]>;

      let explicitCall: ConstructorIR['explicitCall'];
      const eci = cbodyCh.explicitConstructorInvocation?.[0];
      if (eci) {
        const ueci = (eci.children as Record<string, CstNode[]>).unqualifiedExplicitConstructorInvocation?.[0];
        if (ueci) {
          const uCh = ueci.children as Record<string, CstElement[]>;
          const kind = uCh.Super ? 'super' : 'this';
          const args = lowerArgumentList(uCh.argumentList?.[0] as CstNode | undefined);
          explicitCall = { kind, args, line: getLine(eci) };
        }
      }

      const stmts: StmtIR[] = [];
      const bs = cbodyCh.blockStatements?.[0];
      if (bs) {
        for (const item of (bs.children as Record<string, CstNode[]>).blockStatement ?? []) {
          const ich = item.children as Record<string, CstNode[]>;
          if (ich.localVariableDeclarationStatement?.[0]) {
            const lvds = ich.localVariableDeclarationStatement[0];
            const lvd = (lvds.children as Record<string, CstNode[]>).localVariableDeclaration[0];
            const lvdCh = lvd.children as Record<string, CstNode[]>;
            const typeStr = extractTypeString(lvdCh.localVariableType[0]);
            stmts.push({
              kind: 'varDecl',
              type: typeStr,
              declarators: lowerVariableDeclarators(lvdCh.variableDeclaratorList[0], typeStr),
              line: getLine(lvds),
            });
          } else if (ich.statement?.[0]) {
            stmts.push(lowerStatement(ich.statement[0]));
          }
        }
      }
      const ctorMods = cdCh.constructorModifier ?? [];
      const ctorAccess = extractAccessModifier(ctorMods, 'default');
      classIR.constructors.push({ params, access: ctorAccess, explicitCall, body: stmts, line: getLine(cd) });
      continue;
    }

    const member = dch.classMemberDeclaration?.[0];
    if (!member) continue;
    const mch = member.children as Record<string, CstNode[]>;

    if (mch.fieldDeclaration?.[0]) {
      const fd = mch.fieldDeclaration[0];
      const fch = fd.children as Record<string, CstNode[]>;
      const mods = fch.fieldModifier ?? [];
      const isStatic = mods.some((m) => Boolean((m.children as Record<string, IToken[]>).Static));
      const fAccess = extractAccessModifier(mods, 'default');
      const baseType = extractTypeString(fch.unannType[0]);
      const decls = lowerVariableDeclarators(fch.variableDeclaratorList[0], baseType);
      for (const d of decls) {
        classIR.fields.push({
          name: d.name,
          type: baseType + '[]'.repeat(d.dims),
          isStatic,
          access: fAccess,
          initializer: d.init,
          line: getLine(fd),
        });
      }
    } else if (mch.methodDeclaration?.[0]) {
      const md = mch.methodDeclaration[0];
      const mdCh = md.children as Record<string, CstNode[]>;
      const mods = mdCh.methodModifier ?? [];
      const isStatic = mods.some((m) => Boolean((m.children as Record<string, IToken[]>).Static));
      const isAbstractMethod = mods.some((m) => Boolean((m.children as Record<string, IToken[]>).Abstract));
      const mAccess = extractAccessModifier(mods, 'default');
      const isOverride = mods.some((m) => {
        const ann = (m.children as Record<string, CstNode[]>).annotation?.[0];
        const tn = (ann?.children as Record<string, CstNode[]> | undefined)?.typeName?.[0];
        const ids = (tn?.children as Record<string, IToken[]> | undefined)?.Identifier ?? [];
        return ids.some((tok) => tok.image === 'Override');
      });
      const header = mdCh.methodHeader[0];
      const hch = header.children as Record<string, CstNode[]>;
      const returnType = extractTypeString(hch.result[0]);
      const declarator = hch.methodDeclarator[0];
      const dch2 = declarator.children as Record<string, CstElement[]>;
      const name = (dch2.Identifier[0] as IToken).image;
      const params = lowerFormalParameters(dch2.formalParameterList?.[0] as CstNode | undefined);
      const mbody = mdCh.methodBody[0];
      const mbCh = mbody.children as Record<string, CstNode[]>;
      const blockStmt = mbCh.block?.[0] ? lowerBlock(mbCh.block[0]) : { kind: 'block' as const, stmts: [], line: getLine(md) };
      const body = blockStmt.kind === 'block' ? blockStmt.stmts : [];

      if (!Object.prototype.hasOwnProperty.call(classIR.methods, name)) classIR.methods[name] = [];
      classIR.methods[name].push({
        name,
        returnType,
        isStatic,
        access: mAccess,
        isAbstract: isAbstractMethod,
        isOverride,
        params,
        body,
        line: getLine(md),
      });
    } else {
      lowerNestedTypeMember(classIR, mch, false);
    }
  }
}

/** Lowers nested class, enum, or interface members into container.innerClasses (JLS §9.5: interface member types default to public). */
function lowerNestedTypeMember(container: ClassIR, mch: Record<string, CstNode[]>, defaultPublic: boolean): void {
  let innerIR: ClassIR | undefined;
  if (mch.classDeclaration?.[0]) {
    const cdInner = mch.classDeclaration[0].children as Record<string, CstNode[]>;
    const innerNormal = cdInner.normalClassDeclaration?.[0];
    if (innerNormal) {
      innerIR = lowerClassDeclaration(innerNormal, cdInner.classModifier ?? []);
    } else if (cdInner.enumDeclaration?.[0]) {
      innerIR = lowerEnumDeclaration(cdInner.enumDeclaration[0], cdInner.classModifier ?? []);
    }
  } else if (mch.interfaceDeclaration?.[0]) {
    const idInner = mch.interfaceDeclaration[0].children as Record<string, CstNode[]>;
    const innerIface = idInner.normalInterfaceDeclaration?.[0];
    if (innerIface) {
      innerIR = lowerInterfaceDeclaration(innerIface, idInner.interfaceModifier ?? []);
    }
  }
  if (innerIR) {
    if (defaultPublic && innerIR.access === 'default') innerIR.access = 'public';
    container.innerClasses[innerIR.name] = innerIR;
  }
}

function lowerEnumDeclaration(enumDecl: CstNode, outerMods: CstNode[] = []): ClassIR {
  const ch = enumDecl.children as Record<string, CstElement[]>;
  const typeId = ch.typeIdentifier[0] as CstNode;
  const enumName = (typeId.children as Record<string, IToken[]>).Identifier[0].image;
  const eb = ch.enumBody?.[0] as CstNode | undefined;
  const ecl = (eb?.children as Record<string, CstNode[]> | undefined)?.enumConstantList?.[0];
  const ecNodes = (ecl?.children as Record<string, CstNode[]> | undefined)?.enumConstant ?? [];
  const enumConstants = ecNodes
    .map((ec) => ((ec.children as Record<string, IToken[]>).Identifier?.[0]?.image))
    .filter((x): x is string => Boolean(x));

  return {
    name: enumName,
    access: extractAccessModifier(outerMods, 'default'),
    interfaces: [],
    isAbstract: false,
    isInterface: false,
    isEnum: true,
    enumConstants,
    fields: [],
    constructors: [],
    methods: Object.create(null),
    innerClasses: Object.create(null),
  };
}

function lowerInterfaceDeclaration(normalIface: CstNode, outerIfaceMods: CstNode[] = []): ClassIR {
  const ch = normalIface.children as Record<string, CstElement[]>;
  const typeId = ch.typeIdentifier[0] as CstNode;
  const ifaceName = (typeId.children as Record<string, IToken[]>).Identifier[0].image;
  const ifaceAccess = extractAccessModifier([...outerIfaceMods, ...((ch.interfaceModifier ?? []) as CstNode[])], 'default');

  const interfaces: string[] = [];
  const extNode = (ch.interfaceExtends?.[0] ?? ch.extendsInterfaces?.[0]) as CstNode | undefined;
  if (extNode) {
    const itl = (extNode.children as Record<string, CstNode[]>).interfaceTypeList?.[0];
    const iTypes = (itl?.children as Record<string, CstNode[]> | undefined)?.interfaceType ?? [];
    for (const it of iTypes) {
      const clsType = (it.children as Record<string, CstNode[]>).classType?.[0];
      const ids = (clsType?.children as Record<string, IToken[]> | undefined)?.Identifier ?? [];
      if (ids.length > 0) interfaces.push(ids.map((t) => t.image).join('.'));
    }
  }

  const classIR: ClassIR = {
    name: ifaceName,
    access: ifaceAccess,
    interfaces,
    isAbstract: true,
    isInterface: true,
    fields: [],
    constructors: [],
    methods: Object.create(null),
    innerClasses: Object.create(null),
  };

  const ifaceBody = ch.interfaceBody?.[0] as CstNode | undefined;
  const members = ((ifaceBody?.children as Record<string, CstNode[]> | undefined)?.interfaceMemberDeclaration ?? []) as CstNode[];
  for (const m of members) {
    const mch = m.children as Record<string, CstNode[]>;
    if (mch.constantDeclaration?.[0]) {
      const cd = mch.constantDeclaration[0];
      const cdCh = cd.children as Record<string, CstNode[]>;
      const baseType = extractTypeString(cdCh.unannType[0]);
      const decls = lowerVariableDeclarators(cdCh.variableDeclaratorList[0], baseType);
      for (const d of decls) {
        classIR.fields.push({
          name: d.name,
          type: baseType + '[]'.repeat(d.dims),
          isStatic: true,
          access: 'public',
          initializer: d.init,
          line: getLine(cd),
        });
      }
    } else if (mch.interfaceMethodDeclaration?.[0]) {
      const imd = mch.interfaceMethodDeclaration[0];
      const imdCh = imd.children as Record<string, CstNode[]>;
      const mods = imdCh.interfaceMethodModifier ?? [];
      const isStatic = mods.some((md) => Boolean((md.children as Record<string, IToken[]>).Static));
      const isDefault = mods.some((md) => Boolean((md.children as Record<string, IToken[]>).Default));
      const isPrivate = mods.some((md) => Boolean((md.children as Record<string, IToken[]>).Private));
      const header = imdCh.methodHeader[0];
      const hch = header.children as Record<string, CstNode[]>;
      const returnType = extractTypeString(hch.result[0]);
      const declarator = hch.methodDeclarator[0];
      const dch2 = declarator.children as Record<string, CstElement[]>;
      const name = (dch2.Identifier[0] as IToken).image;
      const params = lowerFormalParameters(dch2.formalParameterList?.[0] as CstNode | undefined);
      const mbody = imdCh.methodBody[0];
      const mbCh = mbody.children as Record<string, CstNode[]>;
      const hasBlock = Boolean(mbCh.block?.[0]);
      const blockStmt = mbCh.block?.[0] ? lowerBlock(mbCh.block[0]) : { kind: 'block' as const, stmts: [], line: getLine(imd) };
      const body = blockStmt.kind === 'block' ? blockStmt.stmts : [];

      if (!Object.prototype.hasOwnProperty.call(classIR.methods, name)) classIR.methods[name] = [];
      classIR.methods[name].push({
        name,
        returnType,
        isStatic,
        access: isPrivate ? 'private' : 'public',
        isAbstract: !isDefault && !isStatic && !isPrivate && !hasBlock,
        isDefault,
        params,
        body,
        line: getLine(imd),
      });
    } else {
      lowerNestedTypeMember(classIR, mch, true);
    }
  }

  return classIR;
}

function lowerPackageAndImports(unit?: CstNode): { packageName: string; imports: ImportDecl[] } {
  if (!unit) return { packageName: '', imports: [] };
  const uch = unit.children as Record<string, CstNode[]>;
  let packageName = '';
  const pkgNode = uch.packageDeclaration?.[0];
  if (pkgNode) {
    const ids = (pkgNode.children as Record<string, IToken[]>).Identifier ?? [];
    packageName = ids.map((i) => i.image).join('.');
  }
  const imports: ImportDecl[] = [];
  for (const imp of uch.importDeclaration ?? []) {
    const ich = imp.children as Record<string, CstElement[]>;
    const pkgOrType = ich.packageOrTypeName?.[0] as CstNode | undefined;
    const ids = (pkgOrType?.children as Record<string, IToken[]> | undefined)?.Identifier ?? [];
    if (ids.length > 0) {
      imports.push({
        path: ids.map((i) => i.image).join('.'),
        wildcard: Boolean(ich.Star),
        line: getLine(imp),
      });
    }
  }
  return { packageName, imports };
}

function lookupClassInRegistry(
  classes: Record<string, ClassIR>,
  caller: ClassIR,
  typeName?: string
): ClassIR | undefined {
  if (!typeName) return undefined;
  const clean = typeName.replace(/<.*>$/, '').trim();
  if (!clean) return undefined;
  if (Object.prototype.hasOwnProperty.call(classes, clean)) return classes[clean];
  const pkg = caller.packageName ?? '';
  if (pkg && Object.prototype.hasOwnProperty.call(classes, `${pkg}.${clean}`)) {
    return classes[`${pkg}.${clean}`];
  }
  if (Object.prototype.hasOwnProperty.call(caller.innerClasses, clean)) {
    return caller.innerClasses[clean];
  }
  for (const imp of caller.imports ?? []) {
    if (!imp.wildcard && imp.path.endsWith(`.${clean}`) && Object.prototype.hasOwnProperty.call(classes, imp.path)) {
      return classes[imp.path];
    }
    if (!imp.wildcard && clean.includes('.')) {
      const firstPart = clean.split('.')[0];
      if (imp.path.endsWith(`.${firstPart}`) && Object.prototype.hasOwnProperty.call(classes, imp.path)) {
        const outer = classes[imp.path];
        const innerName = clean.slice(firstPart.length + 1);
        if (outer && Object.prototype.hasOwnProperty.call(outer.innerClasses, innerName)) {
          return outer.innerClasses[innerName];
        }
      }
    }
    if (imp.wildcard && Object.prototype.hasOwnProperty.call(classes, `${imp.path}.${clean}`)) {
      return classes[`${imp.path}.${clean}`];
    }
  }
  return undefined;
}

function validateOverrideAnnotations(classes: Record<string, ClassIR>): CompileError[] {
  const overrideErrors: CompileError[] = [];
  const objectBaseMethods: Array<{ name: string; paramCount: number }> = [
    { name: 'toString', paramCount: 0 },
    { name: 'equals', paramCount: 1 },
    { name: 'hashCode', paramCount: 0 },
  ];

  const hasSuperMethod = (
    cls: ClassIR,
    methodName: string,
    paramCount: number,
    visited = new Set<string>()
  ): { found: boolean; allParentsKnown: boolean } => {
    if (objectBaseMethods.some((om) => om.name === methodName && om.paramCount === paramCount)) {
      return { found: true, allParentsKnown: true };
    }
    let allKnown = true;
    const checkType = (origin: ClassIR, typeName?: string): boolean => {
      if (!typeName) return false;
      const target = lookupClassInRegistry(classes, origin, typeName);
      if (!target) {
        allKnown = false;
        return false;
      }
      const visitKey = target.fqn ?? target.name;
      if (visited.has(visitKey)) return false;
      visited.add(visitKey);
      const list = Object.prototype.hasOwnProperty.call(target.methods, methodName) ? target.methods[methodName] : [];
      if (list.some((m) => !m.isStatic && m.params.length === paramCount)) {
        return true;
      }
      if (target.superClass && checkType(target, target.superClass)) return true;
      for (const iface of target.interfaces) {
        if (checkType(target, iface)) return true;
      }
      return false;
    };
    if (cls.superClass && checkType(cls, cls.superClass)) return { found: true, allParentsKnown: allKnown };
    for (const iface of cls.interfaces) {
      if (checkType(cls, iface)) return { found: true, allParentsKnown: allKnown };
    }
    return { found: false, allParentsKnown: allKnown };
  };

  const seenCls = new Set<ClassIR>();
  for (const cls of Object.values(classes)) {
    if (seenCls.has(cls)) continue;
    seenCls.add(cls);
    for (const mList of Object.values(cls.methods)) {
      for (const m of mList) {
        if (!m.isOverride) continue;
        if (m.isStatic) {
          overrideErrors.push({
            line: m.line,
            file: cls.sourceFile,
            message: `@Override error: static method "${m.name}" cannot override an instance method.`,
          });
          continue;
        }
        const check = hasSuperMethod(cls, m.name, m.params.length);
        if (!check.found && check.allParentsKnown) {
          overrideErrors.push({
            line: m.line,
            file: cls.sourceFile,
            message: `@Override error on "${m.name}": method does not override or implement a method from any superclass or interface.`,
          });
        }
      }
    }
  }
  return overrideErrors;
}

const BUILTIN_NAMESPACE_ROOTS = new Set<string>([
  'System',
  'Math',
  'Integer',
  'Long',
  'Double',
  'Float',
  'Short',
  'Byte',
  'Boolean',
  'Character',
  'String',
  'Arrays',
  'Collections',
  'List',
  'ArrayList',
  'LinkedList',
  'Stack',
  'Queue',
  'Deque',
  'PriorityQueue',
  'HashMap',
  'Map',
  'TreeMap',
  'LinkedHashMap',
  'HashSet',
  'Set',
  'TreeSet',
  'LinkedHashSet',
  'StringBuilder',
  'StringBuffer',
  'Scanner',
  'BufferedReader',
  'InputStreamReader',
  'Comparator',
  'Object',
  'Class',
  'Thread',
  'Runtime',
  'Objects',
  'Optional',
  'Exception',
  'RuntimeException',
  'NullPointerException',
  'IllegalArgumentException',
  'ArithmeticException',
  'IndexOutOfBoundsException',
  'ArrayIndexOutOfBoundsException',
  'StringIndexOutOfBoundsException',
  'java',
  'javax',
]);

const OBJECT_BASE_METHODS: Array<{ name: string; paramCount: number }> = [
  { name: 'toString', paramCount: 0 },
  { name: 'equals', paramCount: 1 },
  { name: 'hashCode', paramCount: 0 },
  { name: 'getClass', paramCount: 0 },
  { name: 'getMessage', paramCount: 0 },
  { name: 'printStackTrace', paramCount: 0 },
];

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

function suggestClosestSymbol(target: string, candidates: Iterable<string>): string | undefined {
  let best: string | undefined;
  let bestScore = 3;
  const tLow = target.toLowerCase();
  for (const c of candidates) {
    if (c === target) continue;
    const cLow = c.toLowerCase();
    // Prefer genuine prefix abbreviations (e.g. "m" -> "mid") over unrelated single-char substitutions ("m" -> "e")
    if (cLow.startsWith(tLow) && c.length - target.length <= 4) {
      const score = 0.5 + (c.length - target.length) * 0.1;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
      continue;
    }
    if (target.length < 2) continue;
    const d = editDistance(tLow, cLow);
    if (d <= 2 && d < bestScore) {
      bestScore = d;
      best = c;
    }
  }
  return best;
}

function isPrimitiveTypeName(t: string): boolean {
  const c = t.trim();
  return (
    c === 'int' ||
    c === 'long' ||
    c === 'short' ||
    c === 'byte' ||
    c === 'double' ||
    c === 'float' ||
    c === 'boolean' ||
    c === 'char'
  );
}

function isAlwaysTrueExpr(cond?: ExprIR): boolean {
  return Boolean(cond && cond.kind === 'literal' && cond.valueType === 'boolean' && cond.raw === 'true');
}

function containsReturnOrThrow(stmt?: StmtIR): boolean {
  if (!stmt) return false;
  switch (stmt.kind) {
    case 'return':
    case 'throw':
      return true;
    case 'block':
      return stmt.stmts.some(containsReturnOrThrow);
    case 'if':
      return containsReturnOrThrow(stmt.thenBranch) || containsReturnOrThrow(stmt.elseBranch);
    case 'while':
    case 'doWhile':
    case 'for':
    case 'forEach':
      return containsReturnOrThrow(stmt.body);
    case 'switch':
      return stmt.cases.some((c) => c.stmts.some(containsReturnOrThrow));
    case 'tryCatch':
      return (
        containsReturnOrThrow(stmt.tryBlock) ||
        stmt.catches.some((c) => containsReturnOrThrow(c.block)) ||
        containsReturnOrThrow(stmt.finallyBlock)
      );
    default:
      return false;
  }
}

function hasDefiniteReturn(stmts: StmtIR[]): boolean {
  const checkStmt = (s?: StmtIR): boolean => {
    if (!s) return false;
    switch (s.kind) {
      case 'return':
      case 'throw':
        return true;
      case 'block':
        return hasDefiniteReturn(s.stmts);
      case 'if':
        return Boolean(s.elseBranch) && checkStmt(s.thenBranch) && checkStmt(s.elseBranch);
      case 'while':
        return isAlwaysTrueExpr(s.cond) && containsReturnOrThrow(s.body);
      case 'for':
        return !s.cond && containsReturnOrThrow(s.body);
      case 'doWhile':
        return checkStmt(s.body);
      case 'tryCatch':
        return (
          checkStmt(s.finallyBlock) ||
          (checkStmt(s.tryBlock) && s.catches.every((c) => checkStmt(c.block)))
        );
      case 'switch':
        return (
          s.cases.some((c) => c.values === 'default') &&
          s.cases.every((c) => hasDefiniteReturn(c.stmts))
        );
      default:
        return false;
    }
  };
  return stmts.some(checkStmt);
}

/**
 * Performs compile-time semantic validation across all lowered classes and methods
 * (undeclared symbols, wrong method arity, static-vs-instance misuse, return errors,
 * duplicate local definitions, invalid break/continue, and abstract instantiation).
 */
function validateProgramSemantics(
  classes: Record<string, ClassIR>,
  detectedEntryMode: 'main' | 'standalone',
  mainClassName?: string
): CompileError[] {
  const errors: CompileError[] = [];
  const outerClassMap = new WeakMap<ClassIR, ClassIR>();
  const anonCapturedScopes = new WeakMap<ClassIR, Set<string>>();
  const allEnumConstants = new Set<string>();
  const knownTypeAndPkgRoots = new Set<string>(BUILTIN_NAMESPACE_ROOTS);

  const seenClasses: ClassIR[] = [];
  const seenSet = new Set<ClassIR>();
  for (const [key, cls] of Object.entries(classes)) {
    knownTypeAndPkgRoots.add(cls.name);
    if (key.includes('.')) knownTypeAndPkgRoots.add(key.split('.')[0]);
    if (cls.packageName) knownTypeAndPkgRoots.add(cls.packageName.split('.')[0]);
    for (const imp of cls.imports ?? []) {
      const parts = imp.path.split('.');
      knownTypeAndPkgRoots.add(parts[0]);
      if (!imp.wildcard) knownTypeAndPkgRoots.add(parts[parts.length - 1]);
    }
    if (!seenSet.has(cls)) {
      seenSet.add(cls);
      seenClasses.push(cls);
      if (cls.isEnum && cls.enumConstants) {
        for (const ec of cls.enumConstants) allEnumConstants.add(ec);
      }
      for (const innerCls of Object.values(cls.innerClasses)) {
        outerClassMap.set(innerCls, cls);
        knownTypeAndPkgRoots.add(innerCls.name);
      }
    }
  }

  const collectVisibleFields = (startCls: ClassIR): Map<string, FieldIR> => {
    const fieldMap = new Map<string, FieldIR>();
    const visited = new Set<ClassIR>();
    const walkType = (c: ClassIR | undefined) => {
      if (!c || visited.has(c)) return;
      visited.add(c);
      for (const f of c.fields) {
        if (!fieldMap.has(f.name)) fieldMap.set(f.name, f);
      }
      if (c.superClass) walkType(lookupClassInRegistry(classes, c, c.superClass));
      for (const iface of c.interfaces) walkType(lookupClassInRegistry(classes, c, iface));
      const outer = outerClassMap.get(c);
      if (outer) walkType(outer);
    };
    walkType(startCls);
    return fieldMap;
  };

  const collectVisibleMethods = (startCls: ClassIR): Map<string, MethodIR[]> => {
    const methodMap = new Map<string, MethodIR[]>();
    const visited = new Set<ClassIR>();
    const addM = (name: string, list: MethodIR[]) => {
      const arr = methodMap.get(name) ?? [];
      for (const m of list) arr.push(m);
      methodMap.set(name, arr);
    };
    const walkType = (c: ClassIR | undefined) => {
      if (!c || visited.has(c)) return;
      visited.add(c);
      for (const [mName, mList] of Object.entries(c.methods)) {
        addM(mName, mList);
      }
      if (c.superClass) walkType(lookupClassInRegistry(classes, c, c.superClass));
      for (const iface of c.interfaces) walkType(lookupClassInRegistry(classes, c, iface));
      const outer = outerClassMap.get(c);
      if (outer) walkType(outer);
    };
    walkType(startCls);
    // Standalone / nested classes can reach mainClass static methods in interpreter fallback
    const mainCls = mainClassName ? classes[mainClassName] : undefined;
    if (mainCls && detectedEntryMode === 'standalone' && !visited.has(mainCls)) {
      for (const [mName, mList] of Object.entries(mainCls.methods)) {
        addM(mName, mList.filter((m) => m.isStatic));
      }
    }
    return methodMap;
  };

  const validateClass = (cls: ClassIR) => {
    const visibleFields = collectVisibleFields(cls);
    const visibleMethods = collectVisibleMethods(cls);
    const isAnon = cls.name.startsWith('__Anon_');
    const capturedFromEnclosing = anonCapturedScopes.get(cls);

    const validateBody = (
      stmts: StmtIR[],
      params: ParamIR[],
      isStaticCtx: boolean,
      returnType: string,
      methodName: string,
      isConstructor: boolean
    ) => {
      const localScopes: Array<Set<string>> = [new Set<string>()];
      let loopDepth = 0;
      let switchDepth = 0;

      const hasLocal = (name: string): boolean => localScopes.some((sc) => sc.has(name));
      const allLocalNames = (): string[] => {
        const out: string[] = [];
        for (const sc of localScopes) {
          for (const n of sc) out.push(n);
        }
        return out;
      };

      const declareLocal = (name: string, line: number) => {
        if (hasLocal(name)) {
          errors.push({
            line,
            file: cls.sourceFile,
            message: `Compile Error: variable "${name}" is already defined in "${methodName}".`,
          });
          return;
        }
        localScopes[localScopes.length - 1].add(name);
      };

      for (const p of params) {
        declareLocal(p.name, stmts[0]?.line ?? 1);
      }

      const checkVarName = (name: string, line: number, allowNamespaceRoot: boolean, isEnumCaseCtx: boolean) => {
        if (hasLocal(name)) return;
        if (capturedFromEnclosing?.has(name)) return;
        const fld = visibleFields.get(name);
        if (fld) {
          if (isStaticCtx && !fld.isStatic && cls.fields.some((ownF) => ownF.name === name && !ownF.isStatic)) {
            errors.push({
              line,
              file: cls.sourceFile,
              message: `Compile Error: non-static variable "${name}" cannot be referenced from a static context.`,
            });
          }
          return;
        }
        if (isEnumCaseCtx && allEnumConstants.has(name)) return;
        if (allowNamespaceRoot && knownTypeAndPkgRoots.has(name)) return;
        const suggestion = suggestClosestSymbol(name, [
          ...allLocalNames(),
          ...(capturedFromEnclosing ?? []),
          ...visibleFields.keys(),
        ]);
        errors.push({
          line,
          file: cls.sourceFile,
          message: `Compile Error: cannot find symbol — variable "${name}" in "${methodName}"${
            suggestion ? ` (did you mean "${suggestion}"?)` : ''
          }.`,
        });
      };

      const checkExpr = (expr: ExprIR, isTargetOfMember = false, isEnumCaseCtx = false) => {
        switch (expr.kind) {
          case 'literal':
            return;
          case 'this':
          case 'super':
            if (isStaticCtx) {
              errors.push({
                line: expr.line,
                file: cls.sourceFile,
                message: `Compile Error: non-static variable "${expr.kind}" cannot be referenced from a static context.`,
              });
            }
            return;
          case 'var':
            checkVarName(expr.name, expr.line, isTargetOfMember, isEnumCaseCtx);
            return;
          case 'fieldAccess':
            checkExpr(expr.target, true, false);
            return;
          case 'index':
            checkExpr(expr.target, false, false);
            checkExpr(expr.index, false, false);
            return;
          case 'assign':
            checkExpr(expr.target, false, false);
            checkExpr(expr.value, false, false);
            return;
          case 'unary':
            checkExpr(expr.operand, false, false);
            return;
          case 'binary':
            checkExpr(expr.left, false, false);
            checkExpr(expr.right, false, false);
            return;
          case 'ternary':
            checkExpr(expr.cond, false, false);
            checkExpr(expr.thenExpr, false, false);
            checkExpr(expr.elseExpr, false, false);
            return;
          case 'cast':
            checkExpr(expr.operand, false, false);
            return;
          case 'newArray':
            for (const d of expr.dimExprs) checkExpr(d, false, false);
            if (expr.initializer) checkExpr(expr.initializer, false, false);
            return;
          case 'arrayInit':
            for (const el of expr.elements) checkExpr(el, false, false);
            return;
          case 'newObject': {
            if (expr.outerTarget) checkExpr(expr.outerTarget, false, false);
            for (const a of expr.args) checkExpr(a, false, false);
            if (expr.anonBase && Object.prototype.hasOwnProperty.call(classes, expr.className)) {
              const anonCls = classes[expr.className];
              const cap = new Set<string>([...allLocalNames(), ...(capturedFromEnclosing ?? [])]);
              anonCapturedScopes.set(anonCls, cap);
              validateClass(anonCls);
            } else if (!expr.anonBase && !BUILTIN_NAMESPACE_ROOTS.has(expr.className)) {
              const targetCls = lookupClassInRegistry(classes, cls, expr.className);
              if (targetCls && (targetCls.isInterface || targetCls.isAbstract)) {
                errors.push({
                  line: expr.line,
                  file: cls.sourceFile,
                  message: `Compile Error: "${targetCls.name}" is ${
                    targetCls.isInterface ? 'an interface' : 'abstract'
                  }; cannot be instantiated directly.`,
                });
              }
            }
            return;
          }
          case 'lambda': {
            const lamScope = new Set<string>();
            for (const p of expr.params) lamScope.add(p.name);
            localScopes.push(lamScope);
            try {
              if (expr.exprBody) checkExpr(expr.exprBody, false, false);
              if (expr.blockBody) checkBlock(expr.blockBody, false);
            } finally {
              localScopes.pop();
            }
            return;
          }
          case 'call': {
            for (const a of expr.args) checkExpr(a, false, false);
            if (expr.target) {
              if (expr.target.kind !== 'super') {
                checkExpr(expr.target, true, false);
              }
              return;
            }
            // Bare method call `foo(...)`
            const isObjBase = OBJECT_BASE_METHODS.some(
              (om) => om.name === expr.name && om.paramCount === expr.args.length
            );
            const overloads = visibleMethods.get(expr.name);
            if (!overloads || overloads.length === 0) {
              if (isObjBase) return;
              const suggestion = suggestClosestSymbol(expr.name, visibleMethods.keys());
              errors.push({
                line: expr.line,
                file: cls.sourceFile,
                message: `Compile Error: cannot find symbol — method "${expr.name}(...)" in class "${cls.name}"${
                  suggestion ? ` (did you mean "${suggestion}"?)` : ''
                }.`,
              });
              return;
            }
            const arityMatches = overloads.filter((m) => {
              const hasVarargs = m.params.length > 0 && Boolean(m.params[m.params.length - 1].isVarargs);
              return hasVarargs ? expr.args.length >= m.params.length - 1 : expr.args.length === m.params.length;
            });
            if (arityMatches.length === 0) {
              const expected = Array.from(
                new Set(overloads.map((m) => `${m.params.length}${m.params.some((p) => p.isVarargs) ? '+' : ''}`))
              ).join(' or ');
              errors.push({
                line: expr.line,
                file: cls.sourceFile,
                message: `Compile Error: method "${expr.name}" in class "${cls.name}" cannot be applied to ${expr.args.length} argument(s) (expected ${expected}).`,
              });
              return;
            }
            if (isStaticCtx) {
              const anyOwnNonStatic = arityMatches.some(
                (m) => cls.methods[expr.name]?.includes(m) && !m.isStatic
              );
              const anyStatic = arityMatches.some((m) => m.isStatic);
              if (anyOwnNonStatic && !anyStatic) {
                errors.push({
                  line: expr.line,
                  file: cls.sourceFile,
                  message: `Compile Error: non-static method "${expr.name}(...)" cannot be referenced from a static context.`,
                });
              }
            }
          }
        }
      };

      const checkStmt = (stmt: StmtIR) => {
        switch (stmt.kind) {
          case 'empty':
            return;
          case 'block':
            localScopes.push(new Set<string>());
            try {
              checkBlock(stmt.stmts, false);
            } finally {
              localScopes.pop();
            }
            return;
          case 'varDecl':
            for (const d of stmt.declarators) {
              if (d.init) checkExpr(d.init, false, false);
              declareLocal(d.name, stmt.line);
            }
            return;
          case 'exprStmt':
            checkExpr(stmt.expr, false, false);
            return;
          case 'if':
            checkExpr(stmt.cond, false, false);
            checkStmt(stmt.thenBranch);
            if (stmt.elseBranch) checkStmt(stmt.elseBranch);
            return;
          case 'while':
            checkExpr(stmt.cond, false, false);
            loopDepth++;
            try {
              checkStmt(stmt.body);
            } finally {
              loopDepth--;
            }
            return;
          case 'doWhile':
            loopDepth++;
            try {
              checkStmt(stmt.body);
            } finally {
              loopDepth--;
            }
            checkExpr(stmt.cond, false, false);
            return;
          case 'for':
            localScopes.push(new Set<string>());
            loopDepth++;
            try {
              if (stmt.initVar) {
                for (const d of stmt.initVar.declarators) {
                  if (d.init) checkExpr(d.init, false, false);
                  declareLocal(d.name, stmt.line);
                }
              }
              if (stmt.initExprs) for (const ie of stmt.initExprs) checkExpr(ie, false, false);
              if (stmt.cond) checkExpr(stmt.cond, false, false);
              if (stmt.updates) for (const u of stmt.updates) checkExpr(u, false, false);
              checkStmt(stmt.body);
            } finally {
              loopDepth--;
              localScopes.pop();
            }
            return;
          case 'forEach':
            checkExpr(stmt.iterable, false, false);
            localScopes.push(new Set<string>([stmt.varName]));
            loopDepth++;
            try {
              checkStmt(stmt.body);
            } finally {
              loopDepth--;
              localScopes.pop();
            }
            return;
          case 'switch':
            checkExpr(stmt.expr, false, false);
            switchDepth++;
            localScopes.push(new Set<string>());
            try {
              for (const c of stmt.cases) {
                if (Array.isArray(c.values)) {
                  for (const v of c.values) checkExpr(v, false, true);
                }
                checkBlock(c.stmts, false);
              }
            } finally {
              localScopes.pop();
              switchDepth--;
            }
            return;
          case 'tryCatch':
            checkStmt(stmt.tryBlock);
            for (const c of stmt.catches) {
              localScopes.push(new Set<string>([c.varName]));
              try {
                checkStmt(c.block);
              } finally {
                localScopes.pop();
              }
            }
            if (stmt.finallyBlock) checkStmt(stmt.finallyBlock);
            return;
          case 'throw':
            checkExpr(stmt.expr, false, false);
            return;
          case 'break':
            if (loopDepth === 0 && switchDepth === 0) {
              errors.push({
                line: stmt.line,
                file: cls.sourceFile,
                message: 'Compile Error: "break" outside switch or loop.',
              });
            }
            return;
          case 'continue':
            if (loopDepth === 0) {
              errors.push({
                line: stmt.line,
                file: cls.sourceFile,
                message: 'Compile Error: "continue" outside of loop.',
              });
            }
            return;
          case 'return':
            if (stmt.expr) checkExpr(stmt.expr, false, false);
            if (methodName !== '__run') {
              if ((isConstructor || returnType === 'void') && stmt.expr) {
                errors.push({
                  line: stmt.line,
                  file: cls.sourceFile,
                  message: `Compile Error: unexpected return value in ${isConstructor ? 'constructor' : 'void method'} "${methodName}".`,
                });
              } else if (!isConstructor && returnType !== 'void') {
                if (!stmt.expr) {
                  errors.push({
                    line: stmt.line,
                    file: cls.sourceFile,
                    message: `Compile Error: missing return value in method "${methodName}" (must return "${returnType}").`,
                  });
                } else if (
                  stmt.expr.kind === 'literal' &&
                  stmt.expr.valueType === 'null' &&
                  isPrimitiveTypeName(returnType)
                ) {
                  errors.push({
                    line: stmt.line,
                    file: cls.sourceFile,
                    message: `Compile Error: incompatible types: <nulltype> cannot be converted to "${returnType}".`,
                  });
                }
              }
            }
            return;
        }
      };

      const checkBlock = (blockStmts: StmtIR[], pushScope: boolean) => {
        if (pushScope) localScopes.push(new Set<string>());
        try {
          for (const st of blockStmts) checkStmt(st);
        } finally {
          if (pushScope) localScopes.pop();
        }
      };

      checkBlock(stmts, false);

      if (!isConstructor && returnType !== 'void' && methodName !== '__run' && !hasDefiniteReturn(stmts)) {
        errors.push({
          line: stmts[stmts.length - 1]?.line ?? 1,
          file: cls.sourceFile,
          message: `Compile Error: missing return statement in method "${methodName}" (must return "${returnType}").`,
        });
      }
    };

    for (const f of cls.fields) {
      if (f.initializer) {
        validateBody([{ kind: 'exprStmt', expr: f.initializer, line: f.line }], [], f.isStatic, 'void', '__run', false);
      }
    }
    for (const ctor of cls.constructors) {
      const expStmts: StmtIR[] = ctor.explicitCall
        ? ctor.explicitCall.args.map((a) => ({ kind: 'exprStmt', expr: a, line: ctor.explicitCall!.line }))
        : [];
      validateBody([...expStmts, ...ctor.body], ctor.params, false, 'void', cls.name, true);
    }
    for (const mList of Object.values(cls.methods)) {
      for (const m of mList) {
        if (m.isAbstract) continue;
        validateBody(m.body, m.params, m.isStatic, m.returnType, m.name, false);
      }
    }
    if (!isAnon) {
      for (const innerCls of Object.values(cls.innerClasses)) {
        validateClass(innerCls);
      }
    }
  };

  for (const cls of seenClasses) {
    if (!cls.name.startsWith('__Anon_')) {
      validateClass(cls);
    }
  }

  return errors;
}

export function detectUsesInput(source: string): boolean {
  return /\b(Scanner|BufferedReader|InputStreamReader|System\.in)\b/.test(source);
}

export function buildDefaultArgForType(typeStr: string): string {
  const t = typeStr.trim();
  if (t === 'int' || t === 'long' || t === 'short' || t === 'byte') return '4';
  if (t === 'double' || t === 'float') return '2.0';
  if (t === 'boolean') return 'true';
  if (t === 'char') return "'a'";
  if (t === 'String') return '"abc"';
  if (t === 'int[]') return 'new int[]{1, 2, 3, 4}';
  if (t === 'String[]') return 'new String[]{"a", "b"}';
  if (t === 'char[]') return "new char[]{'a', 'b', 'c'}";
  if (t === 'int[][]') return 'new int[][]{{1, 0}, {1, 1}}';
  if (t.startsWith('List') || t.startsWith('ArrayList')) return 'new ArrayList<>()';
  if (t === 'StringBuilder') return 'new StringBuilder()';
  return 'null';
}

export function compileJavaSource(source: string): ProgramIR {
  const classes: Record<string, ClassIR> = Object.create(null);
  currentAnonRegistry = [];
  let detectedEntryMode: 'main' | 'standalone' = 'main';
  let cst: CstNode;

  try {
    cst = parse(source);
  } catch (err) {
    // Check if the user pasted standalone method(s) without a class wrapper
    const wrapped = `public class Main { ${source} }`;
    try {
      cst = parse(wrapped);
      detectedEntryMode = 'standalone';
    } catch {
      return {
        classes: {},
        detectedEntryMode: 'main',
        errors: [parseChevrotainError(err)],
      };
    }
  }

  const unit = (cst.children as Record<string, CstNode[]>).ordinaryCompilationUnit?.[0];
  const { packageName, imports } = lowerPackageAndImports(unit);
  const typeDecls = (unit?.children as Record<string, CstNode[]>)?.typeDeclaration ?? [];

  for (const td of typeDecls) {
    const tdCh = td.children as Record<string, CstNode[]>;
    const cd = tdCh.classDeclaration?.[0];
    const normal = (cd?.children as Record<string, CstNode[]>)?.normalClassDeclaration?.[0];
    if (normal) {
      const cls = lowerClassDeclaration(normal, cd?.children ? (cd.children as Record<string, CstNode[]>).classModifier : []);
      cls.packageName = packageName;
      cls.imports = imports;
      cls.fqn = packageName ? `${packageName}.${cls.name}` : cls.name;
      classes[cls.name] = cls;
      if (packageName) classes[cls.fqn] = cls;
      // Register inner classes at top level too so `new Node(...)` works seamlessly
      for (const [innerName, innerCls] of Object.entries(cls.innerClasses)) {
        innerCls.packageName = packageName;
        innerCls.imports = imports;
        innerCls.fqn = packageName ? `${packageName}.${cls.name}.${innerName}` : `${cls.name}.${innerName}`;
        classes[innerName] = innerCls;
        classes[`${cls.name}.${innerName}`] = innerCls;
        if (packageName) classes[innerCls.fqn] = innerCls;
      }
    }
    const enumNode = (cd?.children as Record<string, CstNode[]>)?.enumDeclaration?.[0];
    if (enumNode) {
      const enumIR = lowerEnumDeclaration(enumNode, cd?.children ? (cd.children as Record<string, CstNode[]>).classModifier : []);
      enumIR.packageName = packageName;
      enumIR.imports = imports;
      enumIR.fqn = packageName ? `${packageName}.${enumIR.name}` : enumIR.name;
      classes[enumIR.name] = enumIR;
      if (packageName) classes[enumIR.fqn] = enumIR;
    }
    const id = tdCh.interfaceDeclaration?.[0];
    const normalIface = (id?.children as Record<string, CstNode[]>)?.normalInterfaceDeclaration?.[0];
    if (normalIface) {
      const iface = lowerInterfaceDeclaration(normalIface, id?.children ? (id.children as Record<string, CstNode[]>).interfaceModifier : []);
      iface.packageName = packageName;
      iface.imports = imports;
      iface.fqn = packageName ? `${packageName}.${iface.name}` : iface.name;
      classes[iface.name] = iface;
      if (packageName) classes[iface.fqn] = iface;
      for (const [innerName, innerCls] of Object.entries(iface.innerClasses)) {
        innerCls.packageName = packageName;
        innerCls.imports = imports;
        innerCls.fqn = packageName ? `${packageName}.${iface.name}.${innerName}` : `${iface.name}.${innerName}`;
        classes[innerName] = innerCls;
        classes[`${iface.name}.${innerName}`] = innerCls;
        if (packageName) classes[innerCls.fqn] = innerCls;
      }
    }
  }

  for (const anonCls of currentAnonRegistry) {
    anonCls.packageName = packageName;
    anonCls.imports = imports;
    classes[anonCls.name] = anonCls;
  }
  currentAnonRegistry = [];

  if (Object.keys(classes).length === 0) {
    // Try wrapping as standalone methods inside Main
    const wrapped = `public class Main { ${source} }`;
    try {
      const wrappedCst = parse(wrapped);
      const wUnit = (wrappedCst.children as Record<string, CstNode[]>).ordinaryCompilationUnit?.[0];
      const wTypeDecls = (wUnit?.children as Record<string, CstNode[]>)?.typeDeclaration ?? [];
      for (const td of wTypeDecls) {
        const cd = (td.children as Record<string, CstNode[]>).classDeclaration?.[0];
        const normal = (cd?.children as Record<string, CstNode[]>)?.normalClassDeclaration?.[0];
        if (normal) {
          const cls = lowerClassDeclaration(normal);
          classes[cls.name] = cls;
        }
      }
      detectedEntryMode = 'standalone';
    } catch (err2) {
      return {
        classes: {},
        detectedEntryMode: 'main',
        errors: [parseChevrotainError(err2)],
      };
    }
  }

  // Find main class
  let mainClassName: string | undefined;
  let hasMainMethod = false;
  for (const [cName, cls] of Object.entries(classes)) {
    if (cls.methods.main && cls.methods.main.length > 0) {
      mainClassName = cName;
      hasMainMethod = true;
      break;
    }
  }

  if (!hasMainMethod) {
    detectedEntryMode = 'standalone';
    mainClassName = Object.keys(classes)[0];
  }

  let standaloneSignature: StandaloneSignature | undefined;
  if (detectedEntryMode === 'standalone' && mainClassName) {
    const cls = classes[mainClassName];
    const allMethods = Object.values(cls.methods).flat();
    const targetMethod = allMethods[0];
    if (targetMethod) {
      standaloneSignature = {
        methodName: targetMethod.name,
        params: targetMethod.params,
        returnType: targetMethod.returnType,
      };
    }
  }

  const overrideErrors = validateOverrideAnnotations(classes);
  const semanticErrors = validateProgramSemantics(classes, detectedEntryMode, mainClassName);

  return {
    classes,
    mainClassName,
    detectedEntryMode,
    standaloneSignature,
    isProjectMode: false,
    errors: [...overrideErrors, ...semanticErrors],
  };
}

export function compileJavaProject(
  files: Array<{ path: string; code: string }>,
  entryFilePath?: string
): ProgramIR {
  const classes: Record<string, ClassIR> = Object.create(null);
  const errors: CompileError[] = [];
  currentAnonRegistry = [];
  const simpleNameCounts = new Map<string, number>();

  for (const file of files) {
    const normPath = file.path.replace(/\\/g, '/').replace(/^\/+/, '');
    const slashIdx = normPath.lastIndexOf('/');
    const folderPart = slashIdx === -1 ? '' : normPath.slice(0, slashIdx);
    const expectedPkg = folderPart ? folderPart.replace(/\//g, '.') : '';

    let cst: CstNode;
    try {
      cst = parse(file.code);
    } catch (err) {
      const ce = parseChevrotainError(err);
      ce.file = normPath;
      ce.message = `[${normPath}:${ce.line}] ${ce.message}`;
      errors.push(ce);
      continue;
    }

    const unit = (cst.children as Record<string, CstNode[]>).ordinaryCompilationUnit?.[0];
    const { packageName, imports } = lowerPackageAndImports(unit);

    if (expectedPkg && packageName !== expectedPkg) {
      errors.push({
        line: 1,
        file: normPath,
        message: `[${normPath}] Package declaration mismatch: expected "package ${expectedPkg};" at the top to match folder "${folderPart}/" (found ${packageName ? `"package ${packageName};"` : 'none'}).`,
      });
    } else if (!expectedPkg && packageName) {
      errors.push({
        line: 1,
        file: normPath,
        message: `[${normPath}] File declares "package ${packageName};" — move it inside folder "${packageName.replace(/\./g, '/')}/" or remove the package statement.`,
      });
    }

    const registerType = (cls: ClassIR) => {
      cls.packageName = packageName;
      cls.imports = imports;
      cls.sourceFile = normPath;
      cls.fqn = packageName ? `${packageName}.${cls.name}` : cls.name;
      if (Object.prototype.hasOwnProperty.call(classes, cls.fqn)) {
        errors.push({
          line: 1,
          file: normPath,
          message: `[${normPath}] Duplicate class "${cls.name}" already exists in package "${packageName || 'default'}".`,
        });
        return;
      }
      classes[cls.fqn] = cls;
      simpleNameCounts.set(cls.name, (simpleNameCounts.get(cls.name) ?? 0) + 1);
      for (const [innerName, innerCls] of Object.entries(cls.innerClasses)) {
        innerCls.packageName = packageName;
        innerCls.imports = imports;
        innerCls.sourceFile = normPath;
        innerCls.fqn = `${cls.fqn}.${innerName}`;
        classes[innerCls.fqn] = innerCls;
        simpleNameCounts.set(innerName, (simpleNameCounts.get(innerName) ?? 0) + 1);
      }
    };

    const typeDecls = (unit?.children as Record<string, CstNode[]>)?.typeDeclaration ?? [];
    for (const td of typeDecls) {
      const tdCh = td.children as Record<string, CstNode[]>;
      const cd = tdCh.classDeclaration?.[0];
      const normal = (cd?.children as Record<string, CstNode[]>)?.normalClassDeclaration?.[0];
      if (normal) {
        registerType(lowerClassDeclaration(normal, cd?.children ? (cd.children as Record<string, CstNode[]>).classModifier : []));
      }
      const enumNode = (cd?.children as Record<string, CstNode[]>)?.enumDeclaration?.[0];
      if (enumNode) {
        registerType(lowerEnumDeclaration(enumNode, cd?.children ? (cd.children as Record<string, CstNode[]>).classModifier : []));
      }
      const id = tdCh.interfaceDeclaration?.[0];
      const normalIface = (id?.children as Record<string, CstNode[]>)?.normalInterfaceDeclaration?.[0];
      if (normalIface) {
        registerType(lowerInterfaceDeclaration(normalIface, id?.children ? (id.children as Record<string, CstNode[]>).interfaceModifier : []));
      }
    }

    for (const anonCls of currentAnonRegistry) {
      anonCls.packageName = packageName;
      anonCls.imports = imports;
      anonCls.sourceFile = normPath;
      anonCls.fqn = anonCls.name;
      classes[anonCls.name] = anonCls;
    }
    currentAnonRegistry = [];
  }

  // Register unique simple aliases ONLY if unambiguous and not conflicting with existing package FQN
  for (const cls of Object.values(classes)) {
    if (!cls.fqn?.startsWith('__Anon_') && !Object.prototype.hasOwnProperty.call(classes, cls.name)) {
      if ((simpleNameCounts.get(cls.name) ?? 0) === 1) {
        // Keep a fallback reference for standalone helpers while package resolution enforces imports/visibility at runtime
      }
    }
  }

  errors.push(...validateOverrideAnnotations(classes));

  // Locate entry main class (prefer entryFilePath if provided)
  let mainClassName: string | undefined;
  if (entryFilePath) {
    const normEntry = entryFilePath.replace(/\\/g, '/').replace(/^\/+/, '');
    for (const [key, cls] of Object.entries(classes)) {
      if (cls.sourceFile === normEntry && cls.methods.main && cls.methods.main.length > 0) {
        mainClassName = key;
        break;
      }
    }
  }
  if (!mainClassName) {
    for (const [key, cls] of Object.entries(classes)) {
      if (cls.methods.main && cls.methods.main.length > 0) {
        mainClassName = key;
        break;
      }
    }
  }

  errors.push(...validateProgramSemantics(classes, 'main', mainClassName));

  if (!mainClassName && errors.length === 0) {
    errors.push({
      line: 1,
      message: 'No public static void main(String[] args) method found in any file of your project.',
    });
  }

  return {
    classes,
    mainClassName,
    detectedEntryMode: 'main',
    isProjectMode: true,
    errors,
  };
}

export function parseStandaloneCallExpr(callExpr: string): { expr?: ExprIR; error?: CompileError } {
  const trimmed = callExpr.trim().replace(/;+$/, '');
  if (!trimmed) {
    return { error: { line: 1, message: 'Sample call cannot be empty (e.g. fact(4)).' } };
  }
  const wrapped = `class __Entry { static void __run() { ${trimmed}; } }`;
  try {
    const cst = parse(wrapped);
    const unit = (cst.children as Record<string, CstNode[]>).ordinaryCompilationUnit[0];
    const td = (unit.children as Record<string, CstNode[]>).typeDeclaration[0];
    const normal = (td.children as Record<string, CstNode[]>).classDeclaration[0].children.normalClassDeclaration[0] as CstNode;
    const cls = lowerClassDeclaration(normal);
    const stmt = cls.methods.__run[0].body[0];
    if (stmt && stmt.kind === 'exprStmt') {
      return { expr: stmt.expr };
    }
    return { error: { line: 1, message: 'Invalid sample call expression.' } };
  } catch (err) {
    return { error: parseChevrotainError(err) };
  }
}
