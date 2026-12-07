import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, Code2, Send, Sparkles, Trash2, User, X } from 'lucide-react';
import type { CompileRunResult, ExecutionStep, RecursionProblem } from '../types/visualizer';
import { generateChatbotReply } from '../engine/chatbotAdvisor';
import type { ThemeMode } from './CodeEditorPanel';

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  suggestedProblems?: RecursionProblem[];
}

interface RecursionChatbotPageProps {
  onBack: () => void;
  onClose: () => void;
  code: string;
  result: CompileRunResult | null;
  currentStep?: ExecutionStep;
  onSelectProblem: (problem: RecursionProblem) => void;
  theme: ThemeMode;
}

const QUICK_PROMPTS = [
  'Explain this code',
  'What happens at this step?',
  'Why did it error?',
  'Time complexity?',
  'Find N-Queens or Matrix problems',
  'Find Binary Tree problems',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'bot',
  text: 'Welcome to the Recursion Helper Tutor Bot! I can read your current Java code, explain the active step or call stack, debug syntax or StackOverflow errors, analyze time complexity, and search all 202 problems for you.',
};

export const RecursionChatbotPage: React.FC<RecursionChatbotPageProps> = ({
  onBack,
  onClose,
  code,
  result,
  currentStep,
  onSelectProblem,
  theme,
}) => {
  const isLight = theme === 'light';
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const sendQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random()}`,
      role: 'user',
      text: trimmed,
    };
    const reply = generateChatbotReply(trimmed, { code, result, currentStep });
    const botMsg: ChatMessage = {
      id: `b-${Date.now()}-${Math.random()}`,
      role: 'bot',
      text: reply.text,
      suggestedProblems: reply.suggestedProblems,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col overflow-hidden ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-[#0B1120] text-slate-100'
      }`}
    >
      {/* Top Page Bar with Back & Close Buttons */}
      <div
        className={`px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold">Recursion Helper Tutor Bot</h2>
              <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Context-aware assistant for Java recursion, debugging, complexity &amp; problem search
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMessages([INITIAL_MESSAGE])}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-600'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
            title="Clear chat history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>

          <button
            onClick={onClose}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
              isLight
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                : 'bg-rose-950/50 hover:bg-rose-900/60 border-rose-500/40 text-rose-300'
            }`}
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
        </div>
      </div>

      {/* Main Centered Chat Layout */}
      <div className="flex-1 min-h-0 p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-6xl w-full mx-auto overflow-hidden">
        {/* Left Context & Quick Prompts Sidebar */}
        <aside
          className={`lg:col-span-4 rounded-2xl border p-4 flex flex-col gap-4 overflow-y-auto shadow-xs ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide mb-2">
              <Code2 className="w-4 h-4 text-indigo-500" />
              Live Studio Context
            </div>
            <div
              className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span
                  className={`font-bold ${
                    !result
                      ? 'text-slate-500'
                      : result.errors.length > 0 || result.stackOverflow
                      ? 'text-rose-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {!result
                    ? 'Not compiled'
                    : result.errors.length > 0
                    ? 'Compile Error'
                    : result.stackOverflow
                    ? 'StackOverflowError'
                    : 'Compiled OK'}
                </span>
              </div>
              {currentStep && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Step:</span>
                  <span className="font-mono font-semibold">
                    Step {currentStep.stepIndex + 1} (Line {currentStep.line})
                  </span>
                </div>
              )}
              {result && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Calls / Max Depth:</span>
                  <span className="font-mono font-semibold">
                    {result.totalCalls} / {result.maxDepth}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wide mb-2 text-slate-500">
              Quick Questions
            </div>
            <div className="flex flex-col gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  onClick={() => sendQuery(qp)}
                  className={`text-left text-xs font-semibold px-3 py-2 rounded-xl border transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-800'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:text-indigo-200'
                  }`}
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Chat Thread */}
        <section
          className={`lg:col-span-8 rounded-2xl border shadow-xs flex flex-col min-h-0 overflow-hidden ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : isLight
                        ? 'bg-slate-100 text-slate-800 border border-slate-200'
                        : 'bg-slate-800/80 text-slate-100 border border-slate-700'
                    }`}
                  >
                    {msg.text}

                    {msg.suggestedProblems && msg.suggestedProblems.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.suggestedProblems.map((prob) => (
                          <button
                            key={prob.id}
                            onClick={() => onSelectProblem(prob)}
                            className={`text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                              isLight
                                ? 'bg-white border-indigo-200 hover:border-indigo-400 text-slate-900 shadow-xs'
                                : 'bg-[#0F172A] border-indigo-500/40 hover:border-indigo-400 text-slate-100'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-xs truncate">{prob.title}</div>
                              <div className="text-[10px] text-slate-500">
                                Module {prob.moduleId} • {prob.difficulty}
                              </div>
                            </div>
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {isUser && (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-700 text-slate-200'
                      }`}
                    >
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className={`p-3 border-t flex items-center gap-2.5 shrink-0 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
            }`}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your Java code, errors, complexity, or 202 problems..."
              className={`flex-1 px-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500'
                  : 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-400'
              }`}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
