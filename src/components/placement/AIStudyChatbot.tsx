import React, { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  KeyRound,
  RefreshCw,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { CSDiagramType, DayProgressRecord, JavaKeywordRow, PlacementDay } from '../../types/placement';
import type { ThemeMode } from '../CodeEditorPanel';

export interface GeneratedStudyUpdate {
  target: 'cs' | 'java';
  summary: string;
  analogy?: string;
  extraSvgType?: CSDiagramType;
  extraKeywords?: JavaKeywordRow[];
  mcqs?: Array<{ q: string; options: string[]; answer: string; explanation: string }>;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'bot';
  text: string;
  updatePayload?: GeneratedStudyUpdate;
}

interface AIStudyChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  day: PlacementDay;
  targetNoteType: 'cs' | 'java';
  currentCode: string;
  onReplaceDayNotes: (dayNum: number, update: GeneratedStudyUpdate) => Promise<void> | void;
  theme: ThemeMode;
}

type ProviderKind = 'offline' | 'gemini' | 'openai';

const SMART_CHIPS = [
  'Explain simpler from scratch with a daily-life analogy',
  'Generate a new SVG diagram for this concept',
  'Give me more Java keyword examples & syntax',
  'Create 5 tricky placement MCQs with explanations',
];

export function synthesizeOfflineStudyResponse(
  prompt: string,
  day: PlacementDay,
  target: 'cs' | 'java'
): { text: string; payload: GeneratedStudyUpdate } {
  const q = prompt.toLowerCase();

  if (q.includes('analogy') || q.includes('simpler')) {
    const analogy =
      target === 'cs'
        ? `Think of **${day.csTopic}** like a busy restaurant kitchen: requests enter cleanly at the front counter (interface), follow strict order slips so two chefs don't overwrite the same dish (consistency & synchronization), and store ingredients on fast-access shelves (indexes/cache) instead of walking to the warehouse every time.`
        : `Think of **${day.dsaTopic}** like organizing exam papers on a desk: instead of scanning the entire pile from scratch each time, you keep a smart bookmark or helper stack so each sub-task solves one small piece and hands the answer upward.`;

    const summary =
      `Day ${day.day} Simplified Breakdown (${target === 'cs' ? day.csTopic : day.dsaTopic}):\n` +
      `• Core Idea: ${target === 'cs' ? day.csSubtopics.join(' → ') : day.dsaSubtopics.join(' → ')}\n` +
      `• Why Interviewers Ask It: Tests whether you understand how data is stored, protected, or traversed under time/space constraints.\n` +
      `• Daily-Life Analogy: ${analogy}`;

    return {
      text: `${summary}\n\nClick **"Replace Day ${day.day} Notes"** below to save this analogy-rich version into your notes & linked folder!`,
      payload: { target, summary, analogy },
    };
  }

  if (q.includes('diagram') || q.includes('svg')) {
    const altDiagram: CSDiagramType =
      day.csSubject === 'DBMS'
        ? day.csNotes.diagramType === 'three-schema'
          ? 'bplus-index'
          : 'acid-tx'
        : day.csSubject === 'OS'
        ? day.csNotes.diagramType === 'process-states'
          ? 'virtual-memory'
          : 'concurrency'
        : day.csNotes.diagramType === 'osi-tcp'
        ? 'tcp-handshake'
        : 'http-dns';

    const summary =
      `Generated an alternate architecture SVG diagram (**${altDiagram}**) tailored for **${day.csTopic}**.\n` +
      `You can replace Day ${day.day}'s notes with this updated visual view and export it as SVG/PNG.`;

    return {
      text: summary,
      payload: { target: 'cs', summary, extraSvgType: altDiagram },
    };
  }

  if (q.includes('keyword') || q.includes('syntax') || q.includes('java')) {
    const extraKeywords: JavaKeywordRow[] = [
      {
        keyword: 'Collections.sort()',
        purpose: 'TimSort O(N log N) stable sorting on List collections',
        syntax: 'Collections.sort(list, (a, b) -> Integer.compare(a, b));',
        trace: '[3, 1, 2] → Collections.sort(list) → [1, 2, 3]',
        complexity: 'O(N log N)',
      },
      {
        keyword: 'Arrays.fill()',
        purpose: 'Quickly initializes DP arrays with -1 sentinel',
        syntax: 'Arrays.fill(dp, -1);',
        trace: 'int[] dp = new int[3]; Arrays.fill(dp, -1) → [-1, -1, -1]',
        complexity: 'O(N)',
      },
      {
        keyword: 'ArrayDeque<T>',
        purpose: 'Fast non-synchronized Stack & Queue replacement',
        syntax: 'Deque<Integer> dq = new ArrayDeque<>(); dq.offerLast(x);',
        trace: 'dq.offerLast(5); dq.offerLast(9); dq.pollFirst() → 5',
        complexity: 'O(1)',
      },
    ];
    const summary =
      `Added 3 high-utility Java placement keywords & syntax templates for **${day.dsaTopic}**:\n` +
      extraKeywords.map((k) => `• \`${k.keyword}\`: ${k.purpose} — \`${k.syntax}\` (${k.complexity})`).join('\n');

    return {
      text: summary,
      payload: { target: 'java', summary, extraKeywords },
    };
  }

  if (q.includes('mcq') || q.includes('quiz') || q.includes('tricky')) {
    const mcqs =
      target === 'cs'
        ? [
            {
              q: `In ${day.csSubject} (${day.csTopic.split(':')[0]}), what protects higher layers when physical storage changes?`,
              options: ['Physical Data Independence', 'External Fragmentation', 'Two-Phase Commit', 'DNS TTL'],
              answer: 'Physical Data Independence',
              explanation: 'Physical independence decouples logical tables/views from disk/index storage layout.',
            },
            {
              q: 'Which isolation anomaly occurs when a transaction sees newly inserted rows matching its WHERE clause on re-read?',
              options: ['Dirty Read', 'Phantom Read', 'Deadlock', 'Thrashing'],
              answer: 'Phantom Read',
              explanation: 'Phantom reads introduce new rows; prevented by range locks / SERIALIZABLE.',
            },
            {
              q: 'Which 4th Coffman condition can be broken by ordering locks globally?',
              options: ['Mutual Exclusion', 'Hold & Wait', 'No Preemption', 'Circular Wait'],
              answer: 'Circular Wait',
              explanation: 'Acquiring lock A before lock B everywhere eliminates cyclic wait graphs.',
            },
            {
              q: 'Which transport protocol is connectionless with an 8-byte header?',
              options: ['TCP', 'UDP', 'HTTP/2', 'TLS'],
              answer: 'UDP',
              explanation: 'UDP skips 3-way handshake and congestion control for low-latency datagrams.',
            },
            {
              q: 'Why do B+ Trees beat BSTs for disk databases?',
              options: ['High fanout keeps height 3–4 + linked leaves', 'Zero pointers', 'O(1) sorting', 'No disk writes'],
              answer: 'High fanout keeps height 3–4 + linked leaves',
              explanation: 'Each node matches a disk page, minimizing I/O hops and speeding up range scans.',
            },
          ]
        : [
            {
              q: `When solving ${day.dsaTopic.split(':')[0]} in Java, why copy with new ArrayList<>(curr)?`,
              options: ['Avoids storing mutable reference to emptied list', 'Faster than O(1)', 'Avoids GC', 'Required for int[]'],
              answer: 'Avoids storing mutable reference to emptied list',
              explanation: 'Backtracking pops elements back out of curr, so saving a reference without copying yields empty lists.',
            },
            {
              q: 'Why write mid = low + (high - low) / 2?',
              options: ['Prevents (low + high) int overflow', 'Makes BS O(1)', 'Works on unsorted arrays', 'Avoids recursion'],
              answer: 'Prevents (low + high) int overflow',
              explanation: 'When low + high exceeds 2^31 - 1, signed int wraps negative.',
            },
            {
              q: 'Which Java queue/stack class is faster than legacy java.util.Stack?',
              options: ['Vector', 'ArrayDeque', 'Hashtable', 'TreeSet'],
              answer: 'ArrayDeque',
              explanation: 'Stack synchronizes every call via Vector; ArrayDeque is unsynchronized and cache-friendly.',
            },
            {
              q: 'What happens if a recursive method misses its base case?',
              options: ['Compile error', 'StackOverflowError', 'NullPointerException', 'Auto memoization'],
              answer: 'StackOverflowError',
              explanation: 'Each call pushes a frame onto the JVM call stack until stack memory exhausts.',
            },
            {
              q: 'When using a custom class as a HashMap key, which two methods must be overridden?',
              options: ['toString & clone', 'equals & hashCode', 'compareTo & finalize', 'wait & notify'],
              answer: 'equals & hashCode',
              explanation: 'HashMap locates buckets via hashCode() and resolves collisions via equals().',
            },
          ];

    const summary =
      `Generated 5 Placement MCQs for Day ${day.day}:\n\n` +
      mcqs
        .map((m, idx) => `**${idx + 1}. ${m.q}**\nAnswer: **${m.answer}** — ${m.explanation}`)
        .join('\n\n');

    return {
      text: summary,
      payload: { target, summary, mcqs },
    };
  }

  // General custom question
  const summary =
    `Here is a focused answer for **Day ${day.day} (${day.dsaTopic} | ${day.csTopic})** regarding "${prompt}":\n\n` +
    `• **DSA Angle:** Break ${day.dsaTopic.split(':')[0]} into clear state transitions and watch edge cases (empty inputs, duplicates, int overflow).\n` +
    `• **Core CS Angle:** Connect ${day.csTopic.split(':')[0]} to real production tradeoffs (latency vs consistency, throughput vs memory).\n` +
    `• **Tip:** Practice the starter Java snippet in the VS Code workbench and click **Visualize in Recursion Engine** to inspect every stack frame.`;

  return {
    text: summary,
    payload: { target, summary },
  };
}

export const AIStudyChatbot: React.FC<AIStudyChatbotProps> = ({
  isOpen,
  onClose,
  day,
  targetNoteType,
  currentCode,
  onReplaceDayNotes,
  theme,
}) => {
  const isLight = theme === 'light';
  const [provider, setProvider] = useState<ProviderKind>(
    () => (localStorage.getItem('rh_ai_provider') as ProviderKind) || 'offline'
  );
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('rh_ai_key') || '');
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [replacedIds, setReplacedIds] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'init',
      role: 'bot',
      text: `Loaded Day ${day.day} context (${day.dsaTopic.split(':')[0]} + ${day.csTopic.split(':')[0]}). Pick a regeneration chip below or ask your own question!`,
    },
  ]);

  useEffect(() => {
    setMessages([
      {
        id: `init-${day.day}`,
        role: 'bot',
        text: `Loaded Day ${day.day} context (${day.dsaTopic.split(':')[0]} + ${day.csTopic.split(':')[0]}). Pick a regeneration chip below or ask your own question!`,
      },
    ]);
  }, [day.day, day.dsaTopic, day.csTopic]);

  const saveConfig = (nextProv: ProviderKind, nextKey: string) => {
    setProvider(nextProv);
    setApiKey(nextKey);
    localStorage.setItem('rh_ai_provider', nextProv);
    localStorage.setItem('rh_ai_key', nextKey);
  };

  const askBot = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const uMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, uMsg]);
    setInput('');
    setLoading(true);

    let replyText = '';
    let payload: GeneratedStudyUpdate = { target: targetNoteType, summary: '' };

    const systemContext = `You are a concise Java Placement Tutor. Day ${day.day} DSA: ${day.dsaTopic}. Core CS (${day.csSubject}): ${day.csTopic}. User's current code:\n${currentCode.slice(0, 800)}`;

    try {
      if (provider === 'gemini' && apiKey.trim()) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemContext}\n\nUser request: ${trimmed}` }] }],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
      } else if (provider === 'openai' && apiKey.trim()) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemContext },
              { role: 'user', content: trimmed },
            ],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          replyText = data.choices?.[0]?.message?.content || '';
        }
      }
    } catch {
      // Fall back cleanly to built-in offline synthesizer
    }

    if (!replyText) {
      const synth = synthesizeOfflineStudyResponse(trimmed, day, targetNoteType);
      replyText = synth.text;
      payload = synth.payload;
    } else {
      payload = { target: targetNoteType, summary: replyText };
    }

    setMessages((prev) => [
      ...prev,
      { id: `b-${Date.now()}`, role: 'bot', text: replyText, updatePayload: payload },
    ]);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed right-4 bottom-4 top-16 z-50 w-[400px] max-w-[94vw] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
        isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#0F172A] border-slate-700 text-slate-100'
      }`}
    >
      {/* Header */}
      <div
        className={`px-4 py-3 border-b flex items-center justify-between shrink-0 ${
          isLight ? 'bg-indigo-50 border-indigo-200' : 'bg-indigo-950/50 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold">AI Study Notes Regenerator</h3>
            <p className={`text-[10px] ${isLight ? 'text-indigo-700' : 'text-indigo-300'}`}>
              Day {day.day} • {targetNoteType === 'cs' ? day.csSubject : 'Java DSA'} Context
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowKeyConfig((s) => !s)}
            className={`p-1.5 rounded-lg cursor-pointer ${
              isLight ? 'hover:bg-indigo-100 text-indigo-700' : 'hover:bg-slate-800 text-indigo-300'
            }`}
            title="Configure Gemini / OpenAI API Key"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg cursor-pointer ${
              isLight ? 'hover:bg-indigo-100 text-slate-700' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* API Key Config Drawer */}
      {showKeyConfig && (
        <div
          className={`p-3 border-b text-xs space-y-2 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
          }`}
        >
          <div className="font-bold">AI Provider (Offline Synthesizer works with no key!)</div>
          <select
            value={provider}
            onChange={(e) => saveConfig(e.target.value as ProviderKind, apiKey)}
            className={`w-full px-2.5 py-1.5 rounded border text-xs ${
              isLight ? 'bg-white border-slate-300' : 'bg-slate-900 border-slate-700'
            }`}
          >
            <option value="offline">Built-in Offline Smart Synthesizer (Free, Instant)</option>
            <option value="gemini">Google Gemini API (gemini-2.0-flash)</option>
            <option value="openai">OpenAI Compatible API (gpt-4o-mini)</option>
          </select>
          {provider !== 'offline' && (
            <input
              type="password"
              value={apiKey}
              onChange={(e) => saveConfig(provider, e.target.value)}
              placeholder={`Paste your ${provider === 'gemini' ? 'Gemini' : 'OpenAI'} API key (saved in localStorage)...`}
              className={`w-full px-2.5 py-1.5 rounded border text-xs font-mono ${
                isLight ? 'bg-white border-slate-300' : 'bg-slate-900 border-slate-700'
              }`}
            />
          )}
        </div>
      )}

      {/* Smart Chips */}
      <div
        className={`p-2.5 border-b flex flex-wrap gap-1.5 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120]/60 border-slate-800'
        }`}
      >
        {SMART_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => void askBot(chip)}
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-400'
            }`}
          >
            ✨ {chip}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`max-w-[86%] rounded-xl px-3 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : isLight
                    ? 'bg-slate-100 text-slate-800 border border-slate-200'
                    : 'bg-slate-800 text-slate-100 border border-slate-700'
                }`}
              >
                {m.text}
                {m.updatePayload && m.updatePayload.summary && (
                  <button
                    onClick={async () => {
                      await onReplaceDayNotes(day.day, m.updatePayload!);
                      setReplacedIds((prev) => ({ ...prev, [m.id]: true }));
                    }}
                    className="mt-2.5 w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    {replacedIds[m.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Replaced Day {day.day} Notes &amp; Saved!
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" /> Replace Day {day.day} Notes with This
                      </>
                    )}
                  </button>
                )}
              </div>
              {isUser && (
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
        {loading && (
          <div className="text-xs text-indigo-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 animate-spin" /> Generating custom notes...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askBot(input);
        }}
        className={`p-2.5 border-t flex items-center gap-2 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask to simplify, add MCQs, or explain code..."
          className={`flex-1 px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
            isLight
              ? 'bg-white border-slate-300 text-slate-900 focus:border-indigo-500'
              : 'bg-[#0F172A] border-slate-700 text-slate-100 focus:border-indigo-400'
          }`}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
