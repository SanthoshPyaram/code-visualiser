import { describe, it, expect } from 'vitest';
import { PLACEMENT_100_DAYS } from './placement100Data';
import { executeJavaProgram } from '../engine/javaInterpreter';
import {
  normalizeJavaFileName,
  renderCSNotesHtml,
  renderJavaNotesHtml,
  saveJavaCodeToChosenFolder,
  suggestJavaFileName,
  type DirHandle,
} from '../utils/fileSystemVault';
import { synthesizeOfflineStudyResponse } from '../components/placement/AIStudyChatbot';

describe('100-Day Placement Master Studio', () => {
  it('contains sequential Days 1 to 100 with 28 Deep-Work blocks and no calendar dates', () => {
    expect(PLACEMENT_100_DAYS.length).toBe(100);
    PLACEMENT_100_DAYS.forEach((d, idx) => {
      expect(d.day).toBe(idx + 1);
      expect(d.csNotes.definitions.length).toBeGreaterThanOrEqual(5);
      expect(d.csNotes.conversionTables.length).toBeGreaterThanOrEqual(1);
      expect(d.csNotes.interviewQuestions.length).toBeGreaterThanOrEqual(3);
      expect(d.csNotes.youtubeLinks.length).toBeGreaterThanOrEqual(2);
      expect(d.javaNotes.keywordsTable.length).toBeGreaterThanOrEqual(4);
      d.javaNotes.keywordsTable.forEach((row) => {
        expect(row.trace.trim().length).toBeGreaterThan(3);
      });
      expect(d.javaNotes.youtubeLinks.length).toBeGreaterThanOrEqual(2);
      expect(d.javaNotes.pitfalls.length).toBeGreaterThanOrEqual(2);
    });
    const deepWorkCount = PLACEMENT_100_DAYS.filter((d) => d.isDeepWork).length;
    expect(deepWorkCount).toBe(28);
  });

  it('enforces Zero-Skip completeness on Day 2 ER Model + Java Collections I and Day 3 Collections II', () => {
    const day2 = PLACEMENT_100_DAYS[1];
    expect(day2.csNotes.conversionTables.length).toBe(5);
    const day2DefsText = day2.csNotes.definitions.map((d) => d.term + ' ' + d.meaning).join(' ');
    expect(day2DefsText).toContain('Strong');
    expect(day2DefsText).toContain('Weak Entity');
    expect(day2DefsText).toContain('Multi-Valued');
    expect(day2DefsText).toContain('Derived');
    expect(day2DefsText).toContain('Total Participation');

    const day2JavaText = day2.javaNotes.keywordsTable.map((k) => k.keyword).join(' ');
    expect(day2JavaText).toContain('String.charAt');
    expect(day2JavaText).toContain('StringBuilder');
    expect(day2JavaText).toContain('ArrayList');
    expect(day2JavaText).toContain('LinkedList');

    const day3 = PLACEMENT_100_DAYS[2];
    const day3JavaText = day3.javaNotes.keywordsTable.map((k) => k.keyword).join(' ');
    expect(day3JavaText).toContain('HashSet');
    expect(day3JavaText).toContain('TreeSet');
    expect(day3JavaText).toContain('ArrayDeque');
    expect(day3JavaText).toContain('PriorityQueue');
    expect(day3JavaText).toContain('HashMap');
    expect(day3JavaText).toContain('TreeMap');
  });

  it('compiles and executes all 100 days starter Java programs cleanly', () => {
    const failures: Array<{ day: number; errors: unknown; output: string }> = [];
    for (const d of PLACEMENT_100_DAYS) {
      const res = executeJavaProgram(d.javaStarterCode, {
        mode: 'fast',
        maxDepth: 45,
        stdinInput: d.javaStdin,
      });
      if (!res.success || res.errors.length > 0 || res.consoleOutput.trim().length === 0) {
        failures.push({ day: d.day, errors: res.errors, output: res.consoleOutput });
      }
    }
    expect(failures).toEqual([]);
  });

  it('generates rich HTML note exports and offline AI study regenerations', () => {
    const day2 = PLACEMENT_100_DAYS[1];
    const csHtml = renderCSNotesHtml(day2);
    expect(csHtml).toContain('Day 2');
    expect(csHtml).toContain('ENROLLMENT (Bridge Table)');
    expect(csHtml).toContain('GUARDIAN (Weak Entity Table)');

    const javaHtml = renderJavaNotesHtml(day2, day2.javaStarterCode);
    expect(javaHtml).toContain('Day 2 Java');
    expect(javaHtml).toContain('Input → Output Trace');

    const mcqReply = synthesizeOfflineStudyResponse('Create 5 tricky placement MCQs', day2, 'cs');
    expect(mcqReply.payload.mcqs?.length).toBe(5);
  });

  it('saves user Java code directly into a chosen folder handle cleanly', async () => {
    expect(suggestJavaFileName('public class BinaryTreeDemo {}')).toBe('BinaryTreeDemo.java');
    expect(normalizeJavaFileName('custom_prog')).toBe('custom_prog.java');

    const written: Record<string, string> = {};
    const mockDir = {
      name: 'MyJavaPractice',
      getFileHandle: async (fname: string) => ({
        createWritable: async () => ({
          write: async (content: string) => {
            written[fname] = content;
          },
          close: async () => {},
        }),
      }),
    } as unknown as DirHandle;

    const code = 'public class QuickDemo { public static void main(String[] args) {} }';
    const res = await saveJavaCodeToChosenFolder(mockDir, 'QuickDemo', code);
    expect(res.ok).toBe(true);
    expect(res.mode).toBe('folder');
    expect(res.fileName).toBe('QuickDemo.java');
    expect(res.folderName).toBe('MyJavaPractice');
    expect(written['QuickDemo.java']).toBe(code);
  });
});
