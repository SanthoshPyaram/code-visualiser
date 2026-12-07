# Recursion Helper — All-Java Visualizer & 100-Day Placement Studio

Interactive browser-based Java Visualizer & 100-Day Placement Studio powered by a real AST interpreter (`java-parser`). Step through recursion trees, Call Stack frames, OOP inheritance & polymorphism, String Pool vs. `StringBuilder`, Trees, Graphs, 2D Matrices, 216+ curated problems, local folder saving, and visual CS/DSA notes.

---

## Workspaces & Features

### Workspace A — All-Java Visual Studio
- **In-Browser Java AST Engine (`java-parser`):**
  - **Step-by-Step Visual Mode** and **Fast Compiler Mode** with exact compile error line numbers, `Scanner(System.in)` / `BufferedReader` custom `stdin` input, and standalone method detection.
  - **Call Stack Tower:** Animated bottom-to-top stack frames with arguments, locals, active line highlighting, `this=ClassName#id` badges, and return-value flow indicators.
  - **Auto-Switching Visualizers:** Recursion Tree, OOP Class Hierarchy, JVM Heap Objects, `String` Constant Pool vs. Heap (`new String`), Mutable `StringBuilder` buffers (`length` / `capacity`), 1D Arrays, 2D Matrices / Chessboards / Sudoku grids, Binary Trees, Graphs, Linked Lists, Tower of Hanoi, and Collections (`ArrayList`, `LinkedList`, `ArrayDeque`, `PriorityQueue`, `HashMap`, `TreeMap`, `HashSet`, `TreeSet`).
  - **Full Java Language & OOP Support:** `class`, `abstract class`, `interface` (`default` methods & constants), `extends`, `implements`, `super(...)`, `this(...)`, `@Override` checks, type-aware method/constructor overloading, `toString()` dispatch, `instanceof`, `enum`, varargs (`type...`), and `try / catch / finally` + `throw`.
- **216 Curated Java Problems (12 Modules)** covering recursion basics through hard backtracking, Java OOPs, and Strings/`StringBuilder`/Collections.
- **Visualize Your Own Code & Folder Save:** Custom Java compiler playground with quick starter templates and persistent local folder saving (`File System Access API` + IndexedDB).
- **Built-in Tutor & Chatbot Page:** Step explanations, compile error diagnostics, and problem search.

### Workspace B — 100-Day Placement Master Studio
- **Flexible `Day 1`–`Day 100` Roadmap (No Calendar Dates):** Covers Java DSA, DBMS, OS, and Computer Networks across 5 phases and 28 Deep-Work blocks.
- **Zero-Skip Visual Notes:**
  - **Core CS Notes (5 Sections):** From-scratch definitions, interactive SVG vector diagrams (zoom + SVG/PNG export), concrete SQL/comparison tables (`PK`/`FK` badges), industry applications + interview Q&As, and curated video links.
  - **Java & DSA Notes (4 Sections):** Command/method reference tables with `Input -> Execution -> Output` traces, algorithm SVG diagrams, annotated starter code + pitfalls, and curated video links.
- **Dual Local Folder Auto-Save:** Save practiced `.java` files and `.html` revision notes directly to local folders.

---

## Tech Stack
- **Frontend:** React 18, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Editor:** CodeMirror 6 (`@uiw/react-codemirror`, `@codemirror/lang-java`)
- **Java Parser:** `java-parser` (Chevrotain-based CST lowered to an executable AST/IR)
- **Build & Testing:** Vite 6, Vitest

---

## Local Development

```bash
npm install
npm run dev
npm test
npm run build
```
