export type CSSubject = 'DBMS' | 'OS' | 'CN' | 'MIXED';

export type CSDiagramType =
  | 'three-schema'
  | 'er-model'
  | 'relational-keys'
  | 'normalization'
  | 'acid-tx'
  | 'bplus-index'
  | 'process-states'
  | 'cpu-scheduling'
  | 'deadlock'
  | 'virtual-memory'
  | 'concurrency'
  | 'osi-tcp'
  | 'tcp-handshake'
  | 'http-dns'
  | 'routing';

export type DSADiagramType =
  | 'big-o'
  | 'arraylist-resize'
  | 'hashmap-buckets'
  | 'recursion-stack'
  | 'sliding-window'
  | 'binary-search'
  | 'linked-list'
  | 'monotonic-stack'
  | 'heap-tree'
  | 'binary-tree'
  | 'trie'
  | 'graph-bfs-dfs'
  | 'dijkstra'
  | 'dp-table';

export interface DefinitionCard {
  term: string;
  meaning: string;
  example: string;
  color: 'indigo' | 'emerald' | 'amber' | 'sky' | 'purple' | 'rose';
}

export interface InterviewQA {
  q: string;
  a: string;
}

export interface YouTubeRef {
  title: string;
  channel: string;
  url: string;
}

export interface ConversionTableColumn {
  name: string;
  keyTag?: 'PK' | 'FK' | 'PK/FK' | 'Partial PK';
}

export interface ConversionTable {
  tableName: string;
  badge?: string;
  columns: ConversionTableColumn[];
  rows: string[][];
}

export interface ConversionTableGroup {
  title: string;
  ruleSummary: string;
  tables: ConversionTable[];
}

export interface CoreCSNoteData {
  definitions: DefinitionCard[];
  diagramType: CSDiagramType;
  diagramCaption: string;
  conversionTables: ConversionTableGroup[];
  industryApplication: {
    title: string;
    scenario: string;
  };
  interviewQuestions: InterviewQA[];
  youtubeLinks: YouTubeRef[];
  customHtmlOverride?: string;
}

export interface JavaKeywordRow {
  keyword: string;
  purpose: string;
  syntax: string;
  trace: string;
  complexity: string;
}

export interface JavaDSANoteData {
  keywordsTable: JavaKeywordRow[];
  annotatedCode: string;
  pitfalls: string[];
  diagramType: DSADiagramType;
  diagramCaption: string;
  youtubeLinks: YouTubeRef[];
  customHtmlOverride?: string;
}

export interface PlacementDay {
  day: number;
  phase: 1 | 2 | 3 | 4 | 5;
  phaseTitle: string;
  isDeepWork: boolean;
  dsaTopic: string;
  dsaSubtopics: string[];
  csSubject: CSSubject;
  csTopic: string;
  csSubtopics: string[];
  javaStarterCode: string;
  javaStdin: string;
  csNotes: CoreCSNoteData;
  javaNotes: JavaDSANoteData;
}

export interface DayProgressRecord {
  dsaDone: boolean;
  csDone: boolean;
  practicedJava: boolean;
  savedCode?: string;
  savedStdin?: string;
  lastSavedAt?: string;
  customCSNotes?: {
    summary: string;
    analogy?: string;
    mcqs?: Array<{ q: string; options: string[]; answer: string; explanation: string }>;
    extraSvgType?: CSDiagramType;
    updatedAt: string;
  };
  customJavaNotes?: {
    summary: string;
    extraKeywords?: JavaKeywordRow[];
    mcqs?: Array<{ q: string; options: string[]; answer: string; explanation: string }>;
    updatedAt: string;
  };
}

export interface PlacementVaultState {
  progress: Record<number, DayProgressRecord>;
}
