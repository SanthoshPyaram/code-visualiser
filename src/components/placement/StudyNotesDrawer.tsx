import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  HelpCircle,
  Save,
  Sparkles,
  Table2,
  Youtube,
} from 'lucide-react';
import type { DayProgressRecord, PlacementDay } from '../../types/placement';
import type { ThemeMode } from '../CodeEditorPanel';
import { VectorDiagram } from './VectorDiagram';

interface StudyNotesDrawerProps {
  day: PlacementDay;
  mode: 'cs' | 'java';
  progress?: DayProgressRecord;
  currentCode: string;
  onSaveNotes: () => Promise<void> | void;
  onOpenRegenerateBot: (target: 'cs' | 'java') => void;
  theme: ThemeMode;
}

const DEF_COLOR_LIGHT = {
  indigo: 'bg-indigo-50/70 border-indigo-200 border-l-indigo-600',
  emerald: 'bg-emerald-50/70 border-emerald-200 border-l-emerald-600',
  amber: 'bg-amber-50/70 border-amber-200 border-l-amber-600',
  sky: 'bg-sky-50/70 border-sky-200 border-l-sky-600',
  purple: 'bg-purple-50/70 border-purple-200 border-l-purple-600',
  rose: 'bg-rose-50/70 border-rose-200 border-l-rose-600',
};

const DEF_COLOR_DARK = {
  indigo: 'bg-indigo-950/30 border-indigo-800/60 border-l-indigo-400',
  emerald: 'bg-emerald-950/30 border-emerald-800/60 border-l-emerald-400',
  amber: 'bg-amber-950/30 border-amber-800/60 border-l-amber-400',
  sky: 'bg-sky-950/30 border-sky-800/60 border-l-sky-400',
  purple: 'bg-purple-950/30 border-purple-800/60 border-l-purple-400',
  rose: 'bg-rose-950/30 border-rose-800/60 border-l-rose-400',
};

export const StudyNotesDrawer: React.FC<StudyNotesDrawerProps> = ({
  day,
  mode,
  progress,
  currentCode,
  onSaveNotes,
  onOpenRegenerateBot,
  theme,
}) => {
  const isLight = theme === 'light';
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const handleOpenInBrave = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSave = async () => {
    await onSaveNotes();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  if (mode === 'cs') {
    const custom = progress?.customCSNotes;
    const activeDiagram = custom?.extraSvgType ?? day.csNotes.diagramType;
    const defStyles = isLight ? DEF_COLOR_LIGHT : DEF_COLOR_DARK;

    return (
      <div
        className={`mt-4 rounded-2xl border p-4 sm:p-5 space-y-5 ${
          isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-[#0B1120]/80 border-slate-800'
        }`}
      >
        {/* Drawer Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <h4 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
              Core CS Scratch Notes — {day.csSubject}: {day.csTopic}
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenRegenerateBot('cs')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              ✨ Didn&apos;t like these notes? Regenerate with AI Chatbot
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
            >
              {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              {savedToast ? 'Saved!' : '💾 Save CS Notes'}
            </button>
          </div>
        </div>

        {/* Custom AI-Regenerated Notes Section (if replaced) */}
        {custom && (
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              isLight ? 'bg-indigo-50 border-indigo-300 text-indigo-950' : 'bg-indigo-950/40 border-indigo-500/40 text-indigo-100'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>✨ AI-Customized Notes (Active Version)</span>
              <span className="font-mono text-[10px] opacity-75">Updated {custom.updatedAt}</span>
            </div>
            <p className="text-xs leading-relaxed whitespace-pre-line">{custom.summary}</p>
            {custom.mcqs && custom.mcqs.length > 0 && (
              <div className="pt-2 space-y-1.5">
                {custom.mcqs.map((m, i) => (
                  <div key={i} className={`p-2 rounded-lg text-xs ${isLight ? 'bg-white/80' : 'bg-slate-900/60'}`}>
                    <div className="font-bold">MCQ {i + 1}: {m.q}</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold">Answer: {m.answer}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 1. Terminology & Definitions Grid */}
        <div>
          <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            1. From-Scratch Terminology &amp; Definitions
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {day.csNotes.definitions.map((def, idx) => (
              <div
                key={idx}
                className={`rounded-xl border border-l-4 p-3.5 shadow-2xs ${defStyles[def.color]}`}
              >
                <div className={`text-xs font-extrabold mb-1 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                  {def.term}
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {def.meaning}
                </p>
                <div
                  className={`mt-2 px-2.5 py-1.5 rounded-lg text-[11px] ${
                    isLight ? 'bg-white/90 text-slate-700 border border-slate-200/80' : 'bg-slate-900/70 text-slate-300'
                  }`}
                >
                  <span className="font-bold">Example:</span> {def.example}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Vector Diagram */}
        <div>
          <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            2. Interactive Vector Architecture Diagram
          </h5>
          <VectorDiagram
            type={activeDiagram}
            caption={day.csNotes.diagramCaption}
            theme={theme}
          />
        </div>

        {/* 3. Visual SQL Table Conversion Guide / Before & After Comparison */}
        {day.csNotes.conversionTables && day.csNotes.conversionTables.length > 0 && (
          <div className="space-y-3">
            <h5 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              <Table2 className="w-3.5 h-3.5 text-emerald-500" />
              3. Visual SQL Table Conversion &amp; Concrete Examples
            </h5>
            <div className="space-y-3.5">
              {day.csNotes.conversionTables.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className={`rounded-xl border p-3.5 space-y-3 ${
                    isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-[#0F172A] border-slate-800'
                  }`}
                >
                  <div>
                    <div className={`text-xs font-extrabold ${isLight ? 'text-indigo-900' : 'text-indigo-300'}`}>
                      {group.title}
                    </div>
                    <p className={`text-[11px] mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {group.ruleSummary}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                    {group.tables.map((tbl, tIdx) => (
                      <div
                        key={tIdx}
                        className={`overflow-x-auto rounded-lg border ${
                          isLight ? 'border-slate-200 bg-slate-50/70' : 'border-slate-800 bg-slate-900/60'
                        }`}
                      >
                        <div className={`flex items-center justify-between px-3 py-1.5 border-b text-[11px] font-extrabold ${
                          isLight ? 'bg-slate-100 border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-200'
                        }`}>
                          <span className="font-mono">{tbl.tableName}</span>
                          {tbl.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                              {tbl.badge}
                            </span>
                          )}
                        </div>
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className={isLight ? 'bg-white text-slate-700 border-b border-slate-200' : 'bg-slate-950/60 text-slate-300 border-b border-slate-800'}>
                              {tbl.columns.map((col, cIdx) => (
                                <th key={cIdx} className="py-1.5 px-2.5 font-mono font-bold whitespace-nowrap">
                                  {col.name}{' '}
                                  {col.keyTag && (
                                    <span
                                      className={`ml-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                        col.keyTag === 'PK'
                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                          : col.keyTag === 'FK'
                                          ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                                          : col.keyTag === 'PK/FK'
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                          : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                                      }`}
                                    >
                                      {col.keyTag}
                                    </span>
                                  )}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                            {tbl.rows.map((row, rIdx) => (
                              <tr key={rIdx} className={isLight ? 'bg-white/80' : 'bg-transparent'}>
                                {row.map((cell, cellIdx) => (
                                  <td key={cellIdx} className={`py-1.5 px-2.5 font-mono ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Industry Application + Rapid-Fire Interview Q&As */}
        <div>
          <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            4. Real-World Industry Application &amp; Placement Interview Q&amp;As
          </h5>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            className={`lg:col-span-5 rounded-xl border p-4 ${
              isLight ? 'bg-amber-50/70 border-amber-200' : 'bg-amber-950/25 border-amber-800/50'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-300 mb-2">
              <Briefcase className="w-4 h-4" />
              Industry Application: {day.csNotes.industryApplication.title}
            </div>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {day.csNotes.industryApplication.scenario}
            </p>
          </div>

          <div
            className={`lg:col-span-7 rounded-xl border p-4 space-y-2.5 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-600 dark:text-sky-400">
              <HelpCircle className="w-4 h-4" />
              Top 3 Placement Interview Questions
            </div>
            {day.csNotes.interviewQuestions.map((qa, i) => (
              <div
                key={i}
                className={`pt-2 ${i > 0 ? 'border-t border-slate-100 dark:border-slate-800' : ''}`}
              >
                <div className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                  Q{i + 1}. {qa.q}
                </div>
                <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  {qa.a}
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>

        {/* 5. Curated YouTube References + Brave Launcher */}
        <div
          className={`rounded-xl border p-3.5 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-rose-600 dark:text-rose-400 mb-2.5">
            <Youtube className="w-4 h-4" />
            5. Curated Video Lectures &amp; Brave Launcher
          </div>
          <div className="flex flex-wrap gap-2.5">
            {day.csNotes.youtubeLinks.map((yt) => (
              <div
                key={yt.url}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-xs ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold">{yt.title}</div>
                  <div className="text-[10px] text-slate-500">{yt.channel}</div>
                </div>
                <button
                  onClick={() => void handleOpenInBrave(yt.url)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-orange-500 hover:bg-orange-400 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                  title="Opens link & copies URL to clipboard for Brave"
                >
                  {copiedUrl === yt.url ? (
                    <>
                      <Copy className="w-3 h-3" /> Copied!
                    </>
                  ) : (
                    <>
                      🦁 Open in Brave <ExternalLink className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==================== JAVA & DSA SYNTAX NOTES ====================
  const customJava = progress?.customJavaNotes;
  const allKeywords = [
    ...day.javaNotes.keywordsTable,
    ...(customJava?.extraKeywords ?? []),
  ];

  return (
    <div
      className={`mt-4 rounded-2xl border p-4 sm:p-5 space-y-5 ${
        isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-[#0B1120]/80 border-slate-800'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-emerald-600" />
          <h4 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
            Java Syntax &amp; DSA Scratch Notes — {day.dsaTopic}
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenRegenerateBot('java')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            ✨ Didn&apos;t like these notes? Regenerate with AI Chatbot
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedToast ? 'Saved!' : '💾 Save Java + Notes'}
          </button>
        </div>
      </div>

      {customJava && (
        <div
          className={`rounded-xl border p-4 space-y-2 ${
            isLight ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>✨ AI-Customized Java Notes</span>
            <span className="font-mono text-[10px] opacity-75">Updated {customJava.updatedAt}</span>
          </div>
          <p className="text-xs leading-relaxed whitespace-pre-line">{customJava.summary}</p>
        </div>
      )}

      {/* 1. Java Keywords & Syntax Breakdown Table */}
      <div>
        <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          1. Java Keywords, Classes &amp; Complexity Breakdown
        </h5>
        <div
          className={`overflow-x-auto rounded-xl border ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-900 text-slate-300'}>
                <th className="py-2.5 px-3 font-bold">Command / Method</th>
                <th className="py-2.5 px-3 font-bold">What It Does</th>
                <th className="py-2.5 px-3 font-bold">Exact Java Syntax</th>
                <th className="py-2.5 px-3 font-bold">Input → Execution → Output Trace</th>
                <th className="py-2.5 px-3 font-bold">Big-O</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {allKeywords.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-300 whitespace-nowrap">
                    {row.keyword}
                  </td>
                  <td className={`py-2.5 px-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    {row.purpose}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                    <code>{row.syntax}</code>
                  </td>
                  <td className={`py-2.5 px-3 font-mono text-[11px] ${isLight ? 'text-amber-800 bg-amber-50/40' : 'text-amber-300 bg-amber-950/20'}`}>
                    {row.trace}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isLight ? 'bg-sky-100 text-sky-800' : 'bg-sky-500/20 text-sky-300'
                      }`}
                    >
                      {row.complexity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Vector Algorithm Diagram */}
      <div>
        <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          2. Memory &amp; Algorithm Vector Diagram
        </h5>
        <VectorDiagram
          type={day.javaNotes.diagramType}
          caption={day.javaNotes.diagramCaption}
          theme={theme}
        />
      </div>

      {/* 3. Annotated Example + Common Pitfalls */}
      <div>
        <h5 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          3. Complete Annotated Java Program &amp; Common Pitfalls
        </h5>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-700 bg-[#1E1E1E]">
          <div className="px-3 py-1.5 bg-[#252526] border-b border-[#333333] text-[11px] font-mono text-[#CCCCCC] font-semibold">
            Annotated Java Usage Example
          </div>
          <pre className="p-3.5 text-xs font-mono text-[#D4D4D4] overflow-x-auto leading-relaxed">
            <code>{currentCode || day.javaNotes.annotatedCode}</code>
          </pre>
        </div>

        <div
          className={`lg:col-span-5 rounded-xl border p-4 space-y-2 ${
            isLight ? 'bg-rose-50/70 border-rose-200' : 'bg-rose-950/25 border-rose-800/50'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4" />
            Common Interview Pitfalls to Avoid
          </div>
          <ul className={`list-disc pl-4 space-y-1.5 text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            {day.javaNotes.pitfalls.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
        </div>
      </div>

      {/* 4. Curated Java & DSA YouTube References + Brave Launcher */}
      {day.javaNotes.youtubeLinks && day.javaNotes.youtubeLinks.length > 0 && (
        <div
          className={`rounded-xl border p-3.5 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-rose-600 dark:text-rose-400 mb-2.5">
            <Youtube className="w-4 h-4" />
            4. Curated Java &amp; DSA Video Lectures (Striver / Kunal / NeetCode)
          </div>
          <div className="flex flex-wrap gap-2.5">
            {day.javaNotes.youtubeLinks.map((yt) => (
              <div
                key={yt.url}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-xs ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold">{yt.title}</div>
                  <div className="text-[10px] text-slate-500">{yt.channel}</div>
                </div>
                <button
                  onClick={() => void handleOpenInBrave(yt.url)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-orange-500 hover:bg-orange-400 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                  title="Opens link & copies URL to clipboard for Brave"
                >
                  {copiedUrl === yt.url ? (
                    <>
                      <Copy className="w-3 h-3" /> Copied!
                    </>
                  ) : (
                    <>
                      🦁 Open in Brave <ExternalLink className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
