import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Download,
  Flame,
  FolderCheck,
  FolderPlus,
  GitBranch,
  Keyboard,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { PLACEMENT_100_DAYS } from '../../data/placement100Data';
import type {
  CSSubject,
  DayProgressRecord,
  PlacementDay,
} from '../../types/placement';
import {
  buildCSNotesFileName,
  buildJavaFileName,
  buildJavaNotesFileName,
  downloadTextFile,
  pickLocalDirectory,
  renderCSNotesHtml,
  renderJavaNotesHtml,
  supportsDirectoryPicker,
  writeTextToDirectory,
  type DirHandle,
} from '../../utils/fileSystemVault';
import type { ThemeMode } from '../CodeEditorPanel';
import { VSCodeJavaWorkbench } from './VSCodeJavaWorkbench';
import { StudyNotesDrawer } from './StudyNotesDrawer';
import { AIStudyChatbot, type GeneratedStudyUpdate } from './AIStudyChatbot';

interface PlacementStudioProps {
  theme: ThemeMode;
  onSendCodeToVisualizer: (code: string, stdin: string) => void;
}

const STORAGE_KEY = 'rh_placement_100_progress_v1';

const CS_BADGE_LIGHT: Record<CSSubject, string> = {
  DBMS: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  OS: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CN: 'bg-sky-100 text-sky-800 border-sky-200',
  MIXED: 'bg-purple-100 text-purple-800 border-purple-200',
};

const CS_BADGE_DARK: Record<CSSubject, string> = {
  DBMS: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  OS: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  CN: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  MIXED: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
};

const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const pieces = Array.from({ length: 24 }, (_, i) => i);
  const colors = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((i) => {
        const left = 10 + ((i * 37) % 80);
        const color = colors[i % colors.length];
        return (
          <motion.div
            key={i}
            initial={{ y: -20, x: `${left}vw`, opacity: 1, rotate: 0, scale: 1 }}
            animate={{
              y: '85vh',
              x: `${left + (i % 2 === 0 ? 8 : -8)}vw`,
              opacity: 0,
              rotate: 360 * (i % 2 === 0 ? 1 : -1),
            }}
            transition={{ duration: 1.6 + (i % 5) * 0.15, ease: 'easeOut' }}
            style={{ backgroundColor: color }}
            className="absolute w-2.5 h-2.5 rounded-xs"
          />
        );
      })}
    </div>
  );
};

export const PlacementStudio: React.FC<PlacementStudioProps> = ({
  theme,
  onSendCodeToVisualizer,
}) => {
  const isLight = theme === 'light';

  const [progress, setProgress] = useState<Record<number, DayProgressRecord>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota
    }
  }, [progress]);

  const [javaDir, setJavaDir] = useState<DirHandle | null>(null);
  const [csDir, setCsDir] = useState<DirHandle | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Filters & active studio sub-tab
  const [viewMode, setViewMode] = useState<'days' | 'vault'>('days');
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'deepwork' | 'pending' | 'completed'>('all');

  // Per-day expanded states
  const [openCompilerDay, setOpenCompilerDay] = useState<number | null>(null);
  const [openNotes, setOpenNotes] = useState<Record<number, 'cs' | 'java' | null>>({});

  // AI Study Chatbot state
  const [botOpen, setBotOpen] = useState(false);
  const [botDayNum, setBotDayNum] = useState<number>(1);
  const [botTargetType, setBotTargetType] = useState<'cs' | 'java'>('cs');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const getRecord = (dayNum: number): DayProgressRecord =>
    progress[dayNum] ?? { dsaDone: false, csDone: false, practicedJava: false };

  const getDayCode = (d: PlacementDay) => progress[d.day]?.savedCode ?? d.javaStarterCode;
  const getDayStdin = (d: PlacementDay) => progress[d.day]?.savedStdin ?? d.javaStdin;

  const saveJavaAndNotesToDisk = async (
    dayObj: PlacementDay,
    code: string,
    stdin: string,
    recOverride?: DayProgressRecord
  ) => {
    const rec = recOverride ?? getRecord(dayObj.day);
    const javaFile = buildJavaFileName(dayObj);
    const notesFile = buildJavaNotesFileName(dayObj);
    const html = renderJavaNotesHtml(dayObj, code, rec);

    setProgress((prev) => ({
      ...prev,
      [dayObj.day]: {
        ...getRecord(dayObj.day),
        practicedJava: true,
        savedCode: code,
        savedStdin: stdin,
        lastSavedAt: new Date().toLocaleTimeString(),
      },
    }));

    if (javaDir) {
      const ok1 = await writeTextToDirectory(javaDir, javaFile, code);
      const ok2 = await writeTextToDirectory(javaDir, notesFile, html);
      if (ok1 && ok2) {
        showToast(`Auto-saved ${javaFile} & Java Notes to "${javaDir.name}"!`);
        return;
      }
    }
    downloadTextFile(javaFile, code, 'text/x-java-source;charset=utf-8');
    downloadTextFile(notesFile, html, 'text/html;charset=utf-8');
    showToast(`Downloaded ${javaFile} & Java Notes (link a folder for silent auto-save).`);
  };

  const saveCSNotesToDisk = async (dayObj: PlacementDay, recOverride?: DayProgressRecord) => {
    const rec = recOverride ?? getRecord(dayObj.day);
    const csFile = buildCSNotesFileName(dayObj);
    const html = renderCSNotesHtml(dayObj, rec);

    if (csDir) {
      const ok = await writeTextToDirectory(csDir, csFile, html);
      if (ok) {
        showToast(`Auto-saved ${csFile} to "${csDir.name}"!`);
        return;
      }
    }
    downloadTextFile(csFile, html, 'text/html;charset=utf-8');
    showToast(`Downloaded ${csFile} (link Core CS folder for silent auto-save).`);
  };

  const toggleCheckbox = async (dayObj: PlacementDay, field: 'dsaDone' | 'csDone') => {
    const cur = getRecord(dayObj.day);
    const nextVal = !cur[field];
    const nextRec: DayProgressRecord = { ...cur, [field]: nextVal };

    setProgress((prev) => ({
      ...prev,
      [dayObj.day]: nextRec,
    }));

    if (nextRec.dsaDone && nextRec.csDone) {
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 1800);
    }

    if (field === 'csDone' && nextVal && csDir) {
      await saveCSNotesToDisk(dayObj, nextRec);
    }
  };

  const handleReplaceDayNotes = async (dayNum: number, update: GeneratedStudyUpdate) => {
    const dayObj = PLACEMENT_100_DAYS.find((d) => d.day === dayNum);
    if (!dayObj) return;
    const cur = getRecord(dayNum);
    const stamp = new Date().toLocaleTimeString();

    const nextRec: DayProgressRecord =
      update.target === 'cs'
        ? {
            ...cur,
            customCSNotes: {
              summary: update.summary,
              analogy: update.analogy,
              mcqs: update.mcqs,
              extraSvgType: update.extraSvgType,
              updatedAt: stamp,
            },
          }
        : {
            ...cur,
            customJavaNotes: {
              summary: update.summary,
              extraKeywords: update.extraKeywords,
              mcqs: update.mcqs,
              updatedAt: stamp,
            },
          };

    setProgress((prev) => ({ ...prev, [dayNum]: nextRec }));

    if (update.target === 'cs' && csDir) {
      await writeTextToDirectory(csDir, buildCSNotesFileName(dayObj), renderCSNotesHtml(dayObj, nextRec));
      showToast(`Replaced Day ${dayNum} CS notes & synced to "${csDir.name}"!`);
    } else if (update.target === 'java' && javaDir) {
      await writeTextToDirectory(
        javaDir,
        buildJavaNotesFileName(dayObj),
        renderJavaNotesHtml(dayObj, getDayCode(dayObj), nextRec)
      );
      showToast(`Replaced Day ${dayNum} Java notes & synced to "${javaDir.name}"!`);
    } else {
      showToast(`Replaced Day ${dayNum} ${update.target.toUpperCase()} notes in browser storage!`);
    }
  };

  // Live metrics
  const stats = useMemo(() => {
    let dsaDone = 0;
    let csDone = 0;
    let fullDays = 0;
    let deepWorkDone = 0;
    let practicedJava = 0;
    for (const d of PLACEMENT_100_DAYS) {
      const r = progress[d.day];
      if (!r) continue;
      if (r.dsaDone) dsaDone++;
      if (r.csDone) csDone++;
      if (r.dsaDone && r.csDone) {
        fullDays++;
        if (d.isDeepWork) deepWorkDone++;
      }
      if (r.practicedJava) practicedJava++;
    }
    return { dsaDone, csDone, fullDays, deepWorkDone, practicedJava };
  }, [progress]);

  const filteredDays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PLACEMENT_100_DAYS.filter((d) => {
      if (phaseFilter !== 'all' && d.phase !== phaseFilter) return false;
      const r = getRecord(d.day);
      const isComplete = r.dsaDone && r.csDone;
      if (statusFilter === 'deepwork' && !d.isDeepWork) return false;
      if (statusFilter === 'completed' && !isComplete) return false;
      if (statusFilter === 'pending' && isComplete) return false;
      if (!q) return true;
      return (
        `day ${d.day}`.includes(q) ||
        String(d.day) === q ||
        d.dsaTopic.toLowerCase().includes(q) ||
        d.csTopic.toLowerCase().includes(q) ||
        d.csSubject.toLowerCase().includes(q)
      );
    });
  }, [search, phaseFilter, statusFilter, progress]);

  const vaultDays = useMemo(
    () =>
      PLACEMENT_100_DAYS.filter((d) => {
        const r = progress[d.day];
        return r && (r.practicedJava || r.customCSNotes || r.customJavaNotes || r.dsaDone || r.csDone);
      }),
    [progress]
  );

  const activeBotDay = PLACEMENT_100_DAYS.find((d) => d.day === botDayNum) ?? PLACEMENT_100_DAYS[0];
  const badgeMap = isLight ? CS_BADGE_LIGHT : CS_BADGE_DARK;
  const fsSupported = supportsDirectoryPicker();

  return (
    <div
      className={`flex-1 min-h-0 overflow-y-auto ${
        isLight ? 'bg-[#EFF4FF] text-slate-900' : 'bg-[#070B14] text-slate-100'
      }`}
    >
      <ConfettiBurst active={showConfetti} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
        {/* Top Banner: Title + Dual Folder Auto-Save Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Intro + Progress Dashboard */}
          <div
            className={`lg:col-span-7 rounded-2xl border p-5 shadow-xs space-y-4 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                    100-Day Placement Master Studio
                  </h2>
                </div>
                <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  No rigid calendar dates — progress strictly from Day 1 to Day 100 at your own pace
                </p>
              </div>

              <button
                onClick={() => {
                  setBotDayNum(openCompilerDay ?? 1);
                  setBotOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                AI Study Chatbot
              </button>
            </div>

            {/* 5 Animated Progress Bars */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'DSA Done', val: stats.dsaDone, max: 100, bar: 'bg-amber-500' },
                { label: 'Core CS Done', val: stats.csDone, max: 100, bar: 'bg-indigo-600' },
                { label: 'Full Days', val: stats.fullDays, max: 100, bar: 'bg-emerald-500' },
                { label: 'Deep-Work', val: stats.deepWorkDone, max: 28, bar: 'bg-rose-500' },
                { label: 'Java Practiced', val: stats.practicedJava, max: 100, bar: 'bg-sky-500' },
              ].map((m) => {
                const pct = Math.min(100, Math.round((m.val / m.max) * 100));
                return (
                  <div
                    key={m.label}
                    className={`rounded-xl border p-2.5 ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-500 uppercase">{m.label}</div>
                    <div className="text-sm font-extrabold font-mono mt-0.5">
                      {m.val} <span className="text-[11px] font-normal text-slate-500">/ {m.max}</span>
                    </div>
                    <div className={`h-1.5 rounded-full mt-1.5 overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.4 }}
                        className={`h-full rounded-full ${m.bar}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dual Local Folder Auto-Save Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {/* Folder 1: Java Practice */}
            <div
              className={`rounded-2xl border p-4 shadow-xs flex items-center justify-between gap-3 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <span>☕ Folder 1 — Java Practice &amp; DSA Notes</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {javaDir
                    ? `Linked: ${javaDir.name} (Auto-saving .java & .html)`
                    : fsSupported
                    ? 'Link a local folder to auto-save .java & HTML notes'
                    : 'Auto-downloads .java & .html files directly'}
                </p>
              </div>
              <button
                onClick={async () => {
                  const dir = await pickLocalDirectory();
                  if (dir) {
                    setJavaDir(dir);
                    showToast(`Linked Java folder "${dir.name}"!`);
                  } else if (!fsSupported) {
                    showToast('Browser lacks Folder Picker — files will download automatically.');
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition ${
                  javaDir
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-white'
                }`}
              >
                {javaDir ? <FolderCheck className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}
                {javaDir ? 'Linked' : 'Choose Java Folder'}
              </button>
            </div>

            {/* Folder 2: Core CS Notes */}
            <div
              className={`rounded-2xl border p-4 shadow-xs flex items-center justify-between gap-3 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <span>📚 Folder 2 — Core CS Scratch Notes</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {csDir
                    ? `Linked: ${csDir.name} (Auto-saving OS/DBMS/CN HTML)`
                    : fsSupported
                    ? 'Auto-saves notes when ticking CS Done or Save CS'
                    : 'Auto-downloads rich HTML scratch notes'}
                </p>
              </div>
              <button
                onClick={async () => {
                  const dir = await pickLocalDirectory();
                  if (dir) {
                    setCsDir(dir);
                    showToast(`Linked CS Notes folder "${dir.name}"!`);
                  } else if (!fsSupported) {
                    showToast('Browser lacks Folder Picker — notes will download automatically.');
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition ${
                  csDir
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {csDir ? <FolderCheck className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}
                {csDir ? 'Linked' : 'Choose CS Notes Folder'}
              </button>
            </div>
          </div>
        </div>

        {/* Search, Phase Filter, Status Filter & Vault Tab */}
        <div
          className={`rounded-2xl border p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          {/* View Tabs: 100-Day Plan vs Saved Revision Vault */}
          <div
            className={`flex items-center p-0.5 rounded-xl border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#0B1120] border-slate-800'
            }`}
          >
            <button
              onClick={() => setViewMode('days')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'days'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'bg-slate-800 text-amber-300'
                  : 'text-slate-500'
              }`}
            >
              100-Day Curriculum
            </button>
            <button
              onClick={() => setViewMode('vault')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'vault'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'bg-slate-800 text-emerald-300'
                  : 'text-slate-500'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              Saved Revision Vault ({vaultDays.length})
            </button>
          </div>

          {viewMode === 'days' && (
            <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Day #, DSA, OS, DBMS, CN..."
                  className={`w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                      : 'bg-[#0B1120] border-slate-700 text-slate-100 focus:border-indigo-400'
                  }`}
                />
              </div>

              <select
                value={String(phaseFilter)}
                onChange={(e) =>
                  setPhaseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-[#0B1120] border-slate-700 text-slate-200'
                }`}
              >
                <option value="all">All Phases (1–5)</option>
                <option value="1">Phase 1 (Days 1–20)</option>
                <option value="2">Phase 2 (Days 21–45)</option>
                <option value="3">Phase 3 (Days 46–70)</option>
                <option value="4">Phase 4 (Days 71–89)</option>
                <option value="5">Phase 5 (Days 90–100)</option>
              </select>

              <div className="flex items-center gap-1">
                {(['all', 'deepwork', 'pending', 'completed'] as const).map((sf) => (
                  <button
                    key={sf}
                    onClick={() => setStatusFilter(sf)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border capitalize transition cursor-pointer ${
                      statusFilter === sf
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {sf === 'deepwork' ? 'Deep-Work' : sf}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ==================== SAVED REVISION VAULT VIEW ==================== */}
        {viewMode === 'vault' && (
          <div className="space-y-3">
            {vaultDays.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
                }`}
              >
                <Archive className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold">Your Revision Vault is empty</p>
                <p className="text-xs text-slate-500 mt-1">
                  Save Java code, tick DSA/CS checkboxes, or customize notes with the AI Chatbot to populate your Revision Vault.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vaultDays.map((d) => {
                  const rec = getRecord(d.day);
                  return (
                    <div
                      key={d.day}
                      className={`rounded-2xl border p-4 space-y-3 shadow-2xs ${
                        isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                          Day {d.day} • {d.csSubject}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          {rec.practicedJava && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              Java Saved
                            </span>
                          )}
                          {(rec.customCSNotes || rec.customJavaNotes) && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold">
                              AI Customized
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs font-bold">{d.dsaTopic}</div>
                      <div className="text-xs text-slate-500">{d.csTopic}</div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={() => downloadTextFile(buildJavaNotesFileName(d), renderJavaNotesHtml(d, getDayCode(d), rec), 'text/html')}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> Java Notes
                        </button>
                        <button
                          onClick={() => downloadTextFile(buildCSNotesFileName(d), renderCSNotesHtml(d, rec), 'text/html')}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> CS Notes
                        </button>
                        <button
                          onClick={() => onSendCodeToVisualizer(getDayCode(d), getDayStdin(d))}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <GitBranch className="w-3 h-3" /> Visualize
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== 100-DAY CURRICULUM CARDS ==================== */}
        {viewMode === 'days' && (
          <div className="space-y-4">
            {filteredDays.map((dayObj) => {
              const rec = getRecord(dayObj.day);
              const isCompilerOpen = openCompilerDay === dayObj.day;
              const activeNoteDrawer = openNotes[dayObj.day] ?? null;
              const dayCode = getDayCode(dayObj);
              const dayStdin = getDayStdin(dayObj);
              const isDayDone = rec.dsaDone && rec.csDone;

              return (
                <motion.article
                  key={dayObj.day}
                  layout="position"
                  className={`rounded-2xl border p-4 sm:p-5 transition shadow-2xs ${
                    isDayDone
                      ? isLight
                        ? 'bg-emerald-50/40 border-emerald-300'
                        : 'bg-emerald-950/15 border-emerald-700/50'
                      : isLight
                      ? 'bg-white border-slate-200'
                      : 'bg-[#0F172A] border-slate-800'
                  }`}
                >
                  {/* Card Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-[260px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono text-xs font-extrabold">
                          Day {dayObj.day}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeMap[dayObj.csSubject]}`}
                        >
                          {dayObj.csSubject}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {dayObj.phaseTitle}
                        </span>
                        {dayObj.isDeepWork && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                            <Flame className="w-3 h-3 text-rose-600" />
                            Deep-Work Block
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            Java &amp; DSA Focus
                          </div>
                          <h3 className="text-sm font-extrabold mt-0.5">{dayObj.dsaTopic}</h3>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {dayObj.dsaSubtopics.map((st) => (
                              <span
                                key={st}
                                className={`text-[10px] px-2 py-0.5 rounded border ${
                                  isLight
                                    ? 'bg-slate-50 border-slate-200 text-slate-600'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                {st}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Core CS ({dayObj.csSubject}) Focus
                          </div>
                          <h3 className="text-sm font-extrabold mt-0.5">{dayObj.csTopic}</h3>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {dayObj.csSubtopics.map((st) => (
                              <span
                                key={st}
                                className={`text-[10px] px-2 py-0.5 rounded border ${
                                  isLight
                                    ? 'bg-slate-50 border-slate-200 text-slate-600'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                {st}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Checkboxes */}
                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer select-none transition ${
                          rec.dsaDone
                            ? 'bg-amber-500 text-white border-amber-500'
                            : isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={rec.dsaDone}
                          onChange={() => void toggleCheckbox(dayObj, 'dsaDone')}
                          className="accent-white"
                        />
                        DSA Done
                      </label>

                      <label
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer select-none transition ${
                          rec.csDone
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={rec.csDone}
                          onChange={() => void toggleCheckbox(dayObj, 'csDone')}
                          className="accent-white"
                        />
                        CS Done
                      </label>
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        setOpenCompilerDay(isCompilerOpen ? null : dayObj.day)
                      }
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isCompilerOpen
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : isLight
                          ? 'bg-slate-900 hover:bg-slate-800 text-white'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {isCompilerOpen ? (
                        <>
                          <X className="w-3.5 h-3.5" /> ✖ Close Java Compiler
                        </>
                      ) : (
                        <>
                          <Keyboard className="w-3.5 h-3.5" /> ⌨️ Open Java Compiler
                        </>
                      )}
                    </button>

                    <button
                      onClick={() =>
                        setOpenNotes((prev) => ({
                          ...prev,
                          [dayObj.day]: activeNoteDrawer === 'cs' ? null : 'cs',
                        }))
                      }
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        activeNoteDrawer === 'cs'
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : isLight
                          ? 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-800'
                          : 'bg-indigo-950/40 border-indigo-500/40 text-indigo-200'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      📚 Core CS Scratch Notes
                    </button>

                    <button
                      onClick={() =>
                        setOpenNotes((prev) => ({
                          ...prev,
                          [dayObj.day]: activeNoteDrawer === 'java' ? null : 'java',
                        }))
                      }
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        activeNoteDrawer === 'java'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : isLight
                          ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                          : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      📖 Java Syntax &amp; DSA Notes
                    </button>

                    <button
                      onClick={() => onSendCodeToVisualizer(dayCode, dayStdin)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ml-auto ${
                        isLight
                          ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900'
                          : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      🔄 Send Code to Visualizer
                    </button>
                  </div>

                  {/* Expanded Notes Drawer */}
                  {activeNoteDrawer && (
                    <StudyNotesDrawer
                      day={dayObj}
                      mode={activeNoteDrawer}
                      progress={rec}
                      currentCode={dayCode}
                      onSaveNotes={async () => {
                        if (activeNoteDrawer === 'cs') {
                          await saveCSNotesToDisk(dayObj);
                        } else {
                          await saveJavaAndNotesToDisk(dayObj, dayCode, dayStdin);
                        }
                      }}
                      onOpenRegenerateBot={(target) => {
                        setBotDayNum(dayObj.day);
                        setBotTargetType(target);
                        setBotOpen(true);
                      }}
                      theme={theme}
                    />
                  )}

                  {/* Expanded Large VS Code Java Compiler Workbench */}
                  {isCompilerOpen && (
                    <VSCodeJavaWorkbench
                      day={dayObj}
                      code={dayCode}
                      stdin={dayStdin}
                      onCodeChange={(newCode) =>
                        setProgress((prev) => ({
                          ...prev,
                          [dayObj.day]: { ...getRecord(dayObj.day), savedCode: newCode },
                        }))
                      }
                      onStdinChange={(newStdin) =>
                        setProgress((prev) => ({
                          ...prev,
                          [dayObj.day]: { ...getRecord(dayObj.day), savedStdin: newStdin },
                        }))
                      }
                      onSaveJavaAndNotes={(c, s) => saveJavaAndNotesToDisk(dayObj, c, s)}
                      onSendToVisualizer={onSendCodeToVisualizer}
                      onClose={() => setOpenCompilerDay(null)}
                    />
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Quick Bot Button if closed */}
      {!botOpen && (
        <button
          onClick={() => {
            setBotDayNum(openCompilerDay ?? 1);
            setBotOpen(true);
          }}
          className="fixed bottom-5 left-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-xl cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          AI Study Chatbot
        </button>
      )}

      {/* Integrated AI Study Chatbot */}
      <AIStudyChatbot
        isOpen={botOpen}
        onClose={() => setBotOpen(false)}
        day={activeBotDay}
        targetNoteType={botTargetType}
        currentCode={getDayCode(activeBotDay)}
        onReplaceDayNotes={handleReplaceDayNotes}
        theme={theme}
      />
    </div>
  );
};
