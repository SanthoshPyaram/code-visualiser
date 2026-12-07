import { PROBLEMS_DATABASE } from '../data/problemsDatabase';
import type { CompileRunResult, ExecutionStep, RecursionProblem } from '../types/visualizer';

export interface ChatReply {
  text: string;
  suggestedProblems?: RecursionProblem[];
}

export interface ChatContext {
  code: string;
  result: CompileRunResult | null;
  currentStep?: ExecutionStep;
}

function searchProblems(query: string): RecursionProblem[] {
  const stopWords = new Set([
    'find', 'show', 'give', 'suggest', 'problem', 'problems', 'about', 'for', 'me',
    'a', 'an', 'the', 'on', 'with', 'in', 'to', 'how', 'please', 'recursion', 'java',
  ]);
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w));

  if (tokens.length === 0) return [];

  const scored = PROBLEMS_DATABASE.map((p) => {
    const hay = `${p.title} ${p.category} ${p.description} ${p.moduleTitle}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (p.title.toLowerCase().includes(tok)) score += 3;
      else if (hay.includes(tok)) score += 1;
    }
    return { p, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 4).map((x) => x.p);
}

export function generateChatbotReply(query: string, ctx: ChatContext): ChatReply {
  const q = query.trim().toLowerCase();
  const { code, result, currentStep } = ctx;

  if (!q) {
    return {
      text: 'Ask me anything about your Java recursion code, errors, base cases, time complexity, or search the 202-problem library!',
    };
  }

  // 1. Problem search / recommendation
  if (
    /\b(find|search|suggest|recommend|show|practice|example|similar|give me)\b/.test(q) &&
    !/\b(error|bug|fix|complexity|step|base case)\b/.test(q)
  ) {
    const matches = searchProblems(q);
    if (matches.length > 0) {
      return {
        text: `Here ${matches.length === 1 ? 'is a matching problem' : `are ${matches.length} matching problems`} from the 202-problem library. Click any card below to load and visualize it:`,
        suggestedProblems: matches,
      };
    }
  }

  // 2. Compile errors or StackOverflowError
  if (
    /\b(error|bug|fail|wrong|fix|why.*not|stackoverflow|overflow|crash|issue)\b/.test(q)
  ) {
    if (result && result.errors.length > 0) {
      const first = result.errors[0];
      return {
        text:
          `I found a compile/input error on **Line ${first.line}**: \`${first.message}\`.\n\n` +
          `**How to fix:** Check Line ${first.line} for missing semicolons \`;\`, mismatched braces \`{}\`, or missing values in the **Input (stdin)** box if you are using \`Scanner(System.in)\`.`,
      };
    }
    if (result?.stackOverflow) {
      return {
        text:
          `Your code hit a **StackOverflowError**! ${result.stackOverflowReason}\n\n` +
          `**Checklist to fix infinite recursion:**\n` +
          `1. Make sure your base case uses \`<=\` or \`>=\` where appropriate (e.g., \`if (n <= 1) return 1;\`).\n` +
          `2. Ensure every recursive call moves arguments strictly closer to the base case (e.g., \`n - 1\`, \`idx + 1\`).\n` +
          `3. For grids/graphs, mark \`visited[r][c] = true\` before recursing so you don't revisit the same cell in a cycle.`,
      };
    }
    return {
      text: 'Good news — your current code compiled cleanly with 0 syntax errors and no StackOverflow! If the output is unexpected, step through the Call Stack and Watch Variables line-by-line or tell me what output you expected.',
    };
  }

  // 3. Current step / stack explanation
  if (/\b(this step|current step|happening|stack|frame|right now|line)\b/.test(q)) {
    if (!currentStep) {
      return {
        text: 'Click **Compile & Visualize** first, then step forward so I can explain the exact line and call stack frame in real time!',
      };
    }
    const top = currentStep.callStack[currentStep.callStack.length - 1];
    const frameText = top
      ? `Active frame: \`${top.methodName}(${Object.entries(top.args)
          .map(([k, v]) => `${k}=${v}`)
          .join(', ')})\` (Stack Depth: ${currentStep.callStack.length}).`
      : 'Call stack is currently empty.';
    return {
      text:
        `**Step ${currentStep.stepIndex + 1} (Line ${currentStep.line}):** ${currentStep.explanation}\n\n` +
        `${frameText}\n` +
        `Metrics so far: **${currentStep.metrics.totalCalls}** total calls, **${currentStep.metrics.baseCasesHit}** base cases hit.`,
    };
  }

  // 4. Time & Space complexity / Memoization
  if (/\b(time|space|complex|big o|o\(|memo|dp|optimize|faster)\b/.test(q)) {
    const hasMemo = /\b(dp|memo|cache|HashMap)\b/.test(code);
    const hasTwoD = /\[\]\[\]/.test(code);
    const callSummary = result
      ? `In your last run, the code made **${result.totalCalls}** call(s) and reached a max stack depth of **${result.maxDepth}**.`
      : '';

    let tip = '';
    if (hasMemo) {
      tip =
        'Your code already uses **memoization** (`dp` / `cache` / `HashMap`), which caches solved subproblems so each state is computed at most once!';
    } else if (result && result.totalCalls > 10 && !hasTwoD) {
      tip =
        'If your recursion repeats the same subproblems (like `fib(n-1) + fib(n-2)`), you can optimize exponential $O(2^n)$ time down to linear $O(n)$ by storing answers in a `dp[]` array or `HashMap`!';
    } else if (hasTwoD) {
      tip =
        'For 2D grid/backtracking problems, space complexity on the call stack is $O(\\text{path length})$ (up to $O(R \\times C)$), while branching depends on choices per cell.';
    } else {
      tip =
        'Each active recursive call occupies 1 stack frame, so **Recursion Stack Space** equals the **Max Stack Depth** reached.';
    }
    return {
      text: `${callSummary}\n\n${tip}`.trim(),
    };
  }

  // 5. Explain current code / Base case / Recursive case
  if (/\b(explain|base case|recursive|how does|understand|what does)\b/.test(q)) {
    const lines = code.split(/\r?\n/);
    const baseLines = lines
      .map((l, idx) => ({ l: l.trim(), num: idx + 1 }))
      .filter((x) => /^if\s*\(.*\)\s*return\b/.test(x.l) || (x.l.startsWith('if') && x.l.toLowerCase().includes('base')));
    const baseHint =
      baseLines.length > 0
        ? `Base case check spotted at **Line ${baseLines[0].num}**: \`${baseLines[0].l}\`.`
        : 'Every recursive method needs a **base case** (`if (...) return ...;`) that stops deeper calls.';

    const dsHints: string[] = [];
    if (/\[\]\[\]/.test(code)) dsHints.push('2D Matrix / Grid');
    else if (/\[\]/.test(code)) dsHints.push('1D Array');
    if (/\bTreeNode\b/.test(code)) dsHints.push('Binary Tree');
    if (/\b(ListNode|Node)\b/.test(code) && /\.next\b/.test(code)) dsHints.push('Linked List');
    if (/\b(Scanner|System\.in)\b/.test(code)) dsHints.push('Scanner Input (`stdin`)');

    const dsSummary =
      dsHints.length > 0 ? `Detected structures: **${dsHints.join(', ')}**.` : '';

    return {
      text:
        `Here is how your code executes recursively:\n\n` +
        `1. **Base Case:** ${baseHint}\n` +
        `2. **Winding (Going Deep):** Each recursive call pauses the current stack frame and pushes a fresh frame on top.\n` +
        `3. **Unwinding (Returning Up):** Once a base case returns, values flow back down the stack to waiting parent frames.\n` +
        (dsSummary ? `\n${dsSummary}` : ''),
    };
  }

  // 6. Fallback: try problem search or helpful prompt guide
  const matches = searchProblems(q);
  if (matches.length > 0) {
    return {
      text: 'I found these related recursion problems in the library:',
      suggestedProblems: matches,
    };
  }

  return {
    text:
      `I can help you with:\n` +
      `• **"Explain this code"** — breaks down your base case & recursive flow\n` +
      `• **"What happens at this step?"** — explains the active line & call stack\n` +
      `• **"Why did it error?"** — debugs syntax errors or \`StackOverflowError\`\n` +
      `• **"Time complexity?"** — explains stack space & memoization\n` +
      `• **"Find N-Queens / Sudoku / Tree / Graph problems"** — searches all 202 problems`,
  };
}
