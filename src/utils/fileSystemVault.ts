import type { DayProgressRecord, PlacementDay } from '../types/placement';

export type DirHandle = FileSystemDirectoryHandle;

export function supportsDirectoryPicker(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

export async function pickLocalDirectory(): Promise<DirHandle | null> {
  if (!supportsDirectoryPicker()) return null;
  try {
    const picker = (window as unknown as {
      showDirectoryPicker: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
    }).showDirectoryPicker;
    return await picker({ mode: 'readwrite' });
  } catch {
    return null;
  }
}

export async function writeTextToDirectory(
  dir: DirHandle,
  filename: string,
  content: string
): Promise<boolean> {
  try {
    const fileHandle = await dir.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

export async function ensureDirWritePermission(dir: DirHandle): Promise<boolean> {
  try {
    const d = dir as unknown as {
      queryPermission?: (o: { mode: 'readwrite' }) => Promise<PermissionState>;
      requestPermission?: (o: { mode: 'readwrite' }) => Promise<PermissionState>;
    };
    if (d.queryPermission) {
      const state = await d.queryPermission({ mode: 'readwrite' });
      if (state === 'granted') return true;
    }
    if (d.requestPermission) {
      const state = await d.requestPermission({ mode: 'readwrite' });
      return state === 'granted';
    }
    return true;
  } catch {
    return false;
  }
}

const IDB_NAME = 'recursion-helper-vault';
const IDB_STORE = 'handles';

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDirHandleToIdb(key: string, handle: DirHandle): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(handle, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IDB persistence failures
  }
}

export async function loadDirHandleFromIdb(key: string): Promise<DirHandle | null> {
  try {
    const db = await openVaultDb();
    const handle = await new Promise<DirHandle | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as DirHandle) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  } catch {
    return null;
  }
}

export function suggestJavaFileName(code: string, fallback = 'MySolution.java'): string {
  const stripped = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  const pubMatch = stripped.match(/\bpublic\s+(?:class|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/);
  if (pubMatch?.[1]) return `${pubMatch[1]}.java`;

  // If multiple non-public classes exist (e.g. `class Node {} class BS { public static void main... }`), prefer the class with main()
  const typeMatches = Array.from(
    stripped.matchAll(/\b(?:class|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/g)
  );
  if (typeMatches.length > 1) {
    const mainIdx = stripped.search(/\bstatic\s+void\s+main\s*\(/);
    if (mainIdx !== -1) {
      let owner: string | undefined;
      for (const m of typeMatches) {
        if ((m.index ?? 0) < mainIdx) owner = m[1];
      }
      if (owner) return `${owner}.java`;
    }
  }

  if (typeMatches[0]?.[1]) return `${typeMatches[0][1]}.java`;
  return fallback;
}

export function normalizeJavaFileName(rawName: string, fallback = 'MySolution.java'): string {
  const cleaned = rawName.trim().replace(/[<>:"/\\|?*]+/g, '_');
  if (!cleaned) return fallback;
  return cleaned.endsWith('.java') ? cleaned : `${cleaned}.java`;
}

export interface SaveCodeResult {
  ok: boolean;
  mode: 'folder' | 'download' | 'cancelled';
  fileName: string;
  folderName?: string;
}

export async function saveJavaCodeToChosenFolder(
  dir: DirHandle | null,
  rawFileName: string,
  code: string
): Promise<SaveCodeResult> {
  const fileName = normalizeJavaFileName(rawFileName, suggestJavaFileName(code));
  if (dir) {
    const permitted = await ensureDirWritePermission(dir);
    if (permitted) {
      const ok = await writeTextToDirectory(dir, fileName, code);
      if (ok) {
        return { ok: true, mode: 'folder', fileName, folderName: dir.name };
      }
    }
  }
  if (!supportsDirectoryPicker()) {
    downloadTextFile(fileName, code);
    return { ok: true, mode: 'download', fileName };
  }
  return { ok: false, mode: 'cancelled', fileName };
}

function sanitizePackageRelativePath(rawPath: string): string {
  const parts = rawPath
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => seg.trim().replace(/[<>:"|?*]+/g, '_'))
    .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');
  if (parts.length === 0) return 'Main.java';
  const last = parts[parts.length - 1];
  parts[parts.length - 1] = last.endsWith('.java') ? last : `${last}.java`;
  return parts.join('/');
}

export async function writeNestedTextToDirectory(
  rootDir: DirHandle,
  relativePath: string,
  content: string
): Promise<boolean> {
  try {
    const cleanRel = sanitizePackageRelativePath(relativePath);
    const parts = cleanRel.split('/');
    const fileName = parts.pop()!;
    let curDir: DirHandle = rootDir;
    for (const folder of parts) {
      curDir = await curDir.getDirectoryHandle(folder, { create: true });
    }
    const fileHandle = await curDir.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

export async function saveSinglePackageFileToChosenFolder(
  dir: DirHandle | null,
  relativePath: string,
  code: string
): Promise<SaveCodeResult> {
  const cleanRel = sanitizePackageRelativePath(relativePath);
  if (dir) {
    const permitted = await ensureDirWritePermission(dir);
    if (permitted) {
      const ok = await writeNestedTextToDirectory(dir, cleanRel, code);
      if (ok) {
        return { ok: true, mode: 'folder', fileName: cleanRel, folderName: dir.name };
      }
    }
  }
  if (!supportsDirectoryPicker()) {
    const flatName = cleanRel.replace(/\//g, '__');
    downloadTextFile(flatName, code);
    return { ok: true, mode: 'download', fileName: flatName };
  }
  return { ok: false, mode: 'cancelled', fileName: cleanRel };
}

export interface SavePackageProjectResult {
  ok: boolean;
  mode: 'folder' | 'download' | 'cancelled';
  savedCount: number;
  folderName?: string;
  savedPaths: string[];
}

export async function savePackageProjectToChosenFolder(
  dir: DirHandle | null,
  files: Array<{ path: string; code: string }>
): Promise<SavePackageProjectResult> {
  if (files.length === 0) {
    return { ok: false, mode: 'cancelled', savedCount: 0, savedPaths: [] };
  }
  if (dir) {
    const permitted = await ensureDirWritePermission(dir);
    if (permitted) {
      const savedPaths: string[] = [];
      for (const f of files) {
        const cleanRel = sanitizePackageRelativePath(f.path);
        const ok = await writeNestedTextToDirectory(dir, cleanRel, f.code);
        if (ok) savedPaths.push(cleanRel);
      }
      if (savedPaths.length === files.length) {
        return {
          ok: true,
          mode: 'folder',
          savedCount: savedPaths.length,
          folderName: dir.name,
          savedPaths,
        };
      }
    }
  }
  if (!supportsDirectoryPicker()) {
    const savedPaths: string[] = [];
    for (const f of files) {
      const cleanRel = sanitizePackageRelativePath(f.path);
      downloadTextFile(cleanRel.replace(/\//g, '__'), f.code);
      savedPaths.push(cleanRel);
    }
    return { ok: true, mode: 'download', savedCount: savedPaths.length, savedPaths };
  }
  return { ok: false, mode: 'cancelled', savedCount: 0, savedPaths: [] };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugifyTopic(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 38);
}

export function padDay(day: number): string {
  return String(day).padStart(3, '0');
}

export function buildJavaFileName(day: PlacementDay): string {
  return `Day_${padDay(day.day)}_${slugifyTopic(day.dsaTopic)}.java`;
}

export function buildJavaNotesFileName(day: PlacementDay): string {
  return `Day_${padDay(day.day)}_${slugifyTopic(day.dsaTopic)}_Java_Notes.html`;
}

export function buildCSNotesFileName(day: PlacementDay): string {
  return `Day_${padDay(day.day)}_${day.csSubject}_${slugifyTopic(day.csTopic)}_Notes.html`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCSNotesHtml(
  day: PlacementDay,
  progress?: DayProgressRecord,
  svgMarkup?: string
): string {
  const custom = progress?.customCSNotes;
  const defsHtml = day.csNotes.definitions
    .map(
      (d) => `
      <div class="card def-${d.color}">
        <div class="term">${escapeHtml(d.term)}</div>
        <p>${escapeHtml(d.meaning)}</p>
        <div class="ex"><strong>Example:</strong> ${escapeHtml(d.example)}</div>
      </div>`
    )
    .join('\n');

  const qasHtml = day.csNotes.interviewQuestions
    .map(
      (qa, idx) => `
      <div class="qa">
        <div class="q">Q${idx + 1}. ${escapeHtml(qa.q)}</div>
        <div class="a">${escapeHtml(qa.a)}</div>
      </div>`
    )
    .join('\n');

  const customHtml = custom
    ? `<section class="custom">
        <h2>AI-Customized Revision Notes (${escapeHtml(custom.updatedAt)})</h2>
        <p style="white-space:pre-line;">${escapeHtml(custom.summary)}</p>
        ${custom.analogy ? `<div class="ex"><strong>Analogy:</strong> ${escapeHtml(custom.analogy)}</div>` : ''}
      </section>`
    : '';

  const tablesHtml = (day.csNotes.conversionTables ?? [])
    .map(
      (grp) => `<div class="box">
        <h3>${escapeHtml(grp.title)}</h3>
        <p>${escapeHtml(grp.ruleSummary)}</p>
        ${grp.tables
          .map(
            (tbl) => `<h4>${escapeHtml(tbl.tableName)} ${tbl.badge ? `<span class="badge-dark">${escapeHtml(tbl.badge)}</span>` : ''}</h4>
            <table><thead><tr>${tbl.columns
              .map(
                (c) =>
                  `<th>${escapeHtml(c.name)}${
                    c.keyTag ? ` <span class="key">${escapeHtml(c.keyTag)}</span>` : ''
                  }</th>`
              )
              .join('')}</tr></thead>
            <tbody>${tbl.rows
              .map((r) => `<tr>${r.map((cell) => `<td><code>${escapeHtml(cell)}</code></td>`).join('')}</tr>`)
              .join('')}</tbody></table>`
          )
          .join('\n')}
      </div>`
    )
    .join('\n');

  const ytHtml = (day.csNotes.youtubeLinks ?? [])
    .map(
      (yt) =>
        `<li><a href="${escapeHtml(yt.url)}" target="_blank">${escapeHtml(yt.title)}</a> — <em>${escapeHtml(yt.channel)}</em></li>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Day ${day.day} - ${escapeHtml(day.csTopic)} (${day.csSubject})</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background:#F8FAFC; color:#0F172A; max-width:980px; margin:32px auto; padding:0 20px; line-height:1.6; }
  .header { background:linear-gradient(135deg,#4F46E5,#0EA5E9); color:#fff; padding:24px; border-radius:16px; margin-bottom:24px; }
  .badge { display:inline-block; background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; }
  .badge-dark { display:inline-block; background:#E0E7FF; color:#3730A3; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
  .key { background:#FEF3C7; color:#92400E; padding:1px 5px; border-radius:4px; font-size:10px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; margin:16px 0; }
  .card { background:#fff; border:1px solid #E2E8F0; border-left:4px solid #4F46E5; border-radius:12px; padding:14px; }
  .def-rose { border-left-color:#E11D48; } .def-emerald { border-left-color:#059669; } .def-amber { border-left-color:#D97706; } .def-sky { border-left-color:#0284C7; }
  .term { font-weight:800; color:#1E293B; margin-bottom:6px; }
  .ex { background:#F1F5F9; padding:8px 10px; border-radius:8px; font-size:13px; margin-top:8px; }
  .box { background:#fff; border:1px solid #CBD5E1; border-radius:14px; padding:18px; margin:18px 0; }
  table { width:100%; border-collapse:collapse; margin:10px 0 16px; font-size:12.5px; }
  th, td { padding:8px 10px; border:1px solid #E2E8F0; text-align:left; }
  th { background:#F1F5F9; font-weight:700; }
  .qa { padding:10px 0; border-bottom:1px solid #E2E8F0; }
  .q { font-weight:700; color:#1E3A8A; }
  .custom { background:#EEF2FF; border:1px solid #A5B4FC; border-radius:14px; padding:18px; margin:18px 0; }
</style>
</head>
<body>
  <div class="header">
    <span class="badge">Day ${day.day} • ${escapeHtml(day.csSubject)} • ${escapeHtml(day.phaseTitle)}</span>
    <h1 style="margin:8px 0 4px;">${escapeHtml(day.csTopic)}</h1>
  </div>
  ${customHtml}
  <h2>1. From-Scratch Terminology &amp; Definitions</h2>
  <div class="grid">${defsHtml}</div>
  ${svgMarkup ? `<div class="box"><h2>2. Interactive Vector Diagram</h2>${svgMarkup}<p><em>${escapeHtml(day.csNotes.diagramCaption)}</em></p></div>` : ''}
  ${tablesHtml ? `<h2>3. Visual SQL Table Conversion &amp; Concrete Examples</h2>${tablesHtml}` : ''}
  <div class="box">
    <h2>4. Industry Application &amp; Interview Q&amp;As: ${escapeHtml(day.csNotes.industryApplication.title)}</h2>
    <p>${escapeHtml(day.csNotes.industryApplication.scenario)}</p>
    ${qasHtml}
  </div>
  ${ytHtml ? `<div class="box"><h2>5. Curated Video Lectures</h2><ul>${ytHtml}</ul></div>` : ''}
</body>
</html>`;
}

export function renderJavaNotesHtml(
  day: PlacementDay,
  code: string,
  progress?: DayProgressRecord,
  svgMarkup?: string
): string {
  const custom = progress?.customJavaNotes;
  const rowsHtml = day.javaNotes.keywordsTable
    .map(
      (r) => `
      <tr>
        <td><code>${escapeHtml(r.keyword)}</code></td>
        <td>${escapeHtml(r.purpose)}</td>
        <td><code>${escapeHtml(r.syntax)}</code></td>
        <td><code>${escapeHtml(r.trace ?? '')}</code></td>
        <td><span class="pill">${escapeHtml(r.complexity)}</span></td>
      </tr>`
    )
    .join('\n');

  const pitfallsHtml = day.javaNotes.pitfalls.map((p) => `<li>${escapeHtml(p)}</li>`).join('');
  const ytHtml = (day.javaNotes.youtubeLinks ?? [])
    .map(
      (yt) =>
        `<li><a href="${escapeHtml(yt.url)}" target="_blank">${escapeHtml(yt.title)}</a> — <em>${escapeHtml(yt.channel)}</em></li>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Day ${day.day} Java Notes - ${escapeHtml(day.dsaTopic)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background:#F8FAFC; color:#0F172A; max-width:1040px; margin:32px auto; padding:0 20px; line-height:1.6; }
  .header { background:linear-gradient(135deg,#059669,#0284C7); color:#fff; padding:24px; border-radius:16px; margin-bottom:24px; }
  table { width:100%; border-collapse:collapse; background:#fff; border-radius:12px; overflow:hidden; border:1px solid #E2E8F0; }
  th, td { padding:10px 12px; border-bottom:1px solid #E2E8F0; text-align:left; font-size:12.5px; }
  th { background:#F1F5F9; font-weight:700; }
  pre { background:#1E1E1E; color:#D4D4D4; padding:16px; border-radius:12px; overflow-x:auto; font-size:13px; }
  .pill { background:#E0F2FE; color:#0369A1; padding:2px 8px; border-radius:999px; font-weight:700; font-size:11px; }
  .box { background:#fff; border:1px solid #CBD5E1; border-radius:14px; padding:18px; margin:18px 0; }
</style>
</head>
<body>
  <div class="header">
    <div><strong>Day ${day.day} Java &amp; DSA Revision Notes</strong></div>
    <h1 style="margin:6px 0 0;">${escapeHtml(day.dsaTopic)}</h1>
  </div>
  ${custom ? `<div class="box"><h2>AI-Regenerated Summary</h2><p style="white-space:pre-line;">${escapeHtml(custom.summary)}</p></div>` : ''}
  <h2>1. Complete Command, Syntax &amp; Input → Output Trace Table</h2>
  <table>
    <thead><tr><th>Command / Method</th><th>What It Does</th><th>Exact Java Syntax</th><th>Input → Output Trace</th><th>Big-O</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  ${svgMarkup ? `<div class="box"><h2>2. Memory / Algorithm Vector Diagram</h2>${svgMarkup}<p><em>${escapeHtml(day.javaNotes.diagramCaption)}</em></p></div>` : ''}
  <div class="box">
    <h2>3. Practiced Java Code &amp; Common Pitfalls</h2>
    <pre><code>${escapeHtml(code)}</code></pre>
    <ul>${pitfallsHtml}</ul>
  </div>
  ${ytHtml ? `<div class="box"><h2>4. Curated Java &amp; DSA Video Lectures</h2><ul>${ytHtml}</ul></div>` : ''}
</body>
</html>`;
}
