import React, { useRef, useState } from 'react';
import { Download, Image as ImageIcon, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { CSDiagramType, DSADiagramType } from '../../types/placement';
import type { ThemeMode } from '../CodeEditorPanel';

export type AnyDiagramType = CSDiagramType | DSADiagramType;

interface VectorDiagramProps {
  type: AnyDiagramType;
  caption: string;
  theme: ThemeMode;
  compact?: boolean;
}

function renderDiagramContent(type: AnyDiagramType): React.ReactNode {
  switch (type) {
    case 'three-schema':
      return (
        <>
          <rect x="60" y="18" width="480" height="58" rx="12" fill="url(#gradSky)" stroke="#0284C7" strokeWidth="2" />
          <text x="300" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">EXTERNAL LEVEL (User Views)</text>
          <text x="300" y="59" textAnchor="middle" fill="#E0F2FE" fontSize="11">Student Portal View   |   Faculty View   |   Admin View</text>

          <line x1="300" y1="76" x2="300" y2="112" stroke="#4F46E5" strokeWidth="2.5" markerEnd="url(#arrowBlue)" markerStart="url(#arrowBlue)" />
          <rect x="195" y="83" width="210" height="22" rx="11" fill="#EEF2FF" stroke="#6366F1" />
          <text x="300" y="98" textAnchor="middle" fill="#3730A3" fontSize="10.5" fontWeight="700">Logical Data Independence</text>

          <rect x="60" y="114" width="480" height="62" rx="12" fill="url(#gradIndigo)" stroke="#4338CA" strokeWidth="2" />
          <text x="300" y="137" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">CONCEPTUAL SCHEMA (Logical Structure)</text>
          <text x="300" y="158" textAnchor="middle" fill="#E0E7FF" fontSize="11">Tables, Columns, Data Types, Primary/Foreign Keys &amp; Constraints</text>

          <line x1="300" y1="176" x2="300" y2="212" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" markerStart="url(#arrowEmerald)" />
          <rect x="195" y="183" width="210" height="22" rx="11" fill="#ECFDF5" stroke="#10B981" />
          <text x="300" y="198" textAnchor="middle" fill="#065F46" fontSize="10.5" fontWeight="700">Physical Data Independence</text>

          <rect x="60" y="214" width="480" height="58" rx="12" fill="url(#gradEmerald)" stroke="#047857" strokeWidth="2" />
          <text x="300" y="236" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">INTERNAL SCHEMA (Physical Disk Storage)</text>
          <text x="300" y="256" textAnchor="middle" fill="#D1FAE5" fontSize="11">B+ Tree Indexes, Heap Pages, Compression &amp; Block Pointers</text>
        </>
      );

    case 'er-model':
      return (
        <>
          {/* Strong Entity STUDENT */}
          <rect x="28" y="96" width="122" height="54" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.5" />
          <text x="89" y="119" textAnchor="middle" fill="#1E1B4B" fontSize="12.5" fontWeight="800">STUDENT</text>
          <text x="89" y="136" textAnchor="middle" fill="#4338CA" fontSize="9.5">Strong Entity</text>

          {/* Key Attribute (Underlined) */}
          <ellipse cx="48" cy="34" rx="38" ry="17" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="48" y="38" textAnchor="middle" fill="#78350F" fontSize="9.5" fontWeight="700" textDecoration="underline">stud_id</text>
          <line x1="56" y1="51" x2="72" y2="96" stroke="#D97706" strokeWidth="1.6" />

          {/* Multi-Valued Attribute (Double Oval) */}
          <ellipse cx="136" cy="34" rx="41" ry="18" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.8" />
          <ellipse cx="136" cy="34" rx="35" ry="13" fill="none" stroke="#DB2777" strokeWidth="1.2" />
          <text x="136" y="37.5" textAnchor="middle" fill="#831843" fontSize="9" fontWeight="700">phones{}</text>
          <line x1="126" y1="52" x2="108" y2="96" stroke="#DB2777" strokeWidth="1.6" />

          {/* Derived Attribute (Dashed Oval) */}
          <ellipse cx="46" cy="198" rx="36" ry="16" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" strokeDasharray="4,3" />
          <text x="46" y="202" textAnchor="middle" fill="#0C4A6E" fontSize="9.5" fontWeight="700">age (derived)</text>
          <line x1="60" y1="183" x2="78" y2="150" stroke="#0284C7" strokeWidth="1.5" />

          {/* Relationship ENROLLS (M:N) */}
          <polygon points="242,84 298,123 242,162 186,123" fill="url(#gradAmber)" stroke="#B45309" strokeWidth="2.2" />
          <text x="242" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">ENROLLS</text>

          {/* Partial (single) vs Total (double) lines */}
          <line x1="150" y1="123" x2="186" y2="123" stroke="#334155" strokeWidth="2" />
          <text x="168" y="114" textAnchor="middle" fill="#DC2626" fontSize="11" fontWeight="800">M</text>

          <line x1="298" y1="120" x2="342" y2="120" stroke="#334155" strokeWidth="1.8" />
          <line x1="298" y1="126" x2="342" y2="126" stroke="#334155" strokeWidth="1.8" />
          <text x="320" y="113" textAnchor="middle" fill="#DC2626" fontSize="11" fontWeight="800">N</text>

          {/* Strong Entity COURSE */}
          <rect x="342" y="96" width="112" height="54" rx="6" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
          <text x="398" y="119" textAnchor="middle" fill="#064E3B" fontSize="12" fontWeight="800">COURSE</text>
          <text x="398" y="136" textAnchor="middle" fill="#047857" fontSize="9.5">Total === Line</text>

          {/* Weak Entity GUARDIAN + Double Diamond OWNS */}
          <polygon points="242,190 292,220 242,250 192,220" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <polygon points="242,196 282,220 242,244 202,220" fill="none" stroke="#B45309" strokeWidth="1.4" />
          <text x="242" y="224" textAnchor="middle" fill="#78350F" fontSize="9.5" fontWeight="800">HAS (1:M)</text>

          <line x1="115" y1="150" x2="192" y2="220" stroke="#4F46E5" strokeWidth="1.8" />
          <line x1="292" y1="217" x2="346" y2="217" stroke="#059669" strokeWidth="1.8" />
          <line x1="292" y1="223" x2="346" y2="223" stroke="#059669" strokeWidth="1.8" />

          {/* Weak Entity Double Rectangle */}
          <rect x="346" y="192" width="132" height="54" rx="5" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.2" />
          <rect x="351" y="197" width="122" height="44" rx="3" fill="none" stroke="#E11D48" strokeWidth="1.4" />
          <text x="412" y="216" textAnchor="middle" fill="#9F1239" fontSize="11.5" fontWeight="800">GUARDIAN</text>
          <text x="412" y="232" textAnchor="middle" fill="#BE123C" fontSize="9" textDecoration="underline">Weak (g_name)</text>

          {/* Legend Badge */}
          <rect x="466" y="24" width="118" height="145" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="525" y="42" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="800">ER SYMBOLS</text>
          <text x="475" y="62" fill="#4338CA" fontSize="8.8" fontWeight="700">▢ Strong Entity</text>
          <text x="475" y="80" fill="#BE123C" fontSize="8.8" fontWeight="700">▣ Weak Entity</text>
          <text x="475" y="98" fill="#B45309" fontSize="8.8" fontWeight="700">◯̲ Key Attribute</text>
          <text x="475" y="116" fill="#9D174D" fontSize="8.8" fontWeight="700">◎ Multi-Valued</text>
          <text x="475" y="134" fill="#0369A1" fontSize="8.8" fontWeight="700">◌ Derived Attr</text>
          <text x="475" y="152" fill="#047857" fontSize="8.8" fontWeight="700">══ Total (Min=1)</text>
        </>
      );

    case 'relational-keys':
      return (
        <>
          <ellipse cx="185" cy="140" rx="155" ry="110" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.5" />
          <text x="185" y="55" textAnchor="middle" fill="#3730A3" fontSize="12" fontWeight="800">SUPER KEYS</text>
          <text x="185" y="72" textAnchor="middle" fill="#4F46E5" fontSize="10">{'{id}, {id,name}, {email,name}'}</text>

          <ellipse cx="185" cy="158" rx="115" ry="74" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
          <text x="185" y="106" textAnchor="middle" fill="#1E3A8A" fontSize="11.5" fontWeight="800">CANDIDATE KEYS (Minimal)</text>

          <rect x="88" y="132" width="90" height="58" rx="10" fill="#10B981" stroke="#047857" strokeWidth="2" />
          <text x="133" y="156" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">PRIMARY KEY</text>
          <text x="133" y="174" textAnchor="middle" fill="#ECFDF5" fontSize="10">{'{id} NOT NULL'}</text>

          <rect x="192" y="132" width="90" height="58" rx="10" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <text x="237" y="156" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">ALTERNATE</text>
          <text x="237" y="174" textAnchor="middle" fill="#FEF3C7" fontSize="10">{'{email}'}</text>

          <rect x="380" y="65" width="190" height="150" rx="12" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
          <text x="475" y="92" textAnchor="middle" fill="#9F1239" fontSize="12.5" fontWeight="800">ORDERS (Child Table)</text>
          <rect x="400" y="112" width="150" height="34" rx="6" fill="#FFFFFF" stroke="#FDA4AF" />
          <text x="475" y="133" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">order_id (PK)</text>
          <rect x="400" y="156" width="150" height="36" rx="6" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.5" />
          <text x="475" y="178" textAnchor="middle" fill="#9F1239" fontSize="11" fontWeight="800">user_id (FOREIGN KEY)</text>

          <path d="M 400 174 C 330 174, 240 220, 133 190" fill="none" stroke="#E11D48" strokeWidth="2.5" markerEnd="url(#arrowRose)" />
        </>
      );

    case 'normalization':
      return (
        <>
          {[
            { x: 25, title: '1NF', sub: 'Atomic Cells', desc: 'No multi-values', grad: 'url(#gradSky)', stroke: '#0284C7' },
            { x: 165, title: '2NF', sub: 'No Partial FD', desc: 'Full key depend', grad: 'url(#gradIndigo)', stroke: '#4F46E5' },
            { x: 305, title: '3NF', sub: 'No Transitive FD', desc: 'A→B→C removed', grad: 'url(#gradAmber)', stroke: '#D97706' },
            { x: 445, title: 'BCNF', sub: 'Strict SuperKey', desc: 'X→Y ⇒ X is SK', grad: 'url(#gradEmerald)', stroke: '#059669' },
          ].map((b, i) => (
            <g key={b.title}>
              <rect x={b.x} y="65" width="120" height="125" rx="14" fill={b.grad} stroke={b.stroke} strokeWidth="2" />
              <text x={b.x + 60} y="102" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800">{b.title}</text>
              <text x={b.x + 60} y="128" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700">{b.sub}</text>
              <text x={b.x + 60} y="152" textAnchor="middle" fill="#E2E8F0" fontSize="10">{b.desc}</text>
              {i < 3 && (
                <line x1={b.x + 120} y1="127" x2={b.x + 145} y2="127" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrowDark)" />
              )}
            </g>
          ))}
          <rect x="60" y="218" width="480" height="42" rx="10" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="300" y="244" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="700">
            Goal: Eliminate Insertion, Update &amp; Deletion Anomalies with Lossless Joins
          </text>
        </>
      );

    case 'acid-tx':
      return (
        <>
          <rect x="35" y="105" width="105" height="48" rx="10" fill="url(#gradSky)" />
          <text x="87" y="134" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">ACTIVE</text>

          <line x1="140" y1="129" x2="188" y2="129" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />

          <rect x="190" y="105" width="135" height="48" rx="10" fill="url(#gradAmber)" />
          <text x="257" y="134" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">PARTIAL COMMIT</text>

          <line x1="325" y1="120" x2="395" y2="68" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <rect x="398" y="38" width="160" height="50" rx="10" fill="url(#gradEmerald)" />
          <text x="478" y="67" textAnchor="middle" fill="#FFF" fontSize="12.5" fontWeight="800">COMMITTED (WAL)</text>

          <line x1="257" y1="153" x2="257" y2="205" stroke="#E11D48" strokeWidth="2.5" markerEnd="url(#arrowRose)" />
          <rect x="190" y="207" width="135" height="46" rx="10" fill="#E11D48" />
          <text x="257" y="234" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">FAILED</text>

          <line x1="325" y1="230" x2="395" y2="230" stroke="#E11D48" strokeWidth="2.5" markerEnd="url(#arrowRose)" />
          <rect x="398" y="207" width="160" height="46" rx="10" fill="#881337" />
          <text x="478" y="234" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">ABORTED (Rollback)</text>

          <rect x="398" y="114" width="160" height="72" rx="10" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.5" />
          <text x="478" y="136" textAnchor="middle" fill="#312E81" fontSize="11" fontWeight="800">ACID Pillars</text>
          <text x="478" y="154" textAnchor="middle" fill="#4338CA" fontSize="10">Atomicity • Consistency</text>
          <text x="478" y="170" textAnchor="middle" fill="#4338CA" fontSize="10">Isolation • Durability</text>
        </>
      );

    case 'bplus-index':
      return (
        <>
          <rect x="220" y="28" width="160" height="44" rx="10" fill="url(#gradIndigo)" />
          <text x="300" y="54" textAnchor="middle" fill="#FFF" fontSize="12.5" fontWeight="800">Root: [ 30 | 60 ]</text>

          <line x1="255" y1="72" x2="125" y2="118" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrowBlue)" />
          <line x1="300" y1="72" x2="300" y2="118" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrowBlue)" />
          <line x1="345" y1="72" x2="475" y2="118" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrowBlue)" />

          {[
            { x: 40, label: 'Leaf: 10, 20, 25' },
            { x: 215, label: 'Leaf: 30, 42, 55' },
            { x: 390, label: 'Leaf: 60, 75, 90' },
          ].map((lf, i) => (
            <g key={lf.label}>
              <rect x={lf.x} y="122" width="165" height="52" rx="10" fill="url(#gradEmerald)" stroke="#047857" strokeWidth="2" />
              <text x={lf.x + 82} y="152" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">{lf.label}</text>
              {i < 2 && (
                <line x1={lf.x + 165} y1="148" x2={lf.x + 175} y2="148" stroke="#D97706" strokeWidth="3" markerEnd="url(#arrowAmber)" />
              )}
            </g>
          ))}
          <rect x="70" y="205" width="460" height="50" rx="10" fill="#FEF3C7" stroke="#F59E0B" />
          <text x="300" y="226" textAnchor="middle" fill="#78350F" fontSize="11.5" fontWeight="700">Linked Leaf Pages = Fast O(log N + K) Range Scans</text>
          <text x="300" y="244" textAnchor="middle" fill="#92400E" fontSize="10.5">Internal nodes store routing keys only; all row pointers live at leaves</text>
        </>
      );

    case 'process-states':
      return (
        <>
          <rect x="24" y="112" width="84" height="44" rx="10" fill="#64748B" />
          <text x="66" y="139" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">NEW</text>
          <line x1="108" y1="134" x2="142" y2="134" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />

          <rect x="145" y="112" width="102" height="44" rx="10" fill="url(#gradSky)" />
          <text x="196" y="139" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">READY</text>
          <line x1="247" y1="126" x2="298" y2="126" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="272" y="116" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700">Dispatch</text>

          <rect x="300" y="112" width="110" height="44" rx="10" fill="url(#gradEmerald)" />
          <text x="355" y="139" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">RUNNING</text>

          <path d="M 325 112 C 300 62, 230 62, 200 112" fill="none" stroke="#D97706" strokeWidth="2" markerEnd="url(#arrowAmber)" />
          <text x="262" y="65" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="700">Time Quantum / Preempt</text>

          <line x1="410" y1="134" x2="462" y2="134" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />
          <rect x="465" y="112" width="112" height="44" rx="10" fill="#1E293B" />
          <text x="521" y="139" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">TERMINATED</text>

          <line x1="355" y1="156" x2="310" y2="206" stroke="#E11D48" strokeWidth="2" markerEnd="url(#arrowRose)" />
          <text x="372" y="186" textAnchor="middle" fill="#BE123C" fontSize="9.5" fontWeight="700">I/O Wait</text>

          <rect x="210" y="208" width="150" height="46" rx="10" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2" />
          <text x="285" y="235" textAnchor="middle" fill="#9F1239" fontSize="11.5" fontWeight="800">WAITING / BLOCKED</text>

          <line x1="210" y1="226" x2="185" y2="158" stroke="#0284C7" strokeWidth="2" markerEnd="url(#arrowBlue)" />
          <text x="155" y="198" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontWeight="700">I/O Done</text>
        </>
      );

    case 'cpu-scheduling':
      return (
        <>
          <rect x="35" y="45" width="175" height="65" rx="12" fill="url(#gradSky)" />
          <text x="122" y="72" textAnchor="middle" fill="#FFF" fontSize="12.5" fontWeight="800">READY QUEUE</text>
          <text x="122" y="92" textAnchor="middle" fill="#E0F2FE" fontSize="10.5">[ P1 ] [ P2 ] [ P3 ]</text>

          <line x1="210" y1="78" x2="265" y2="78" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <rect x="268" y="45" width="130" height="65" rx="12" fill="url(#gradEmerald)" />
          <text x="333" y="72" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="800">CPU CORE</text>
          <text x="333" y="92" textAnchor="middle" fill="#D1FAE5" fontSize="10.5">Time Slice = q</text>

          <line x1="398" y1="78" x2="455" y2="78" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrowDark)" />
          <rect x="458" y="45" width="110" height="65" rx="12" fill="#1E293B" />
          <text x="513" y="82" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">EXIT</text>

          <path d="M 333 110 L 333 142 L 122 142 L 122 112" fill="none" stroke="#D97706" strokeWidth="2.2" markerEnd="url(#arrowAmber)" />
          <text x="228" y="158" textAnchor="middle" fill="#B45309" fontSize="10.5" fontWeight="700">Preempted (Quantum Expired) → Back of Queue</text>

          <text x="300" y="195" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Gantt Chart Timeline (Round Robin q=2)</text>
          {[
            { x: 70, w: 90, t: 'P1 (0-2)', c: '#6366F1' },
            { x: 160, w: 90, t: 'P2 (2-4)', c: '#0EA5E9' },
            { x: 250, w: 90, t: 'P3 (4-6)', c: '#10B981' },
            { x: 340, w: 90, t: 'P1 (6-8)', c: '#6366F1' },
            { x: 430, w: 90, t: 'P2 (8-10)', c: '#0EA5E9' },
          ].map((g) => (
            <g key={g.x}>
              <rect x={g.x} y="208" width={g.w} height="36" fill={g.c} stroke="#FFFFFF" strokeWidth="1.5" />
              <text x={g.x + g.w / 2} y="230" textAnchor="middle" fill="#FFF" fontSize="10.5" fontWeight="700">{g.t}</text>
            </g>
          ))}
        </>
      );

    case 'deadlock':
      return (
        <>
          <circle cx="155" cy="70" r="32" fill="url(#gradIndigo)" />
          <text x="155" y="75" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="800">P1</text>

          <circle cx="445" cy="195" r="32" fill="url(#gradIndigo)" />
          <text x="445" y="200" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="800">P2</text>

          <rect x="405" y="42" width="80" height="56" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="445" y="75" textAnchor="middle" fill="#78350F" fontSize="13" fontWeight="800">R1 (Lock)</text>

          <rect x="115" y="167" width="80" height="56" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="155" y="200" textAnchor="middle" fill="#78350F" fontSize="13" fontWeight="800">R2 (Lock)</text>

          <line x1="187" y1="70" x2="402" y2="70" stroke="#E11D48" strokeWidth="2.5" markerEnd="url(#arrowRose)" />
          <text x="295" y="60" textAnchor="middle" fill="#BE123C" fontSize="10.5" fontWeight="700">Requests R1</text>

          <line x1="445" y1="98" x2="445" y2="160" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="495" y="132" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700">Assigned</text>

          <line x1="413" y1="195" x2="198" y2="195" stroke="#E11D48" strokeWidth="2.5" markerEnd="url(#arrowRose)" />
          <text x="305" y="185" textAnchor="middle" fill="#BE123C" fontSize="10.5" fontWeight="700">Requests R2</text>

          <line x1="155" y1="167" x2="155" y2="105" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="105" y="138" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700">Assigned</text>

          <text x="300" y="262" textAnchor="middle" fill="#9F1239" fontSize="11.5" fontWeight="800">
            DEADLOCK CYCLE: Mutual Exclusion + Hold&amp;Wait + No Preemption + Circular Wait
          </text>
        </>
      );

    case 'virtual-memory':
      return (
        <>
          <rect x="28" y="34" width="190" height="48" rx="10" fill="url(#gradIndigo)" />
          <text x="123" y="54" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">CPU Virtual Address</text>
          <text x="123" y="72" textAnchor="middle" fill="#E0E7FF" fontSize="10.5">[ Page # (p) | Offset (d) ]</text>

          <line x1="123" y1="82" x2="123" y2="125" stroke="#0284C7" strokeWidth="2" markerEnd="url(#arrowBlue)" />
          <rect x="28" y="128" width="190" height="58" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="123" y="152" textAnchor="middle" fill="#78350F" fontSize="12" fontWeight="800">TLB Hardware Cache</text>
          <text x="123" y="171" textAnchor="middle" fill="#92400E" fontSize="10">Fast p → Frame f lookup</text>

          <line x1="218" y1="157" x2="295" y2="157" stroke="#E11D48" strokeWidth="2" markerEnd="url(#arrowRose)" />
          <text x="256" y="148" textAnchor="middle" fill="#BE123C" fontSize="9.5" fontWeight="700">TLB Miss</text>

          <rect x="298" y="115" width="125" height="84" rx="10" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
          <text x="360" y="142" textAnchor="middle" fill="#312E81" fontSize="11.5" fontWeight="800">Page Table</text>
          <text x="360" y="162" textAnchor="middle" fill="#4338CA" fontSize="10">Valid / Dirty Bits</text>
          <text x="360" y="180" textAnchor="middle" fill="#4338CA" fontSize="10">p → Frame f</text>

          <line x1="423" y1="157" x2="462" y2="157" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <rect x="465" y="75" width="110" height="160" rx="10" fill="url(#gradEmerald)" />
          <text x="520" y="108" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Physical RAM</text>
          <rect x="480" y="125" width="80" height="28" rx="4" fill="#ECFDF5" />
          <text x="520" y="143" textAnchor="middle" fill="#065F46" fontSize="10.5" fontWeight="700">Frame f + d</text>
          <rect x="480" y="162" width="80" height="28" rx="4" fill="#D1FAE5" />
          <text x="520" y="180" textAnchor="middle" fill="#065F46" fontSize="10">Frame f+1</text>

          <rect x="28" y="218" width="290" height="40" rx="8" fill="#ECFDF5" stroke="#10B981" />
          <text x="173" y="242" textAnchor="middle" fill="#065F46" fontSize="10.5" fontWeight="700">TLB Hit skips Page Table → 1 RAM Access!</text>
        </>
      );

    case 'concurrency':
      return (
        <>
          <rect x="35" y="42" width="150" height="52" rx="10" fill="url(#gradSky)" />
          <text x="110" y="72" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Producer Thread(s)</text>

          <line x1="185" y1="68" x2="235" y2="68" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />

          <rect x="238" y="34" width="130" height="104" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="303" y="58" textAnchor="middle" fill="#78350F" fontSize="11.5" fontWeight="800">Mutex / Monitor</text>
          <rect x="255" y="72" width="96" height="48" rx="6" fill="#FFFFFF" stroke="#F59E0B" />
          <text x="303" y="94" textAnchor="middle" fill="#0F172A" fontSize="10.5" fontWeight="700">Bounded Queue</text>
          <text x="303" y="110" textAnchor="middle" fill="#64748B" fontSize="9.5">[item1, item2]</text>

          <line x1="368" y1="68" x2="418" y2="68" stroke="#4F46E5" strokeWidth="2.5" markerEnd="url(#arrowBlue)" />

          <rect x="420" y="42" width="150" height="52" rx="10" fill="url(#gradIndigo)" />
          <text x="495" y="72" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Consumer Thread(s)</text>

          <rect x="65" y="175" width="470" height="72" rx="12" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="300" y="198" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="800">
            synchronized(lock): while(full) lock.wait(); → produce → lock.notifyAll();
          </text>
          <text x="300" y="220" textAnchor="middle" fill="#475569" fontSize="10.5">
            Mutex = Ownership Lock • Counting Semaphore = Resource Permits • volatile = Cache Visibility
          </text>
        </>
      );

    case 'osi-tcp':
      return (
        <>
          {[
            { y: 20, l: '7-5. Application / Pres / Sess', pdu: 'DATA', c: '#6366F1' },
            { y: 62, l: '4. Transport (TCP / UDP)', pdu: 'SEGMENT', c: '#0284C7' },
            { y: 104, l: '3. Network (IP / ICMP / Router)', pdu: 'PACKET', c: '#059669' },
            { y: 146, l: '2. Data Link (MAC / Switch / ARP)', pdu: 'FRAME', c: '#D97706' },
            { y: 188, l: '1. Physical (Cables / Fiber / Wi-Fi)', pdu: 'BITS', c: '#E11D48' },
          ].map((row) => (
            <g key={row.l}>
              <rect x="45" y={row.y} width="320" height="34" rx="8" fill={row.c} />
              <text x="205" y={row.y + 21} textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">{row.l}</text>
              <line x1="365" y1={row.y + 17} x2="415" y2={row.y + 17} stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />
              <rect x="418" y={row.y} width="135" height="34" rx="8" fill="#F1F5F9" stroke={row.c} strokeWidth="2" />
              <text x="485" y={row.y + 21} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">{row.pdu}</text>
            </g>
          ))}
          <text x="300" y="252" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
            Sender Encapsulates Down (L7→L1) • Receiver Decapsulates Up (L1→L7)
          </text>
        </>
      );

    case 'tcp-handshake':
      return (
        <>
          <rect x="65" y="24" width="110" height="34" rx="8" fill="url(#gradIndigo)" />
          <text x="120" y="45" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">CLIENT</text>
          <rect x="425" y="24" width="110" height="34" rx="8" fill="url(#gradEmerald)" />
          <text x="480" y="45" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">SERVER</text>

          <line x1="120" y1="58" x2="120" y2="248" stroke="#64748B" strokeWidth="2.5" strokeDasharray="5 4" />
          <line x1="480" y1="58" x2="480" y2="248" stroke="#64748B" strokeWidth="2.5" strokeDasharray="5 4" />

          <line x1="120" y1="84" x2="475" y2="118" stroke="#2563EB" strokeWidth="2.5" markerEnd="url(#arrowBlue)" />
          <text x="300" y="92" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="800">1. SYN (seq = x)</text>

          <line x1="480" y1="138" x2="125" y2="174" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="300" y="148" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800">2. SYN-ACK (seq = y, ack = x + 1)</text>

          <line x1="120" y1="194" x2="475" y2="226" stroke="#D97706" strokeWidth="2.5" markerEnd="url(#arrowAmber)" />
          <text x="300" y="203" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="800">3. ACK (ack = y + 1) → ESTABLISHED</text>

          <text x="300" y="264" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700">
            Flow Window (rwnd) + Congestion Window (cwnd: Slow Start / AIMD)
          </text>
        </>
      );

    case 'http-dns':
      return (
        <>
          {[
            { x: 25, t: '1. Browser', s: 'Cache Check', c: 'url(#gradSky)' },
            { x: 165, t: '2. DNS Lookup', s: 'Root→TLD→Auth', c: 'url(#gradIndigo)' },
            { x: 305, t: '3. TCP + TLS', s: '3-Way + AES Key', c: 'url(#gradAmber)' },
            { x: 445, t: '4. HTTPS 200', s: 'GET / → JSON/HTML', c: 'url(#gradEmerald)' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="64" width="122" height="84" rx="12" fill={b.c} />
              <text x={b.x + 61} y="98" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">{b.t}</text>
              <text x={b.x + 61} y="120" textAnchor="middle" fill="#F8FAFC" fontSize="10">{b.s}</text>
              {i < 3 && <line x1={b.x + 122} y1="106" x2={b.x + 140} y2="106" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrowDark)" />}
            </g>
          ))}
          <rect x="65" y="185" width="470" height="58" rx="12" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="300" y="209" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="800">
            Idempotent: GET, PUT, DELETE • Non-Idempotent: POST
          </text>
          <text x="300" y="229" textAnchor="middle" fill="#475569" fontSize="10.5">
            401 Unauthorized (No Login) vs 403 Forbidden (No Permission)
          </text>
        </>
      );

    case 'routing':
      return (
        <>
          <rect x="35" y="75" width="145" height="90" rx="12" fill="url(#gradSky)" />
          <text x="107" y="106" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Private LAN</text>
          <text x="107" y="126" textAnchor="middle" fill="#E0F2FE" fontSize="10.5">192.168.1.0/24</text>
          <text x="107" y="145" textAnchor="middle" fill="#E0F2FE" fontSize="10">254 Usable Hosts</text>

          <line x1="180" y1="120" x2="230" y2="120" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrowDark)" />

          <rect x="232" y="75" width="135" height="90" rx="12" fill="url(#gradAmber)" />
          <text x="299" y="108" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">NAT Router</text>
          <text x="299" y="128" textAnchor="middle" fill="#FEF3C7" fontSize="10">Private IP:Port</text>
          <text x="299" y="146" textAnchor="middle" fill="#FEF3C7" fontSize="10">↔ Public IP:Port</text>

          <line x1="367" y1="120" x2="417" y2="120" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />

          <rect x="420" y="75" width="145" height="90" rx="12" fill="url(#gradEmerald)" />
          <text x="492" y="106" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Internet / BGP</text>
          <text x="492" y="126" textAnchor="middle" fill="#D1FAE5" fontSize="10.5">OSPF (Dijkstra)</text>
          <text x="492" y="145" textAnchor="middle" fill="#D1FAE5" fontSize="10">RIP (Bellman-Ford)</text>

          <rect x="75" y="198" width="450" height="46" rx="10" fill="#EEF2FF" stroke="#6366F1" />
          <text x="300" y="226" textAnchor="middle" fill="#312E81" fontSize="11" fontWeight="700">
            CIDR /k Host Count = 2^(32 - k) - 2 • DHCP DORA • TTL Decrement
          </text>
        </>
      );

    // ======================== JAVA / DSA DIAGRAMS ========================
    case 'big-o':
      return (
        <>
          <line x1="65" y1="225" x2="545" y2="225" stroke="#334155" strokeWidth="2.5" />
          <line x1="65" y1="225" x2="65" y2="28" stroke="#334155" strokeWidth="2.5" />
          <text x="305" y="254" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700">Input Size (N)</text>
          <text x="34" y="130" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" transform="rotate(-90 34 130)">Operations</text>

          <line x1="65" y1="210" x2="535" y2="210" stroke="#10B981" strokeWidth="2.5" />
          <text x="495" y="203" fill="#047857" fontSize="10.5" fontWeight="800">O(1)</text>

          <path d="M 65 210 Q 180 175, 535 162" fill="none" stroke="#0284C7" strokeWidth="2.5" />
          <text x="485" y="154" fill="#0369A1" fontSize="10.5" fontWeight="800">O(log N)</text>

          <line x1="65" y1="215" x2="535" y2="110" stroke="#6366F1" strokeWidth="2.5" />
          <text x="490" y="102" fill="#4338CA" fontSize="10.5" fontWeight="800">O(N)</text>

          <path d="M 65 220 Q 320 145, 515 45" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <text x="455" y="42" fill="#B45309" fontSize="10.5" fontWeight="800">O(N log N)</text>

          <path d="M 65 224 Q 180 205, 290 32" fill="none" stroke="#E11D48" strokeWidth="2.8" />
          <text x="278" y="26" fill="#BE123C" fontSize="10.5" fontWeight="800">O(N²) / O(2^N)</text>
        </>
      );

    case 'arraylist-resize':
      return (
        <>
          <text x="190" y="28" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="800">ArrayList Growth (1.5x Copy)</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={35 + i * 44} y="42" width="40" height="36" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
              <text x={55 + i * 44} y="65" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontWeight="700">{(i + 1) * 10}</text>
            </g>
          ))}
          <text x="245" y="65" fill="#DC2626" fontSize="10" fontWeight="800">FULL (cap=4)</text>
          <line x1="145" y1="82" x2="145" y2="112" stroke="#D97706" strokeWidth="2" markerEnd="url(#arrowAmber)" />
          <text x="235" y="102" fill="#B45309" fontSize="9.5" fontWeight="700">Arrays.copyOf(..., cap * 1.5)</text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={28 + i * 44} y="116" width="40" height="36" rx="6" fill={i < 4 ? '#D1FAE5' : '#F1F5F9'} stroke={i < 4 ? '#059669' : '#94A3B8'} strokeWidth="2" />
              <text x={48 + i * 44} y="139" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="700">{i < 4 ? (i + 1) * 10 : 'null'}</text>
            </g>
          ))}

          {/* Right Panel: String Pool vs StringBuilder */}
          <rect x="328" y="24" width="248" height="132" rx="10" fill="#FFF7ED" stroke="#F59E0B" strokeWidth="1.8" />
          <text x="452" y="45" textAnchor="middle" fill="#9A3412" fontSize="11" fontWeight="800">String (Immutable) vs StringBuilder</text>
          <rect x="345" y="56" width="214" height="34" rx="6" fill="#FFFFFF" stroke="#FDA4AF" />
          <text x="452" y="77" textAnchor="middle" fill="#BE123C" fontSize="10" fontWeight="700">s += "x" → Allocates NEW String O(N²)</text>
          <rect x="345" y="102" width="214" height="38" rx="6" fill="#ECFDF5" stroke="#10B981" />
          <text x="452" y="125" textAnchor="middle" fill="#065F46" fontSize="10" fontWeight="700">sb.append("x") → Mutates in-place O(1)</text>

          {/* Bottom LinkedList Strip */}
          <rect x="35" y="182" width="540" height="58" rx="10" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.5" />
          <text x="305" y="204" textAnchor="middle" fill="#312E81" fontSize="11" fontWeight="800">LinkedList&lt;T&gt; Doubly-Linked Deque: head ⇄ [Node 10] ⇄ [Node 20] ⇄ tail</text>
          <text x="305" y="224" textAnchor="middle" fill="#4338CA" fontSize="10">addFirst / addLast / pollFirst = O(1) • Random get(i) = O(N) traversal</text>
        </>
      );

    case 'hashmap-buckets':
      return (
        <>
          <text x="300" y="32" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">HashMap&lt;K,V&gt; Bucket Table + Chaining / Tree</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="65" y={54 + i * 48} width="76" height="36" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
              <text x="103" y={77 + i * 48} textAnchor="middle" fill="#312E81" fontSize="11.5" fontWeight="800">Bucket {i}</text>
            </g>
          ))}
          <line x1="141" y1="72" x2="195" y2="72" stroke="#059669" strokeWidth="2" markerEnd="url(#arrowEmerald)" />
          <rect x="198" y="54" width="120" height="36" rx="8" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <text x="258" y="76" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="700">"abc" → 42</text>

          <line x1="141" y1="168" x2="195" y2="168" stroke="#D97706" strokeWidth="2" markerEnd="url(#arrowAmber)" />
          <rect x="198" y="150" width="120" height="36" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="258" y="172" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="700">K1 → v1</text>
          <line x1="318" y1="168" x2="365" y2="168" stroke="#D97706" strokeWidth="2" markerEnd="url(#arrowAmber)" />
          <rect x="368" y="150" width="150" height="36" rx="8" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2" />
          <text x="443" y="172" textAnchor="middle" fill="#9F1239" fontSize="10.5" fontWeight="700">K2 (Collision) → RB Tree@8</text>
        </>
      );

    case 'recursion-stack':
      return (
        <>
          <text x="165" y="34" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Call Stack Frames (LIFO)</text>
          <rect x="65" y="190" width="200" height="44" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="165" y="216" textAnchor="middle" fill="#1E3A8A" fontSize="11.5" fontWeight="700">fact(3) — PAUSED</text>

          <rect x="65" y="132" width="200" height="44" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="165" y="158" textAnchor="middle" fill="#1E3A8A" fontSize="11.5" fontWeight="700">fact(2) — PAUSED</text>

          <rect x="65" y="74" width="200" height="44" rx="8" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
          <text x="165" y="100" textAnchor="middle" fill="#065F46" fontSize="11.5" fontWeight="800">fact(1) → returns 1!</text>

          <text x="440" y="34" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Backtracking Pattern</text>
          <rect x="345" y="62" width="190" height="44" rx="10" fill="url(#gradIndigo)" />
          <text x="440" y="88" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">1. CHOOSE (add / mark)</text>

          <line x1="440" y1="106" x2="440" y2="132" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />
          <rect x="345" y="135" width="190" height="44" rx="10" fill="url(#gradAmber)" />
          <text x="440" y="161" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">2. EXPLORE (recurse)</text>

          <line x1="440" y1="179" x2="440" y2="205" stroke="#E11D48" strokeWidth="2" markerEnd="url(#arrowRose)" />
          <rect x="345" y="208" width="190" height="44" rx="10" fill="#E11D48" />
          <text x="440" y="234" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="700">3. UNCHOOSE (undo)</text>
        </>
      );

    case 'sliding-window':
      return (
        <>
          <text x="300" y="38" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">Sliding Window / Two Pointers [L .. R]</text>
          {[2, 1, 5, 1, 3, 2].map((v, i) => {
            const inWin = i >= 1 && i <= 3;
            return (
              <g key={i}>
                <rect x={85 + i * 72} y="92" width="64" height="52" rx="8" fill={inWin ? '#FEF3C7' : '#F1F5F9'} stroke={inWin ? '#D97706' : '#94A3B8'} strokeWidth={inWin ? 2.5 : 1.5} />
                <text x={117 + i * 72} y="123" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="800">{v}</text>
              </g>
            );
          })}
          <text x="189" y="75" textAnchor="middle" fill="#0284C7" fontSize="12" fontWeight="800">L ↓</text>
          <text x="333" y="75" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="800">R ↓</text>
          <rect x="150" y="175" width="225" height="56" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <text x="262" y="200" textAnchor="middle" fill="#065F46" fontSize="11.5" fontWeight="800">Active Window Sum = 7</text>
          <text x="262" y="218" textAnchor="middle" fill="#047857" fontSize="10">Expand R++ • Shrink L++ when invalid</text>
        </>
      );

    case 'binary-search':
      return (
        <>
          <text x="300" y="38" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">Binary Search Space Halving: O(log N)</text>
          {[2, 5, 8, 12, 16, 23, 38].map((v, i) => (
            <g key={v}>
              <rect x={55 + i * 70} y="92" width="60" height="48" rx="8" fill={i === 3 ? '#D1FAE5' : '#EEF2FF'} stroke={i === 3 ? '#059669' : '#6366F1'} strokeWidth={i === 3 ? 2.8 : 1.5} />
              <text x={85 + i * 70} y="121" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="800">{v}</text>
            </g>
          ))}
          <text x="85" y="75" textAnchor="middle" fill="#2563EB" fontSize="11.5" fontWeight="800">low</text>
          <text x="295" y="75" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="800">mid</text>
          <text x="505" y="75" textAnchor="middle" fill="#DC2626" fontSize="11.5" fontWeight="800">high</text>
          <rect x="85" y="175" width="430" height="54" rx="10" fill="#F8FAFC" stroke="#94A3B8" />
          <text x="300" y="198" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="700">mid = low + (high - low) / 2</text>
          <text x="300" y="216" textAnchor="middle" fill="#475569" fontSize="10.5">Eliminates half the array on every comparison</text>
        </>
      );

    case 'linked-list':
      return (
        <>
          <text x="300" y="42" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">In-Place Pointer Reversal &amp; Slow/Fast Pointers</text>
          {[10, 20, 30, 40].map((v, i) => (
            <g key={v}>
              <rect x={60 + i * 125} y="95" width="84" height="46" rx="10" fill={i === 1 ? '#FEF3C7' : '#DBEAFE'} stroke={i === 1 ? '#D97706' : '#2563EB'} strokeWidth="2" />
              <text x={102 + i * 125} y="123" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="800">{v}</text>
              {i < 3 && <line x1={144 + i * 125} y1="118" x2={182 + i * 125} y2="118" stroke="#334155" strokeWidth="2.5" markerEnd="url(#arrowDark)" />}
            </g>
          ))}
          <text x="102" y="80" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="800">prev</text>
          <text x="227" y="80" textAnchor="middle" fill="#D97706" fontSize="11" fontWeight="800">curr (slow)</text>
          <text x="352" y="80" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="800">next</text>
          <text x="477" y="80" textAnchor="middle" fill="#E11D48" fontSize="11" fontWeight="800">fast</text>
          <rect x="85" y="180" width="430" height="46" rx="10" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="300" y="208" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="700">Save nxt = curr.next → Rewire curr.next = prev → Advance!</text>
        </>
      );

    case 'monotonic-stack':
      return (
        <>
          <text x="300" y="34" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">Monotonic Stack (Next Greater Element)</text>
          <rect x="85" y="65" width="165" height="165" rx="10" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
          <rect x="100" y="182" width="135" height="36" rx="6" fill="#DBEAFE" stroke="#2563EB" />
          <text x="167" y="204" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="800">10 (Bottom)</text>
          <rect x="100" y="138" width="135" height="36" rx="6" fill="#DBEAFE" stroke="#2563EB" />
          <text x="167" y="160" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="800">5</text>
          <rect x="100" y="94" width="135" height="36" rx="6" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2" />
          <text x="167" y="116" textAnchor="middle" fill="#9F1239" fontSize="12" fontWeight="800">2 (Pop when 8 arrives!)</text>

          <rect x="305" y="85" width="240" height="115" rx="12" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
          <text x="425" y="115" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="800">Each element pushed &amp; popped ≤ 1x</text>
          <text x="425" y="142" textAnchor="middle" fill="#047857" fontSize="11">Total Time Complexity: O(N)</text>
          <text x="425" y="166" textAnchor="middle" fill="#047857" fontSize="10.5">Use ArrayDeque&lt;Integer&gt; for speed</text>
        </>
      );

    case 'heap-tree':
      return (
        <>
          <text x="300" y="30" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800">Binary Min-Heap (PriorityQueue&lt;Integer&gt;)</text>
          <line x1="300" y1="68" x2="195" y2="128" stroke="#475569" strokeWidth="2" />
          <line x1="300" y1="68" x2="405" y2="128" stroke="#475569" strokeWidth="2" />
          <line x1="195" y1="128" x2="135" y2="188" stroke="#475569" strokeWidth="2" />
          <line x1="195" y1="128" x2="255" y2="188" stroke="#475569" strokeWidth="2" />

          {[
            { x: 300, y: 68, v: '1', top: true },
            { x: 195, y: 128, v: '3' },
            { x: 405, y: 128, v: '5' },
            { x: 135, y: 188, v: '8' },
            { x: 255, y: 188, v: '9' },
          ].map((n) => (
            <g key={n.v}>
              <circle cx={n.x} cy={n.y} r="22" fill={n.top ? '#FEF3C7' : '#EEF2FF'} stroke={n.top ? '#D97706' : '#4F46E5'} strokeWidth="2.5" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="800">{n.v}</text>
            </g>
          ))}
          <text x="300" y="248" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700">
            peek() = O(1) • offer() / poll() = O(log N)
          </text>
        </>
      );

    case 'binary-tree':
      return (
        <>
          <line x1="300" y1="58" x2="185" y2="128" stroke="#4F46E5" strokeWidth="2.5" />
          <line x1="300" y1="58" x2="415" y2="128" stroke="#4F46E5" strokeWidth="2.5" />
          <line x1="185" y1="128" x2="120" y2="198" stroke="#059669" strokeWidth="2" />
          <line x1="185" y1="128" x2="250" y2="198" stroke="#059669" strokeWidth="2" />

          {[
            { x: 300, y: 58, v: '10', c: '#EEF2FF', s: '#4F46E5' },
            { x: 185, y: 128, v: '5', c: '#DBEAFE', s: '#2563EB' },
            { x: 415, y: 128, v: '15', c: '#DBEAFE', s: '#2563EB' },
            { x: 120, y: 198, v: '2', c: '#D1FAE5', s: '#059669' },
            { x: 250, y: 198, v: '7', c: '#D1FAE5', s: '#059669' },
          ].map((n) => (
            <g key={n.v}>
              <circle cx={n.x} cy={n.y} r="22" fill={n.c} stroke={n.s} strokeWidth="2.5" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="800">{n.v}</text>
            </g>
          ))}
          <text x="300" y="252" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
            Postorder: combine(left, right) • BST Inorder = Sorted Sequence
          </text>
        </>
      );

    case 'trie':
      return (
        <>
          <circle cx="300" cy="44" r="20" fill="#1E293B" />
          <text x="300" y="48" textAnchor="middle" fill="#FFF" fontSize="10.5" fontWeight="700">root</text>

          <line x1="286" y1="60" x2="205" y2="105" stroke="#4F46E5" strokeWidth="2.2" />
          <line x1="314" y1="60" x2="395" y2="105" stroke="#059669" strokeWidth="2.2" />

          <circle cx="205" cy="115" r="20" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
          <text x="205" y="120" textAnchor="middle" fill="#312E81" fontSize="13" fontWeight="800">a</text>

          <line x1="205" y1="135" x2="205" y2="175" stroke="#4F46E5" strokeWidth="2.2" />
          <circle cx="205" cy="190" r="20" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
          <text x="205" y="195" textAnchor="middle" fill="#065F46" fontSize="13" fontWeight="800">p*</text>

          <circle cx="395" cy="115" r="20" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
          <text x="395" y="120" textAnchor="middle" fill="#065F46" fontSize="13" fontWeight="800">b*</text>

          <rect x="90" y="226" width="420" height="34" rx="8" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="300" y="247" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">Prefix Sharing: O(L) Insert/Search • DSU Path Compression: O(α(N))</text>
        </>
      );

    case 'graph-bfs-dfs':
      return (
        <>
          <line x1="170" y1="75" x2="300" y2="75" stroke="#64748B" strokeWidth="2.5" />
          <line x1="170" y1="75" x2="170" y2="180" stroke="#64748B" strokeWidth="2.5" />
          <line x1="300" y1="75" x2="430" y2="130" stroke="#64748B" strokeWidth="2.5" />
          <line x1="170" y1="180" x2="300" y2="180" stroke="#64748B" strokeWidth="2.5" />
          <line x1="300" y1="180" x2="430" y2="130" stroke="#64748B" strokeWidth="2.5" />

          {[
            { x: 170, y: 75, v: '0', c: '#FEF3C7', s: '#D97706' },
            { x: 300, y: 75, v: '1', c: '#DBEAFE', s: '#2563EB' },
            { x: 170, y: 180, v: '2', c: '#DBEAFE', s: '#2563EB' },
            { x: 300, y: 180, v: '3', c: '#D1FAE5', s: '#059669' },
            { x: 430, y: 130, v: '4', c: '#D1FAE5', s: '#059669' },
          ].map((n) => (
            <g key={n.v}>
              <circle cx={n.x} cy={n.y} r="22" fill={n.c} stroke={n.s} strokeWidth="2.5" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="800">{n.v}</text>
            </g>
          ))}
          <text x="300" y="244" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
            BFS Queue = Shortest Unweighted Hop Wavefront • DFS = Recursive Components/Cycles
          </text>
        </>
      );

    case 'dijkstra':
      return (
        <>
          <line x1="120" y1="120" x2="280" y2="65" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="195" y="80" fill="#047857" fontSize="11" fontWeight="800">w=1</text>

          <line x1="120" y1="120" x2="280" y2="180" stroke="#94A3B8" strokeWidth="2" markerEnd="url(#arrowDark)" />
          <text x="195" y="166" fill="#64748B" fontSize="11" fontWeight="700">w=8</text>

          <line x1="280" y1="65" x2="450" y2="120" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrowEmerald)" />
          <text x="372" y="80" fill="#047857" fontSize="11" fontWeight="800">w=2</text>

          {[
            { x: 120, y: 120, l: '0 (d=0)', c: '#FEF3C7', s: '#D97706' },
            { x: 280, y: 65, l: '1 (d=1)', c: '#D1FAE5', s: '#059669' },
            { x: 280, y: 180, l: '2 (d=8)', c: '#F1F5F9', s: '#64748B' },
            { x: 450, y: 120, l: '3 (d=3)', c: '#D1FAE5', s: '#059669' },
          ].map((n) => (
            <g key={n.l}>
              <rect x={n.x - 42} y={n.y - 22} width="84" height="44" rx="12" fill={n.c} stroke={n.s} strokeWidth="2.5" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="800">{n.l}</text>
            </g>
          ))}
          <text x="300" y="248" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
            Edge Relaxation: if (dist[u] + w &lt; dist[v]) update &amp; push to Min-Heap
          </text>
        </>
      );

    case 'dp-table':
      return (
        <>
          {[
            { x: 32, t: '1. Recursion', s: 'O(2^N) Tree', c: '#FFE4E6', br: '#E11D48', tx: '#9F1239' },
            { x: 175, t: '2. Memoization', s: 'DFS + dp[i]=-1', c: '#FEF3C7', br: '#D97706', tx: '#78350F' },
            { x: 318, t: '3. Tabulation', s: 'Iterative Loop', c: '#DBEAFE', br: '#2563EB', tx: '#1E3A8A' },
            { x: 460, t: '4. O(1) Space', s: 'prev1, prev2', c: '#D1FAE5', br: '#059669', tx: '#065F46' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="42" width="118" height="66" rx="10" fill={b.c} stroke={b.br} strokeWidth="2" />
              <text x={b.x + 59} y="70" textAnchor="middle" fill={b.tx} fontSize="11.5" fontWeight="800">{b.t}</text>
              <text x={b.x + 59} y="92" textAnchor="middle" fill={b.tx} fontSize="10">{b.s}</text>
              {i < 3 && <line x1={b.x + 118} y1="75" x2={b.x + 139} y2="75" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowDark)" />}
            </g>
          ))}

          <text x="300" y="146" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Memoization / Tabulation State Array dp[0..5]</text>
          {[1, 1, 2, 3, 5, 8].map((val, idx) => (
            <g key={idx}>
              <rect x={105 + idx * 65} y="164" width="58" height="44" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
              <text x={134 + idx * 65} y="191" textAnchor="middle" fill="#312E81" fontSize="13" fontWeight="800">{val}</text>
              <text x={134 + idx * 65} y="224" textAnchor="middle" fill="#64748B" fontSize="10">dp[{idx}]</text>
            </g>
          ))}
        </>
      );
  }
}

export const VectorDiagram: React.FC<VectorDiagramProps> = ({
  type,
  caption,
  theme,
  compact = false,
}) => {
  const isLight = theme === 'light';
  const [zoom, setZoom] = useState(1);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_diagram.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const img = new Image();
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 560;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `${type}_diagram.png`;
          a.click();
          URL.revokeObjectURL(pngUrl);
        });
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-slate-800'
      }`}
    >
      {/* Diagram Toolbar */}
      <div
        className={`px-3 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-[#0B1120] border-slate-800 text-slate-400'
        }`}
      >
        <span className="font-bold">Vector Architecture Diagram</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className={`p-1 rounded cursor-pointer ${isLight ? 'hover:bg-slate-200' : 'hover:bg-slate-800'}`}
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className={`p-1 rounded cursor-pointer ${isLight ? 'hover:bg-slate-200' : 'hover:bg-slate-800'}`}
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className={`p-1 rounded cursor-pointer ${isLight ? 'hover:bg-slate-200' : 'hover:bg-slate-800'}`}
            title="Reset Zoom"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />
          <button
            onClick={downloadSvg}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold cursor-pointer ${
              isLight ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}
          >
            <Download className="w-3 h-3" /> SVG
          </button>
          <button
            onClick={downloadPng}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold cursor-pointer ${
              isLight ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}
          >
            <ImageIcon className="w-3 h-3" /> PNG
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="overflow-auto p-3 flex justify-center bg-white">
        <svg
          ref={svgRef}
          viewBox="0 0 600 280"
          style={{ width: `${Math.round(zoom * 100)}%`, maxHeight: compact ? '230px' : '290px' }}
          className="h-auto"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="gradIndigo" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id="gradSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id="gradEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="gradAmber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <marker id="arrowDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
            </marker>
            <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
            </marker>
            <marker id="arrowEmerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
            <marker id="arrowAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
            </marker>
            <marker id="arrowRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#E11D48" />
            </marker>
          </defs>
          {renderDiagramContent(type)}
        </svg>
      </div>

      <div
        className={`px-3 py-1.5 border-t text-[11px] italic text-center ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-[#0B1120] border-slate-800 text-slate-400'
        }`}
      >
        {caption}
      </div>
    </div>
  );
};
