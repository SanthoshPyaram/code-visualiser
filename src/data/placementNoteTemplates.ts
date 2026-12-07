import type { CSSubject, CSDiagramType, CoreCSNoteData, DSADiagramType, JavaDSANoteData, YouTubeRef } from '../types/placement';

export const CS_TEMPLATES: Record<CSDiagramType, Omit<CoreCSNoteData, 'customHtmlOverride'>> = {
  'three-schema': {
    definitions: [
      {
        term: 'Data vs. Information vs. DBMS',
        meaning: 'Data is raw unorganized facts ("101, Ravi, 92"); Information is processed, meaningful context; DBMS is software (MySQL, PostgreSQL, Oracle) that stores, retrieves, secures, and manages concurrent access to structured data.',
        example: 'File System causes redundancy & inconsistency; DBMS guarantees ACID, indexing, and concurrent multi-user locking.',
        color: 'indigo',
      },
      {
        term: 'Three-Schema ANSI/SPARC Architecture',
        meaning: 'Separates user applications from physical disk storage using 3 abstraction layers: External Level (User Views), Conceptual Level (Logical Schema: tables, constraints), and Internal Level (Physical Storage: B+ Tree pages, heap files, byte offsets).',
        example: 'A Student Portal sees GPA view (External); DBA sees normalized tables (Conceptual); OS sees 8KB disk pages (Internal).',
        color: 'emerald',
      },
      {
        term: 'Logical vs. Physical Data Independence',
        meaning: 'Logical Data Independence = changing conceptual schema (adding columns/tables) without breaking user External Views. Physical Data Independence = changing storage (SSD, B+ Tree index, partitioning) without breaking SQL queries.',
        example: 'Adding a B+ Tree index speeds up SELECT queries 100x without editing a single line of Java/SQL application code.',
        color: 'amber',
      },
      {
        term: 'Database Languages (DDL, DML, DCL, TCL)',
        meaning: 'DDL defines structure (CREATE, ALTER, DROP, TRUNCATE); DML manipulates rows (SELECT, INSERT, UPDATE, DELETE); DCL manages permissions (GRANT, REVOKE); TCL controls transactions (COMMIT, ROLLBACK, SAVEPOINT).',
        example: 'TRUNCATE is DDL (deallocates pages instantly, auto-commits); DELETE is DML (logged row-by-row, can ROLLBACK).',
        color: 'sky',
      },
    ],
    diagramType: 'three-schema',
    diagramCaption: 'ANSI/SPARC 3-Schema Architecture: External Views ↔ Conceptual Logical Schema ↔ Internal Disk Pages',
    conversionTables: [
      {
        title: '3-Schema Mapping & SQL Language Comparison Matrix',
        ruleSummary: 'Each schema layer isolates change so physical disk layout or new columns never break existing user views.',
        tables: [
          {
            tableName: 'Three_Schema_Layers',
            badge: 'Architecture Mapping',
            columns: [
              { name: 'Layer', keyTag: 'PK' },
              { name: 'Audience' },
              { name: 'Defines' },
              { name: 'Independence Protected' },
            ],
            rows: [
              ['1. External (View)', 'End Users / Apps', 'CREATE VIEW public_students AS SELECT name, branch...', 'Customized security & hidden columns'],
              ['2. Conceptual (Logical)', 'DBA / Architect', 'Tables, PK/FK constraints, data types, relationships', 'Logical Data Independence'],
              ['3. Internal (Physical)', 'DBMS Engine', 'B+ Tree files, heap pages, compression, RAID/SSD', 'Physical Data Independence'],
            ],
          },
          {
            tableName: 'SQL_Command_Classification',
            badge: 'DDL vs DML vs DCL vs TCL',
            columns: [
              { name: 'Category', keyTag: 'PK' },
              { name: 'Commands' },
              { name: 'Rollback Safe?' },
            ],
            rows: [
              ['DDL', 'CREATE, ALTER, DROP, TRUNCATE', 'No (Implicit Commit)'],
              ['DML', 'SELECT, INSERT, UPDATE, DELETE', 'Yes (Undo Log)'],
              ['DCL', 'GRANT, REVOKE', 'No (Security Catalog)'],
              ['TCL', 'BEGIN, COMMIT, ROLLBACK, SAVEPOINT', 'Transaction Boundary'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Zero-Downtime Schema Migrations at Scale (Flipkart / Swiggy)',
      scenario: 'During live traffic, backend engineers use External SQL Views so legacy microservices keep reading old column shapes while Internal physical storage is partitioned or re-indexed behind the scenes.',
    },
    interviewQuestions: [
      {
        q: 'Which is harder to achieve: Physical or Logical Data Independence?',
        a: 'Logical Data Independence is harder because external application views depend directly on table/column meanings, whereas changing disk storage indexes leaves logical tables untouched.',
      },
      {
        q: 'Difference between DELETE, TRUNCATE, and DROP?',
        a: 'DELETE (DML) deletes filtered rows and logs each row for ROLLBACK. TRUNCATE (DDL) resets table pages in O(1) and cannot usually be rolled back. DROP removes both data and table definition.',
      },
      {
        q: 'Why can\'t a plain File System replace a DBMS?',
        a: 'File systems suffer from data redundancy, lack of atomic crash recovery, no declarative querying (SQL), no multi-user concurrency control, and poor fine-grained access control.',
      },
    ],
    youtubeLinks: [
      { title: 'DBMS 3-Schema Architecture & Data Independence', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+three+schema+architecture+dbms' },
      { title: 'DDL vs DML vs DCL vs TCL Full Revision', channel: 'Knowledge Gate', url: 'https://www.youtube.com/results?search_query=knowledge+gate+ddl+dml+dcl+tcl+dbms' },
    ],
  },
  'er-model': {
    definitions: [
      {
        term: '1. Entity & Entity Set (Strong vs. Weak Entity)',
        meaning: 'An Entity is a real-world distinguishable object (Student #101). An Entity Set is a collection of similar entities (STUDENT table). Strong Entity (single rectangle) has its own Primary Key (Student_ID). Weak Entity (double rectangle) lacks a full PK of its own and depends on an Owner Strong Entity via a Double-Diamond Identifying Relationship + Partial Key (dashed underline).',
        example: 'EMPLOYEE (Strong, PK: emp_id) owns DEPENDENT/GUARDIAN (Weak, Partial Key: g_name) — if Employee leaves, Guardian row has no independent existence.',
        color: 'indigo',
      },
      {
        term: '2. All 6 Attribute Types (Visual ER Shapes)',
        meaning: '(a) Simple/Atomic: indivisible (gender, age). (b) Composite: splits into sub-parts (Name → First_Name + Last_Name). (c) Single-Valued: holds 1 value (roll_no). (d) Multi-Valued (double oval): holds set of values (phone_numbers). (e) Derived (dashed oval): computed from stored attribute (age computed from DOB). (f) Key Attribute (underlined): uniquely identifies entity (student_id).',
        example: 'Student { student_id (Key), name (Composite: first, last), phones (Multi-valued), dob (Stored), age (Derived from dob) }.',
        color: 'emerald',
      },
      {
        term: '3. Relationships & Degree (Unary, Binary, Ternary)',
        meaning: 'A Relationship (diamond) links entities. Degree = count of participating entity sets: Unary/Recursive (Degree 1: Employee supervises Employee), Binary (Degree 2: Student enrolls Course — 95% of industry schemas), Ternary (Degree 3: Doctor prescribes Medicine to Patient simultaneously).',
        example: 'Unary relationships require self-referencing Foreign Keys (`manager_id REFERENCES Employee(emp_id)`).',
        color: 'amber',
      },
      {
        term: '4. Participation Constraints (Total vs. Partial)',
        meaning: 'Total Participation (Double Line `====`): EVERY entity in the set MUST participate in at least one relationship instance (Min Cardinality = 1). Partial Participation (Single Line `----`): Participation is optional (Min Cardinality = 0).',
        example: 'Every COURSE_SECTION must belong to a DEPARTMENT (Total `===`), whereas an EMPLOYEE may or may not manage a department (Partial `---`).',
        color: 'sky',
      },
      {
        term: '5. Cardinality Ratios (1:1, 1:M, M:1, M:N)',
        meaning: 'Max number of relationship instances an entity can join: 1:1 (1 Person has 1 Passport), 1:M (1 Dept employs Many Employees), M:1 (Many Orders placed by 1 Customer), M:N (Many Students enroll in Many Courses; Many Authors write Many Books).',
        example: 'Cardinality directly dictates WHERE Foreign Keys go in SQL tables (M-side holds FK; M:N creates a 3rd bridge table).',
        color: 'purple',
      },
    ],
    diagramType: 'er-model',
    diagramCaption: 'Complete ER Diagram Notation: Strong & Weak Entities, All Attribute Ovals (Key/Composite/Multi-Valued/Derived), Total (==) vs Partial (--) Lines & 1:M / M:N Cardinality',
    conversionTables: [
      {
        title: 'Rule 1 — One-to-One (1:1) Conversion: Separate Tables vs. Merged Table',
        ruleSummary: 'Put the Foreign Key (+ UNIQUE constraint) on the entity with Total Participation to eliminate NULLs, OR merge both into 1 table if both sides have Total 1:1 participation.',
        tables: [
          {
            tableName: 'STUDENT (Option A — Separate)',
            badge: '1-Side',
            columns: [{ name: 'student_id', keyTag: 'PK' }, { name: 'name' }, { name: 'branch' }],
            rows: [['101', 'Aarav', 'CSE'], ['102', 'Diya', 'ECE']],
          },
          {
            tableName: 'PASSPORT (Option A — Separate w/ UNIQUE FK)',
            badge: 'FK + UNIQUE',
            columns: [{ name: 'passport_no', keyTag: 'PK' }, { name: 'country' }, { name: 'student_id', keyTag: 'FK' }],
            rows: [['Z8812', 'India', '101'], ['Z9940', 'India', '102']],
          },
          {
            tableName: 'STUDENT_PASSPORT (Option B — Merged 1:1)',
            badge: 'Merged Table',
            columns: [{ name: 'student_id', keyTag: 'PK' }, { name: 'name' }, { name: 'passport_no' }],
            rows: [['101', 'Aarav', 'Z8812'], ['102', 'Diya', 'Z9940']],
          },
        ],
      },
      {
        title: 'Rule 2 — One-to-Many (1:M) & Many-to-One (M:1) Conversion',
        ruleSummary: 'NEVER create an extra table for 1:M! Simply add the 1-side Primary Key as a Foreign Key inside the Many (M) side table.',
        tables: [
          {
            tableName: 'DEPARTMENT (1-Side)',
            badge: 'Parent',
            columns: [{ name: 'dept_id', keyTag: 'PK' }, { name: 'dept_name' }],
            rows: [['D1', 'Engineering'], ['D2', 'AI Research']],
          },
          {
            tableName: 'EMPLOYEE (M-Side holds dept_id FK)',
            badge: 'Child holds FK',
            columns: [{ name: 'emp_id', keyTag: 'PK' }, { name: 'emp_name' }, { name: 'dept_id', keyTag: 'FK' }],
            rows: [['E1', 'Rohan', 'D1'], ['E2', 'Meera', 'D1'], ['E3', 'Kabir', 'D2']],
          },
        ],
      },
      {
        title: 'Rule 3 — Many-to-Many (M:N) Conversion: 3-Table Junction / Bridge Decomposition',
        ruleSummary: 'SQL columns are atomic, so M:N CANNOT fit cleanly inside either table. Always create a 3rd Bridge Table whose Composite PK = (PK1, PK2), each acting as a Foreign Key.',
        tables: [
          {
            tableName: 'STUDENT',
            badge: 'Entity 1',
            columns: [{ name: 'student_id', keyTag: 'PK' }, { name: 'name' }],
            rows: [['101', 'Aarav'], ['102', 'Diya']],
          },
          {
            tableName: 'ENROLLMENT (Bridge Table)',
            badge: '3rd Table M:N',
            columns: [{ name: 'student_id', keyTag: 'PK/FK' }, { name: 'course_id', keyTag: 'PK/FK' }, { name: 'grade' }],
            rows: [['101', 'CS201', 'A+'], ['101', 'CS305', 'A'], ['102', 'CS201', 'A']],
          },
          {
            tableName: 'COURSE',
            badge: 'Entity 2',
            columns: [{ name: 'course_id', keyTag: 'PK' }, { name: 'title' }],
            rows: [['CS201', 'DSA in Java'], ['CS305', 'DBMS']],
          },
        ],
      },
      {
        title: 'Rule 4 — Multi-Valued Attribute Conversion',
        ruleSummary: '1NF forbids comma-separated phone lists inside 1 cell! Move the multi-valued attribute into its own table with Composite PK (owner_id, attribute_value).',
        tables: [
          {
            tableName: 'STUDENT_PHONE',
            badge: 'Multi-Valued Table',
            columns: [{ name: 'student_id', keyTag: 'PK/FK' }, { name: 'phone_no', keyTag: 'PK' }],
            rows: [['101', '+91-9810011223'], ['101', '+91-9810099887'], ['102', '+91-9711223344']],
          },
        ],
      },
      {
        title: 'Rule 5 — Weak Entity Conversion (Double Rectangle → SQL)',
        ruleSummary: 'Weak Entity has Total Participation in Identifying Relationship. Its SQL table takes (Owner PK as FK + Weak Partial Key) together as its Composite Primary Key, usually with ON DELETE CASCADE.',
        tables: [
          {
            tableName: 'GUARDIAN (Weak Entity Table)',
            badge: 'Composite PK',
            columns: [{ name: 'student_id', keyTag: 'PK/FK' }, { name: 'guardian_name', keyTag: 'Partial PK' }, { name: 'relation' }],
            rows: [['101', 'Suresh Sharma', 'Father'], ['101', 'Kavita Sharma', 'Mother'], ['102', 'Rajesh Verma', 'Father']],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'E-Commerce Order & Cart Database Design (Amazon / Razorpay)',
      scenario: 'Customer (1) → (M) Orders is modeled via `customer_id FK` on Orders, while Orders (M) ↔ (N) Products becomes an `Order_Items(order_id PK/FK, product_id PK/FK, qty, price_at_purchase)` junction table so historical prices never mutate.',
    },
    interviewQuestions: [
      {
        q: 'Minimum number of SQL tables needed for an M:N relationship vs. a 1:M relationship?',
        a: 'M:N requires 3 tables (Entity1, Entity2, and Junction/Bridge table). 1:M requires only 2 tables (fold the 1-side PK as a Foreign Key into the M-side table).',
      },
      {
        q: 'How do you represent a Weak Entity set in SQL?',
        a: 'Create a table containing all attributes of the Weak Entity plus the Owner Entity\'s Primary Key as a Foreign Key with `ON DELETE CASCADE`. Its Composite Primary Key is `(owner_pk, partial_key)`.',
      },
      {
        q: 'How are Derived Attributes (like Age) stored in SQL?',
        a: 'Derived attributes are NOT physically stored as columns to avoid stale data; only the base attribute (`dob`) is stored, and `age` is calculated dynamically in a SQL View or query.',
      },
    ],
    youtubeLinks: [
      { title: 'Complete ER Model & Attributes Explained', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+er+model+dbms' },
      { title: 'ER Diagram to Relational SQL Tables Rules', channel: 'Knowledge Gate', url: 'https://www.youtube.com/results?search_query=er+diagram+to+relational+table+conversion+dbms' },
    ],
  },
  'relational-keys': {
    definitions: [
      {
        term: 'Super Key vs. Candidate Key vs. Primary Key',
        meaning: 'Super Key (SK): any attribute set uniquely identifying every tuple (may contain extra redundant attributes). Candidate Key (CK): MINIMAL Super Key (no proper subset is a SK). Primary Key (PK): the single Candidate Key chosen by the DBA (NOT NULL + UNIQUE). Alternate Key = any remaining CK not picked as PK.',
        example: 'In Student(id, email, aadhaar, name): {id}, {email}, {aadhaar} are Candidate Keys; {id, name} is a Super Key (not minimal); if id is PK, email & aadhaar are Alternate Keys.',
        color: 'indigo',
      },
      {
        term: 'Foreign Key & Referential Integrity Actions',
        meaning: 'A Foreign Key (FK) in child table references a Primary/Candidate Key in parent table. Parent updates/deletes trigger `ON DELETE CASCADE` (delete child rows), `SET NULL`, or `RESTRICT` (block deletion).',
        example: 'Deleting a Department either cascades to delete its Courses or fails with Foreign Key Constraint Violation.',
        color: 'emerald',
      },
      {
        term: 'Relational Algebra Operators (σ, π, ⋈, ÷, -, ∪)',
        meaning: 'σ (Selection) filters horizontal rows (`WHERE`); π (Projection) selects vertical columns (`SELECT col`); ⋈ (Natural/Equi Join) merges tables on matching keys; ÷ (Division) answers "for ALL" queries (e.g., Students enrolled in EVERY CS course).',
        example: 'π_name(σ_gpa>9(Student)) maps directly to `SELECT name FROM Student WHERE gpa > 9`.',
        color: 'amber',
      },
      {
        term: 'SQL NULL Three-Valued Logic & Outer Joins',
        meaning: 'NULL means Unknown/Missing, NEVER equal to 0 or "". Any comparison `NULL = NULL` returns UNKNOWN (use `IS NULL`). INNER JOIN drops unmatched rows; LEFT/RIGHT/FULL OUTER JOIN preserves them padded with NULL.',
        example: '`COUNT(*)` counts NULL rows; `COUNT(col)` ignores NULLs!',
        color: 'sky',
      },
    ],
    diagramType: 'relational-keys',
    diagramCaption: 'Super Key ⊇ Candidate Key ⊇ Primary Key Hierarchy & SQL Foreign Key Referential Integrity',
    conversionTables: [
      {
        title: 'Key Hierarchy & Join Behavior Concrete Comparison',
        ruleSummary: 'Always test queries against NULL edge cases—INNER JOIN silently drops unmatched foreign keys whereas LEFT JOIN preserves them.',
        tables: [
          {
            tableName: 'Candidate_vs_Super_Key_Example',
            badge: 'STUDENT(id, email, name)',
            columns: [{ name: 'Attribute Set', keyTag: 'PK' }, { name: 'Unique?' }, { name: 'Minimal?' }, { name: 'Classification' }],
            rows: [
              ['{id}', 'Yes', 'Yes', 'Candidate Key (Chosen as Primary Key)'],
              ['{email}', 'Yes', 'Yes', 'Candidate Key (Alternate Key)'],
              ['{id, name}', 'Yes', 'No (id alone suffices)', 'Super Key only'],
              ['{name}', 'No', 'No', 'Not a Key'],
            ],
          },
          {
            tableName: 'SQL_JOIN_Comparison',
            badge: 'A={1,2}, B={2,3}',
            columns: [{ name: 'Join Type', keyTag: 'PK' }, { name: 'Output IDs' }, { name: 'NULL Padding' }],
            rows: [
              ['INNER JOIN', '{2}', 'None (unmatched dropped)'],
              ['LEFT OUTER JOIN', '{1, 2}', 'Right cols NULL for id=1'],
              ['RIGHT OUTER JOIN', '{2, 3}', 'Left cols NULL for id=3'],
              ['FULL OUTER JOIN', '{1, 2, 3}', 'Both sides padded where missing'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Financial Ledger Referential Integrity & Soft Deletes',
      scenario: 'Banks NEVER use `ON DELETE CASCADE` on `Transactions`! Instead they mark `is_archived = true` (soft delete) and enforce `ON DELETE RESTRICT` so audit trails cannot be orphaned.',
    },
    interviewQuestions: [
      {
        q: 'Can a Foreign Key accept NULL values or duplicates?',
        a: 'Yes! Unless marked NOT NULL or UNIQUE, a Foreign Key can hold duplicate values (e.g., many employees in Dept D1) and NULLs (employee unassigned to any dept).',
      },
      {
        q: 'Write SQL for the 2nd highest salary handling duplicates and ties?',
        a: '`SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);` or `DENSE_RANK() OVER (ORDER BY salary DESC) = 2`.',
      },
      {
        q: 'Difference between WHERE and HAVING in SQL?',
        a: '`WHERE` filters individual rows BEFORE `GROUP BY` (cannot use aggregate functions); `HAVING` filters grouped buckets AFTER `GROUP BY` (`HAVING COUNT(*) > 5`).',
      },
    ],
    youtubeLinks: [
      { title: 'All Keys in DBMS (Super, Candidate, Primary, Foreign)', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+keys+in+dbms' },
      { title: 'SQL Joins & Subqueries Placement One-Shot', channel: 'Apna College', url: 'https://www.youtube.com/results?search_query=sql+joins+where+having+interview' },
    ],
  },
  normalization: {
    definitions: [
      {
        term: 'Update, Insertion & Deletion Anomalies',
        meaning: 'Redundant denormalized tables break consistency: Insertion Anomaly (cannot insert a new Dept without hiring an Employee), Update Anomaly (changing Dept name requires updating 500 rows), Deletion Anomaly (deleting last student deletes the whole Course info).',
        example: 'Storing Student + Course_Fee in one flat table creates all 3 anomalies.',
        color: 'rose',
      },
      {
        term: 'Functional Dependency (X → Y) & Armstrong Axioms',
        meaning: 'X → Y means for every valid tuple, equal X values ALWAYS imply equal Y values. Closure X+ finds all attributes reachable from X. Reflexivity, Augmentation, and Transitivity let us verify Candidate Keys systematically.',
        example: 'roll_no → student_name holds; student_name → roll_no does NOT hold.',
        color: 'indigo',
      },
      {
        term: '1NF → 2NF → 3NF → BCNF Progression',
        meaning: '1NF: Atomic cells, no repeating lists. 2NF: In 1NF + NO Partial Dependency (non-prime attribute depending on part of a composite PK). 3NF: In 2NF + NO Transitive Dependency (non-prime → non-prime). BCNF: For EVERY non-trivial X → Y, X MUST be a Super Key.',
        example: 'If ZIP → City and Emp_ID → ZIP, then Emp_ID → City is transitive (violates 3NF!).',
        color: 'emerald',
      },
      {
        term: 'Lossless Join & Dependency Preservation',
        meaning: 'A decomposition R → (R1, R2) is Lossless if `(R1 ∩ R2)` is a Super Key of at least R1 or R2 (no spurious rows on Natural Join). Dependency Preservation ensures every FD can be verified on a single table without expensive joins.',
        example: '3NF guarantees BOTH Lossless Join AND Dependency Preservation; BCNF guarantees Lossless Join only.',
        color: 'amber',
      },
    ],
    diagramType: 'normalization',
    diagramCaption: 'Normal Forms Staircase: Unnormalized → 1NF (Atomic) → 2NF (No Partial FD) → 3NF (No Transitive FD) → BCNF',
    conversionTables: [
      {
        title: 'Concrete Step-by-Step Normalization: Unnormalized → 1NF → 2NF → 3NF',
        ruleSummary: 'Watch how splitting repeating groups (1NF), partial keys (2NF), and transitive lookups (3NF) removes every duplicate fact.',
        tables: [
          {
            tableName: 'UNNORMALIZED_ORDER (Broken)',
            badge: 'Anomalies!',
            columns: [{ name: 'order_id', keyTag: 'PK' }, { name: 'cust_id' }, { name: 'cust_city' }, { name: 'items_list' }],
            rows: [['O1', 'C9', 'Hyderabad', 'Mouse, Keyboard'], ['O2', 'C9', 'Hyderabad', 'Monitor']],
          },
          {
            tableName: 'ORDER_ITEMS_1NF_2NF (After 2NF Split)',
            badge: '2NF',
            columns: [{ name: 'order_id', keyTag: 'PK' }, { name: 'item_name', keyTag: 'PK' }, { name: 'qty' }],
            rows: [['O1', 'Mouse', '1'], ['O1', 'Keyboard', '1'], ['O2', 'Monitor', '1']],
          },
          {
            tableName: 'ORDERS_3NF & CUSTOMERS_3NF',
            badge: '3NF Clean',
            columns: [{ name: 'cust_id', keyTag: 'PK' }, { name: 'cust_city' }],
            rows: [['C9', 'Hyderabad (Stored ONCE!)']],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'OLTP Normalized Writes vs. OLAP Star-Schema Denormalization',
      scenario: 'Payment systems normalize to 3NF/BCNF so balance updates touch 1 row safely; Data Warehouses (Snowflake/BigQuery) intentionally denormalize into Star Schemas for fast read analytics.',
    },
    interviewQuestions: [
      {
        q: 'What is the exact difference between 3NF and BCNF?',
        a: 'In X → Y: 3NF allows Y to be a prime attribute even if X is not a Super Key. BCNF forbids that—LHS X MUST ALWAYS be a Super Key.',
      },
      {
        q: 'Is every binary (2-attribute) relation always in BCNF?',
        a: 'Yes! For R(A, B), any non-trivial FD is either A→B (A is CK/SK), B→A (B is CK/SK), or both.',
      },
      {
        q: 'When should you intentionally denormalize a database?',
        a: 'When read latency dominates and multi-table JOINs bottleneck hot APIs (e.g., storing cached `comment_count` on a `Posts` table).',
      },
    ],
    youtubeLinks: [
      { title: '1NF, 2NF, 3NF, BCNF with Solved Examples', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+normalization+1nf+2nf+3nf+bcnf' },
      { title: 'Find Candidate Keys Using Closure Set', channel: 'Knowledge Gate', url: 'https://www.youtube.com/results?search_query=find+candidate+key+using+attribute+closure' },
    ],
  },
  'acid-tx': {
    definitions: [
      {
        term: 'ACID Properties (Atomicity, Consistency, Isolation, Durability)',
        meaning: 'Atomicity (All-or-Nothing via Undo Log); Consistency (invariants preserved: total money constant); Isolation (concurrent transactions don\'t corrupt each other); Durability (committed changes survive power loss via WAL / Redo Log).',
        example: 'UPI ₹500 transfer: debit Sender + credit Receiver happen atomically or both roll back.',
        color: 'indigo',
      },
      {
        term: 'Concurrency Anomalies (Dirty, Non-Repeatable, Phantom Reads)',
        meaning: 'Dirty Read (T2 reads T1\'s uncommitted write that later aborts); Non-Repeatable Read (T2 re-reads same row and sees committed UPDATE); Phantom Read (T2 re-runs `WHERE age>20` and new matching rows appear).',
        example: 'Bank balance check reading an uncommitted transfer causes a Dirty Read!',
        color: 'rose',
      },
      {
        term: 'SQL Isolation Levels & MVCC',
        meaning: 'Read Uncommitted → Read Committed (stops Dirty Reads) → Repeatable Read (stops Non-Repeatable Reads; PostgreSQL/MySQL MVCC snapshots) → Serializable (prevents Phantoms).',
        example: 'MVCC gives each reader a snapshot version instead of blocking writers with read locks!',
        color: 'emerald',
      },
      {
        term: 'Conflict Serializability & Strict 2PL (Two-Phase Locking)',
        meaning: 'Precedence Graph detects conflicting R-W / W-R / W-W cycles; Acyclic = Conflict Serializable. Strict 2PL has Growing Phase (acquire S/X locks) then Shrinking Phase (release X-locks ONLY at COMMIT/ABORT) preventing Cascading Rollbacks.',
        example: 'Write-Ahead Logging (WAL) flushes log records to disk BEFORE modifying data pages.',
        color: 'amber',
      },
    ],
    diagramType: 'acid-tx',
    diagramCaption: 'Transaction Lifecycle (Active → Partially Committed → Committed / Aborted) & Lock Compatibility',
    conversionTables: [
      {
        title: 'SQL Isolation Levels vs. Concurrency Anomalies Prevented',
        ruleSummary: 'Higher isolation prevents more race conditions at the cost of lower concurrency / extra locking.',
        tables: [
          {
            tableName: 'ISOLATION_LEVEL_MATRIX',
            badge: 'ANSI SQL Standard',
            columns: [{ name: 'Isolation Level', keyTag: 'PK' }, { name: 'Dirty Read' }, { name: 'Non-Repeatable Read' }, { name: 'Phantom Read' }],
            rows: [
              ['Read Uncommitted', 'Possible ❌', 'Possible ❌', 'Possible ❌'],
              ['Read Committed (Postgres Default)', 'Prevented ✅', 'Possible ❌', 'Possible ❌'],
              ['Repeatable Read (MySQL InnoDB Default)', 'Prevented ✅', 'Prevented ✅', 'Possible* (Next-Key Locks in InnoDB ✅)'],
              ['Serializable', 'Prevented ✅', 'Prevented ✅', 'Prevented ✅'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Preventing Double-Booking & Negative Inventory (BookMyShow / Amazon)',
      scenario: 'Flash-sale inventory checkout uses pessimistic row locking (`SELECT stock FROM items WHERE id=5 FOR UPDATE`) or optimistic versioning (`UPDATE items SET stock=stock-1, ver=ver+1 WHERE id=5 AND ver=3`) inside an ACID transaction.',
    },
    interviewQuestions: [
      {
        q: 'How do you test whether an interleaved schedule is Conflict Serializable?',
        a: 'Build a Precedence Graph with edges Ti → Tj for conflicting operations on the same item (`W→R`, `R→W`, `W→W`). No cycle means Conflict Serializable.',
      },
      {
        q: 'Why does Strict 2PL hold Exclusive (X) locks until COMMIT?',
        a: 'If an X-lock were released early and the transaction rolled back, any transaction that read that uncommitted value would suffer Cascading Abort.',
      },
      {
        q: 'Write-Ahead Logging (WAL): Undo vs. Redo on crash recovery?',
        a: 'After crash, REDO replays committed logs missing from disk data pages, while UNDO reverts uncommitted dirty pages written before crash.',
      },
    ],
    youtubeLinks: [
      { title: 'ACID, Conflict Serializability & Precedence Graph', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+conflict+serializability+acid' },
      { title: 'Database Isolation Levels & MVCC Explained', channel: 'Hussein Nasser', url: 'https://www.youtube.com/results?search_query=database+isolation+levels+mvcc+dirty+read' },
    ],
  },
  'bplus-index': {
    definitions: [
      {
        term: 'Clustered vs. Non-Clustered (Secondary) Index',
        meaning: 'Clustered Index physically sorts table rows on disk by index key (1 per table, e.g., InnoDB PK). Non-Clustered Index stores `(key → RowID / PK pointer)` separately (many per table). Covering Index includes all queried columns directly so no table lookup is needed.',
        example: 'Searching a dictionary sorted A–Z = Clustered; looking up a term in the back-of-book index = Secondary.',
        color: 'indigo',
      },
      {
        term: 'B-Tree vs. B+ Tree Structure',
        meaning: 'B-Tree stores keys AND data pointers in ALL nodes. B+ Tree keeps ONLY routing keys in Internal Nodes and stores ALL data pointers in Leaf Nodes linked as a sorted doubly-linked list!',
        example: 'Smaller internal nodes fit higher branching fanout (order ~500), keeping B+ Tree height 3–4 even for 1 Billion rows!',
        color: 'emerald',
      },
      {
        term: 'Composite Index Leftmost Prefix Rule & Hash Index',
        meaning: 'Index on `(A, B, C)` accelerates queries filtering `(A)`, `(A, B)`, or `(A, B, C)`, NOT `(B)` alone! Hash Indexes support `O(1)` exact equality (`=`) only—never range queries (`BETWEEN`, `>`).',
        example: 'Index `(dept, salary)` works for `WHERE dept="CSE" AND salary > 50k`, skips index for `WHERE salary > 50k` alone.',
        color: 'amber',
      },
      {
        term: 'SQL Query Execution Order & EXPLAIN Plan',
        meaning: 'Logical SQL order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT. Run `EXPLAIN` to confirm `Index Range Scan` instead of slow `Full Table Scan`.',
        example: 'Wrapping an indexed column in a function (`WHERE YEAR(dob) = 2002`) disables B+ Tree index usage!',
        color: 'sky',
      },
    ],
    diagramType: 'bplus-index',
    diagramCaption: 'B+ Tree Multi-Level Routing Internal Nodes + Doubly-Linked Sequential Leaf Nodes for Range Scans',
    conversionTables: [
      {
        title: 'B-Tree vs. B+ Tree & Index Selection Guide',
        ruleSummary: 'SQL engines choose B+ Trees over BSTs and Hash Maps because disk reads happen in 4KB–16KB blocks, not single pointers.',
        tables: [
          {
            tableName: 'BTREE_VS_BPLUSTREE',
            badge: 'Storage Engine Core',
            columns: [{ name: 'Feature', keyTag: 'PK' }, { name: 'B-Tree' }, { name: 'B+ Tree (MySQL / Postgres)' }],
            rows: [
              ['Data Record Storage', 'Internal + Leaf Nodes', 'Leaf Nodes ONLY'],
              ['Branching Fanout (Order)', 'Lower (records shrink node space)', 'Very High (internal holds keys only)'],
              ['Range Query (`BETWEEN`)', 'Slow tree backtracking', 'Fast O(1) linked-list leaf scan'],
              ['Search Time Complexity', 'Best case O(1) if root, O(log N) avg', 'Consistent O(log_m N) to leaf'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Sub-Millisecond Lookup Over 100M+ Rows (MySQL InnoDB / PostgreSQL)',
      scenario: 'With node fanout m=500, a 4-level B+ Tree indexes 500³ = 125 Million rows with at most 3–4 disk/SSD page I/Os!',
    },
    interviewQuestions: [
      {
        q: 'Why do databases prefer B+ Trees over Hash Tables and Red-Black BSTs?',
        a: 'Red-Black trees waste disk seeks per pointer jump; Hash Tables cannot handle range queries (`>`, `BETWEEN`, `ORDER BY`). B+ Trees pack hundreds of keys per 16KB block and chain leaves for fast range scans.',
      },
      {
        q: 'Why shouldn\'t we add indexes on every single column?',
        a: 'Every INSERT, UPDATE, and DELETE must update all affected B+ Trees too, slowing write throughput and consuming RAM/disk.',
      },
      {
        q: 'What is a Covering Index (Index-Only Scan)?',
        a: 'When all columns requested in SELECT and WHERE live inside the index leaf itself, the engine skips reading the main table heap completely.',
      },
    ],
    youtubeLinks: [
      { title: 'Indexing, B-Tree & B+ Tree in DBMS', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+b+tree+b+plus+tree+indexing' },
      { title: 'SQL Query Optimization & Composite Indexes', channel: 'Hussein Nasser', url: 'https://www.youtube.com/results?search_query=database+indexing+b+tree+explained' },
    ],
  },
  'process-states': {
    definitions: [
      {
        term: 'Program vs. Process vs. Thread + PCB',
        meaning: 'Program = passive executable file on disk. Process = active running program with isolated virtual memory tracked by a Process Control Block (PCB: PID, PC, registers, memory map, open FDs). Thread = lightweight unit inside a process sharing Heap & Code while keeping its own Stack & Registers.',
        example: 'Context switching Threads stays in the same address space (no TLB flush), making it ~10x faster than switching Processes.',
        color: 'indigo',
      },
      {
        term: '7-State Process Lifecycle (New → Ready → Running → Waiting → Terminated)',
        meaning: 'New (admitted to RAM) → Ready (in Ready Queue awaiting CPU) → Running (executing instructions) → Waiting/Blocked (I/O or lock wait) → Terminated (exit). Suspended Ready/Blocked swaps processes to disk during RAM pressure.',
        example: 'Calling `read()` on a slow disk transitions a Process from Running → Waiting, letting another Ready process take the CPU.',
        color: 'emerald',
      },
      {
        term: 'Kernel Mode vs. User Mode & System Calls',
        meaning: 'User Mode (Ring 3) cannot touch hardware or page tables directly. System calls (`fork`, `exec`, `read`, `mmap`) execute a CPU trap (`syscall`) into privileged Kernel Mode (Ring 0) safely.',
        example: '`fork()` clones child process (returning 0 to child, child PID to parent); `exec()` replaces the process image.',
        color: 'amber',
      },
      {
        term: 'Zombie vs. Orphan Process & IPC Mechanisms',
        meaning: 'Zombie = child finished, exit status still in process table because parent hasn\'t called `wait()`. Orphan = parent exited first; OS `init` (PID 1) adopts child. IPC: Pipes, Shared Memory (fastest), Message Queues, Sockets.',
        example: 'Calling `fork()` 3 times in sequence spawns `2³ - 1 = 7` new child processes (8 total)!',
        color: 'sky',
      },
    ],
    diagramType: 'process-states',
    diagramCaption: 'OS Process State Transitions (New → Ready ↔ Running → Blocked/Waiting → Exit) & Schedulers',
    conversionTables: [
      {
        title: 'Process vs. Thread & Scheduler Comparison Table',
        ruleSummary: 'Threads maximize multi-core throughput inside one app; Processes isolate crashes via separate virtual page tables.',
        tables: [
          {
            tableName: 'PROCESS_VS_THREAD',
            badge: 'OS Internals',
            columns: [{ name: 'Aspect', keyTag: 'PK' }, { name: 'Process' }, { name: 'Thread' }],
            rows: [
              ['Memory Space', 'Isolated Virtual Address Space', 'Shares Code, Data, Heap & Open Files'],
              ['Private Context', 'Full PCB + Page Table', 'TID, Program Counter, Registers, Private Stack'],
              ['Context Switch Cost', 'Heavy (TLB flush + cache cold)', 'Lightweight (same page table)'],
              ['IPC / Sharing', 'Pipes / Shared Mem / Sockets', 'Direct shared variables (needs Mutex!)'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Chrome Multi-Process Tabs & Nginx Event-Loop Workers',
      scenario: 'Chrome spawns a separate Process per site tab so one malicious JS tab crash doesn\'t bring down other tabs, whereas JVM apps spawn worker Thread pools sharing one heap.',
    },
    interviewQuestions: [
      {
        q: 'What does `fork()` return to Parent vs. Child?',
        a: '0 to the newly created Child process, Child\'s positive PID to the Parent, and -1 on error.',
      },
      {
        q: 'Difference between Long-Term, Short-Term, and Medium-Term Schedulers?',
        a: 'Long-Term (Job) admits New→Ready controlling degree of multiprogramming; Short-Term (CPU) picks Ready→Running in ms; Medium-Term swaps processes out/in to disk.',
      },
      {
        q: 'Why is Shared Memory faster than Pipes or Message Queues for IPC?',
        a: 'After initial `mmap` setup, processes read/write the shared RAM page directly in User Mode with ZERO kernel data copying.',
      },
    ],
    youtubeLinks: [
      { title: 'Process States, PCB & Threads Explained', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+process+states+pcb+os' },
      { title: 'System Calls, fork(), Zombie & Orphan', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+fork+system+call+zombie+orphan' },
    ],
  },
  'cpu-scheduling': {
    definitions: [
      {
        term: 'CPU Scheduling Metrics (AT, BT, CT, TAT, WT, RT)',
        meaning: 'Arrival Time (AT), Burst Time (BT), Completion Time (CT). Key formulas: `Turnaround Time (TAT) = CT - AT`, `Waiting Time (WT) = TAT - BT`, `Response Time = First_CPU_Time - AT`.',
        example: 'Interactive UIs minimize Response Time; batch servers maximize CPU Utilization & Throughput.',
        color: 'indigo',
      },
      {
        term: 'FCFS & SJF / SRTF (Shortest Remaining Time First)',
        meaning: 'FCFS runs arrival order (non-preemptive; causes Convoy Effect behind long jobs). SJF picks shortest burst non-preemptively; SRTF preempts immediately if a shorter job arrives — provably minimizes average Waiting Time!',
        example: '1 CPU hog (100ms) ahead of ten 1ms jobs ruins FCFS average waiting time.',
        color: 'emerald',
      },
      {
        term: 'Round Robin (RR) & Time Quantum Tuning',
        meaning: 'Preemptive Ready Queue giving each process up to Time Quantum `q` ms. Too large `q` → degrades to FCFS; too small `q` → excessive context-switch overhead.',
        example: 'Typical OS time slice is 10ms–50ms with context switch ~10μs.',
        color: 'amber',
      },
      {
        term: 'Priority Scheduling, Aging & MLFQ (Multi-Level Feedback Queue)',
        meaning: 'High-priority tasks preempt lower ones; Starvation occurs when low-priority jobs wait forever — fixed by Aging (gradually boosting priority over time). Linux CFS tracks `vruntime` in a Red-Black Tree.',
        example: 'MLFQ promotes interactive I/O-bound threads to top queues automatically.',
        color: 'sky',
      },
    ],
    diagramType: 'cpu-scheduling',
    diagramCaption: 'CPU Scheduling Gantt Chart Comparison: FCFS Convoy Effect vs. SRTF Optimal vs. Round Robin Preemption',
    conversionTables: [
      {
        title: 'Worked Scheduling Example (P1: AT=0,BT=5 | P2: AT=1,BT=3 | P3: AT=2,BT=1)',
        ruleSummary: 'Apply `TAT = CT - AT` and `WT = TAT - BT` systematically so you never miscalculate scheduling numericals in GATE/OA rounds.',
        tables: [
          {
            tableName: 'SCHEDULING_NUMERICAL_COMPARISON',
            badge: 'AT / BT / CT / TAT / WT',
            columns: [{ name: 'Algorithm', keyTag: 'PK' }, { name: 'Gantt Order' }, { name: 'Completion Times (P1,P2,P3)' }, { name: 'Avg WT' }],
            rows: [
              ['FCFS (Non-Preemptive)', 'P1(0-5) → P2(5-8) → P3(8-9)', 'CT: 5, 8, 9', '(0 + 4 + 6) / 3 = 3.33'],
              ['SRTF (Preemptive SJF)', 'P1(0-1) → P2(1-2) → P3(2-3) → P2(3-5) → P1(5-9)', 'CT: 9, 5, 3', '(4 + 1 + 0) / 3 = 1.67 ★ Best'],
              ['Round Robin (q=2)', 'P1(0-2) → P2(2-4) → P3(4-5) → P1(5-7) → P2(7-8) → P1(8-9)', 'CT: 9, 8, 5', '(4 + 4 + 2) / 3 = 3.33'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Linux Completely Fair Scheduler (CFS) & Real-Time Audio',
      scenario: 'Linux CFS stores runnable tasks in a Red-Black Tree keyed by Virtual Runtime (`vruntime`), achieving O(log N) task selection and fair CPU slicing across interactive vs batch workloads.',
    },
    interviewQuestions: [
      {
        q: 'Which CPU scheduling algorithm achieves minimum average waiting time?',
        a: 'SRTF (preemptive Shortest Job First), though it cannot predict exact future CPU burst times in general OSs without exponential averaging.',
      },
      {
        q: 'What is Starvation and how does Aging eliminate it?',
        a: 'Starvation happens when low-priority processes are perpetually overtaken by incoming high-priority jobs. Aging increments a waiting process\'s priority periodically until it runs.',
      },
      {
        q: 'Difference between Preemptive and Non-Preemptive Scheduling?',
        a: 'Non-preemptive holds CPU until burst completion or I/O block; Preemptive can interrupt Running tasks on timer expiry or higher-priority arrival.',
      },
    ],
    youtubeLinks: [
      { title: 'FCFS, SJF, SRTF & Round Robin Numericals', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+cpu+scheduling+srtf+round+robin' },
      { title: 'Multi-Level Feedback Queue & CFS Scheduler', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+cpu+scheduling+mlfq' },
    ],
  },
  deadlock: {
    definitions: [
      {
        term: '4 Necessary Coffman Conditions for Deadlock',
        meaning: 'ALL FOUR must hold simultaneously: (1) Mutual Exclusion (non-shareable resource), (2) Hold and Wait (holds R1 while requesting R2), (3) No Preemption (resources only released voluntarily), (4) Circular Wait (P1→R2→P2→R1 cycle).',
        example: 'Thread A locks Lock1→waits Lock2 while Thread B locks Lock2→waits Lock1 = Instant Deadlock.',
        color: 'rose',
      },
      {
        term: 'Deadlock Prevention (Break Any 1 Condition)',
        meaning: 'Break Hold & Wait (request all locks upfront); allow Preemption (release held locks if next lock unavailable); Break Circular Wait (enforce global lock ordering `lock(min(id))` first — easiest & industry standard!).',
        example: 'Always acquiring `Account[min_id]` before `Account[max_id]` guarantees Circular Wait can NEVER happen.',
        color: 'emerald',
      },
      {
        term: 'Deadlock Avoidance & Banker\'s Algorithm',
        meaning: 'Checks every resource request in advance using `Need[i] = Max[i] - Allocation[i]` and verifies whether a Safe Sequence exists (`Work >= Need[i]`). Rejects grants leading to an Unsafe State.',
        example: 'Unsafe state does NOT mean immediate deadlock—it means deadlock could occur if all processes claim Max!',
        color: 'indigo',
      },
      {
        term: 'Resource Allocation Graph (RAG) Detection & Livelock',
        meaning: 'Single instance per resource type: Cycle in RAG ⇔ Deadlock. Multiple instances per type: Cycle is necessary, NOT sufficient! Livelock = threads stay busy yielding to each other infinitely without progressing.',
        example: 'Starvation differs from Deadlock: starved threads COULD run if others stop; deadlocked threads are permanently blocked.',
        color: 'amber',
      },
    ],
    diagramType: 'deadlock',
    diagramCaption: 'Coffman Circular Wait Cycle (P1 ↔ P2) vs. Lock Ordering Fix & Banker\'s Safe Sequence Check',
    conversionTables: [
      {
        title: 'Banker\'s Algorithm Worked Matrix (Available = [3, 3, 2])',
        ruleSummary: 'Compute `Need = Max - Allocation`. Find a process with `Need <= Work`, add its `Allocation` back to `Work`, and repeat until all finish!',
        tables: [
          {
            tableName: 'BANKERS_SAFE_SEQUENCE_EXAMPLE',
            badge: 'Safe Sequence: P1 → P3 → P0',
            columns: [{ name: 'Process', keyTag: 'PK' }, { name: 'Allocation (A B C)' }, { name: 'Max (A B C)' }, { name: 'Need = Max - Alloc' }],
            rows: [
              ['P0', '[0, 1, 0]', '[7, 5, 3]', '[7, 4, 3] (Wait first)'],
              ['P1', '[2, 0, 0]', '[3, 2, 2]', '[1, 2, 2] <= [3,3,2] ✅ Step 1 (Work→[5,3,2])'],
              ['P3', '[2, 1, 1]', '[2, 2, 2]', '[0, 1, 1] <= [5,3,2] ✅ Step 2 (Work→[7,4,3])'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'JVM Thread Dump Deadlock Detection & Distributed Lock Timeouts',
      scenario: 'Java `ThreadMXBean.findDeadlockedLocks()` catches `synchronized` cycles, while Redis Redlock attaches a TTL lease so crashed nodes auto-release locks.',
    },
    interviewQuestions: [
      {
        q: 'What are the 4 Coffman conditions and which one is easiest to break in Java code?',
        a: 'Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. Circular Wait is easiest: assign global integer IDs to locks and always acquire in ascending ID order.',
      },
      {
        q: 'Is an Unsafe state identical to a Deadlock?',
        a: 'No! Every Deadlock is Unsafe, but an Unsafe state only means the OS can no longer guarantee avoiding deadlock if processes demand their Max.',
      },
      {
        q: 'Difference between Deadlock, Livelock, and Starvation?',
        a: 'Deadlock: processes sleep forever waiting on circular locks. Livelock: threads stay active retrying failed actions without progress. Starvation: runnable thread bypassed by priority.',
      },
    ],
    youtubeLinks: [
      { title: 'Deadlock, Coffman Conditions & Banker\'s Algorithm', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+deadlock+bankers+algorithm' },
      { title: 'How to Prevent Deadlocks in Multi-Threaded Java', channel: 'Jacob Sorber', url: 'https://www.youtube.com/results?search_query=deadlock+prevention+lock+ordering+java' },
    ],
  },
  'virtual-memory': {
    definitions: [
      {
        term: 'Virtual Memory, Pages, Frames & MMU Address Translation',
        meaning: 'Logical address space is sliced into fixed Pages (typically 4KB); Physical RAM into equal Frames. MMU translates `(Page# p, Offset d) → (Frame# f, Offset d)` using the per-process Page Table—offset `d` NEVER changes!',
        example: '32-bit Virtual Address with 4KB pages: bottom 12 bits = offset (2¹² = 4096), top 20 bits = Page Number.',
        color: 'indigo',
      },
      {
        term: 'TLB (Translation Lookaside Buffer) & EMAT Formula',
        meaning: 'TLB is fast on-chip associative hardware cache storing recent `(Page# → Frame#)` translations. Effective Memory Access Time: `EMAT = h*(TLB + Mem) + (1 - h)*(TLB + 2*Mem)` for 1-level paging.',
        example: 'With 98% TLB hit rate, memory feels almost as fast as single-cycle physical RAM access!',
        color: 'emerald',
      },
      {
        term: 'Demand Paging, Page Fault & Page Replacement (FIFO/LRU/Optimal)',
        meaning: 'Pages load lazily when accessed. Invalid PTE triggers Page Fault Trap → OS reads page from disk (~10ms!). If RAM full, evicts victim via FIFO (Belady\'s Anomaly risk!), LRU (evict oldest used — Stack algo, no Belady), or Optimal (theoretical future).',
        example: 'Belady\'s Anomaly: adding MORE RAM frames can counterintuitively INCREASE page faults under FIFO!',
        color: 'amber',
      },
      {
        term: 'Thrashing & Copy-on-Write (`fork` optimization)',
        meaning: 'Thrashing happens when Working Set > physical frames, spending 99% of time swapping pages with ~0% CPU work. Copy-on-Write lets `fork()` share parent pages read-only until a write occurs.',
        example: 'Fixing Thrashing: suspend excess processes (Lower Degree of Multiprogramming) or enlarge Working Set.',
        color: 'rose',
      },
    ],
    diagramType: 'virtual-memory',
    diagramCaption: 'CPU Virtual Address → TLB Cache Hit/Miss → Page Table Walk → Physical RAM Frame Mapping',
    conversionTables: [
      {
        title: 'FIFO vs. LRU Page Replacement Trace (Frames=3, Ref: 7, 0, 1, 2, 0, 3, 0, 4)',
        ruleSummary: 'LRU evicts the frame untouched for the longest backward distance and NEVER suffers Belady\'s Anomaly.',
        tables: [
          {
            tableName: 'PAGE_REPLACEMENT_TRACE',
            badge: '3 Frames Comparison',
            columns: [{ name: 'Policy', keyTag: 'PK' }, { name: 'Step Trace (Hits marked ✅)' }, { name: 'Total Page Faults' }],
            rows: [
              ['FIFO', '[7], [7,0], [7,0,1], [2,0,1], [2,0,1✅], [2,3,1], [2,3,0], [4,3,0]', '7 Faults (Watch Belady risk)'],
              ['LRU', '[7], [7,0], [7,0,1], [2,0,1], [2,0,1✅], [2,0,3], [2,0,3✅], [4,0,3]', '6 Faults (Evicts stale pages)'],
              ['Optimal', '[7], [7,0], [7,0,1], [2,0,1], [2,0,1✅], [2,0,3], [2,0,3✅], [4,0,3]', '6 Faults (Theoretical Lower Bound)'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'JVM Out-of-Memory vs. Linux Swappiness & HugePages (2MB)',
      scenario: 'High-throughput Redis & PostgreSQL clusters turn on Linux HugePages (2MB instead of 4KB) to slash TLB misses across 64GB+ heaps.',
    },
    interviewQuestions: [
      {
        q: 'What is Internal vs. External Fragmentation in Paging vs. Segmentation?',
        a: 'Paging eliminates External Fragmentation completely, leaving only minor Internal Fragmentation in the last half-empty page. Variable-size Segmentation suffers External Fragmentation.',
      },
      {
        q: 'Why does OS use Multi-Level Page Tables (2-level / 4-level x86-64)?',
        a: 'A flat 64-bit page table would require gigabytes per process. Multi-level trees allocate inner tables ONLY for memory regions actually used.',
      },
      {
        q: 'How does LRU avoid Belady\'s Anomaly?',
        a: 'LRU is a Stack Algorithm: the set of pages kept in k frames is always a subset of pages kept in k+1 frames.',
      },
    ],
    youtubeLinks: [
      { title: 'Paging, TLB & Virtual Memory Complete Lecture', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+paging+tlb+virtual+memory' },
      { title: 'Page Replacement FIFO, LRU & Thrashing', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+page+replacement+lru+thrashing' },
    ],
  },
  concurrency: {
    definitions: [
      {
        term: 'Critical Section & Race Condition',
        meaning: 'Race Condition: final shared result depends on unpredictable thread interleaving (e.g., non-atomic `count++` = Load + Add + Store). Critical Section fixes require: (1) Mutual Exclusion, (2) Progress, (3) Bounded Waiting.',
        example: 'Two threads incrementing `count++` 10,000 times yields ~13,400 instead of 20,000 without locking!',
        color: 'rose',
      },
      {
        term: 'Mutex vs. Binary Semaphore vs. Counting Semaphore',
        meaning: 'Mutex has STRICT OWNERSHIP (only the locking thread may unlock it!). Semaphore is an atomic integer counter (`wait()/P` decrements, `signal()/V` increments): Binary (0/1) signals events; Counting (`N`) throttles pool slots.',
        example: 'DB Connection Pool with max 10 active connections uses a Counting Semaphore initialized to 10.',
        color: 'indigo',
      },
      {
        term: 'Monitors & Condition Variables (`synchronized` / `wait()` / `notifyAll()`)',
        meaning: 'High-level object lock encapsulating shared state + condition queues. Always call `wait()` inside a `while (!condition)` loop (NOT `if`) to guard against Spurious Wakeups.',
        example: 'Java `BlockingQueue` puts Producers on `notFull.await()` and Consumers on `notEmpty.await()`.',
        color: 'emerald',
      },
      {
        term: 'Classic Sync Problems: Producer-Consumer, Readers-Writers, Dining Philosophers',
        meaning: 'Producer-Consumer uses Mutex + `empty` + `full` semaphores (watch deadlock order: lock `empty/full` BEFORE `mutex`!). Readers-Writers lets concurrent readers share while giving writers exclusive access.',
        example: 'Dining Philosophers breaks deadlock by forcing even/odd or last philosopher to grab higher fork first.',
        color: 'amber',
      },
    ],
    diagramType: 'concurrency',
    diagramCaption: 'Thread Race Condition (`count++` Interleaving) vs. Semaphore/Monitor Mutual Exclusion Queue',
    conversionTables: [
      {
        title: 'Mutex vs. Semaphore vs. Java `synchronized` / `volatile` Matrix',
        ruleSummary: '`volatile` guarantees visibility across CPU caches ONLY—never atomicity for compound `count++`!',
        tables: [
          {
            tableName: 'SYNC_PRIMITIVES_MATRIX',
            badge: 'OS + Java Concurrency',
            columns: [{ name: 'Mechanism', keyTag: 'PK' }, { name: 'Ownership?' }, { name: 'Atomicity + Mutual Exclusion' }, { name: 'Best Use Case' }],
            rows: [
              ['Mutex', 'Yes (owner unlocks)', 'Yes', 'Protecting a shared Critical Section'],
              ['Counting Semaphore', 'No (any thread signals)', 'Yes (P/V atomic)', 'Bounding N connections / Producer-Consumer'],
              ['Java `synchronized` / `ReentrantLock`', 'Yes (Monitor lock)', 'Yes + Visibility', 'Object-level thread safety'],
              ['Java `volatile`', 'None (lock-free)', 'Visibility ONLY ❌ no x++', 'Status flags (`volatile boolean stop`)'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Thread Pools & Rate-Limited Worker Queues in Java Spring Boot',
      scenario: '`ExecutorService` + `ArrayBlockingQueue` implements bounded Producer-Consumer backpressure so sudden request spikes never crash JVM heap with OOM.',
    },
    interviewQuestions: [
      {
        q: 'Why can\'t a `volatile` boolean/int replace `AtomicInteger` for `count++`?',
        a: '`volatile` forces fresh RAM visibility, not atomicity—two threads can both read `count=5` simultaneously and both write `6`. `AtomicInteger` uses CPU Compare-And-Swap (`CAS`).',
      },
      {
        q: 'In Producer-Consumer, what happens if you call `wait(mutex)` BEFORE `wait(empty)`?',
        a: 'Deadlock! If buffer is full, Producer holds `mutex` while sleeping on `empty`, blocking Consumer from entering to free a slot.',
      },
      {
        q: 'Difference between Busy Waiting (Spinlock) and Blocking Mutex?',
        a: 'Spinlock loops burning CPU cycles (fast for <1μs kernel locks); Blocking puts thread to sleep in wait queue freeing CPU.',
      },
    ],
    youtubeLinks: [
      { title: 'Semaphores, Mutex & Producer-Consumer Problem', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+semaphore+mutex+producer+consumer' },
      { title: 'Java Multithreading & Synchronization Deep Dive', channel: 'Defog Tech', url: 'https://www.youtube.com/results?search_query=java+concurrency+synchronized+volatile+atomic' },
    ],
  },
  'osi-tcp': {
    definitions: [
      {
        term: 'OSI 7 Layers vs. TCP/IP 4-Layer Suite (PDUs & Devices)',
        meaning: '7-App (Data) → 6-Presentation (Encryption/JPEG) → 5-Session → 4-Transport (TCP/UDP Segments) → 3-Network (IP Packets, Routers) → 2-Data Link (MAC Frames, Switches) → 1-Physical (Bits, Hubs/Cables). TCP/IP merges 5–7 into Application and 1–2 into Network Access.',
        example: 'Mnemonic bottom-up: "Please Do Not Throw Sausage Pizza Away".',
        color: 'indigo',
      },
      {
        term: 'MAC Address (L2 Physical) vs. IP Address (L3 Logical)',
        meaning: 'MAC (48-bit hex burnt into NIC, e.g., `00:1A:2B:3C:4D:5E`) routes hop-by-hop inside ONE LAN. IP (32-bit IPv4 / 128-bit IPv6) routes end-to-end across networks worldwide!',
        example: 'Source & Dest IP stay fixed across the internet; Source & Dest MAC change at EVERY router hop!',
        color: 'emerald',
      },
      {
        term: 'Collision Domain vs. Broadcast Domain (Hub vs. Switch vs. Router)',
        meaning: 'Hub (L1): 1 shared Collision + 1 Broadcast domain (Half Duplex). Switch (L2): 1 Collision domain PER port, 1 shared Broadcast domain (learns MAC tables). Router (L3): splits BOTH Collision & Broadcast domains.',
        example: 'Switch inspects L2 MAC header; Router inspects L3 IP header.',
        color: 'amber',
      },
      {
        term: 'CSMA/CD, CSMA/CA & ARP Protocol',
        meaning: 'Ethernet uses CSMA/CD (listen before talk + collision jam/backoff); Wi-Fi uses CSMA/CA (RTS/CTS avoidance since wireless collisions can\'t be heard). ARP broadcasts "Who has IP X?" to learn its MAC.',
        example: '`arp -a` displays your OS cached IP-to-MAC mappings.',
        color: 'sky',
      },
    ],
    diagramType: 'osi-tcp',
    diagramCaption: 'OSI 7-Layer Stack ↔ TCP/IP Model: Encapsulation Headers (Data → Segment → Packet → Frame → Bits)',
    conversionTables: [
      {
        title: 'OSI 7-Layer Complete Reference Table (PDU, Device, Protocols)',
        ruleSummary: 'Memorize exact PDU names and networking devices at every layer—this is the #1 CN screening question.',
        tables: [
          {
            tableName: 'OSI_7_LAYERS_TABLE',
            badge: 'Zero-Skip CN Core',
            columns: [{ name: 'Layer', keyTag: 'PK' }, { name: 'PDU Name' }, { name: 'Addressing / Device' }, { name: 'Key Protocols' }],
            rows: [
              ['7. Application', 'Data / Message', 'Hostnames / Ports', 'HTTP, HTTPS, DNS, SMTP, FTP, SSH'],
              ['6. Presentation', 'Data', 'Encoding / Format', 'TLS/SSL Encryption, JSON, UTF-8, JPEG'],
              ['5. Session', 'Data', 'Session IDs', 'NetBIOS, RPC, WebSocket sessions'],
              ['4. Transport', 'Segment / Datagram', 'Port Numbers (0–65535)', 'TCP, UDP, QUIC'],
              ['3. Network', 'Packet', 'IP Address / Router', 'IPv4, IPv6, ICMP, OSPF, BGP, NAT'],
              ['2. Data Link', 'Frame', 'MAC Address / Switch', 'Ethernet (802.3), Wi-Fi (802.11), ARP, PPP'],
              ['1. Physical', 'Bits (0/1)', 'Voltage/Light / Hub, Repeater', 'Cat6 Ethernet, Fiber Optic, Radio Waves'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Cloud Load Balancers: L4 (TCP Pass-through) vs. L7 (HTTP Smart Routing)',
      scenario: 'AWS Network Load Balancer (L4) routes raw TCP packets at millions of RPS without decrypting TLS; Application Load Balancer (L7) inspects `/api/v2` paths and cookies.',
    },
    interviewQuestions: [
      {
        q: 'Which address changes at each router hop across the Internet: IP or MAC?',
        a: 'Source and Destination MAC addresses rewrite at every hop to address the next router on the local link; Source and Destination IP stay end-to-end (unless NAT translates private IP).',
      },
      {
        q: 'Why does Wi-Fi use CSMA/CA instead of wired Ethernet\'s CSMA/CD?',
        a: 'Hidden Node Problem & half-duplex radio physics make detecting collisions while transmitting unreliable on wireless channels.',
      },
      {
        q: 'How does ARP prevent broadcasting on every packet?',
        a: 'Hosts cache learned `(IP → MAC)` pairs in an ARP Table with a TTL (~minutes) so subsequent packets go straight to unicast MAC.',
      },
    ],
    youtubeLinks: [
      { title: 'OSI Model 7 Layers & TCP/IP Complete Revision', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+osi+model+7+layers' },
      { title: 'Switch vs Router, MAC vs IP & ARP', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+switch+router+arp+mac+ip' },
    ],
  },
  'tcp-handshake': {
    definitions: [
      {
        term: 'TCP 3-Way Handshake (SYN → SYN-ACK → ACK) & 4-Way Teardown',
        meaning: 'Setup takes 1 RTT: Client sends `SYN(seq=x)`, Server replies `SYN-ACK(seq=y, ack=x+1)`, Client sends `ACK(ack=y+1)`. Close uses 4 steps (`FIN → ACK → FIN → ACK`) because TCP is Full-Duplex; `TIME_WAIT (2*MSL)` catches stray packets.',
        example: 'Initial Sequence Numbers (ISN) are randomized to prevent connection spoofing.',
        color: 'indigo',
      },
      {
        term: 'TCP vs. UDP & Port Numbers (Well-Known 0–1023)',
        meaning: 'TCP: connection-oriented, reliable ACKs, in-order byte stream, Flow + Congestion Control (20B header). UDP: connectionless, zero handshake, unordered datagrams, 8B header. Key Ports: HTTP 80, HTTPS 443, SSH 22, DNS 53, MySQL 3306.',
        example: 'WebRTC video calls & online FPS games use UDP because retransmitting a 200ms-old video frame is useless!',
        color: 'emerald',
      },
      {
        term: 'Flow Control (`rwnd`) vs. Congestion Control (`cwnd`: Slow Start, AIMD)',
        meaning: 'Flow Control (`rwnd` advertised window) protects a slow receiver\'s buffer. Congestion Control (`cwnd`) protects intermediate routers: Slow Start doubles `cwnd` exponentially until `ssthresh`, then Congestion Avoidance adds `+1 MSS/RTT` linearly. Loss halves `cwnd` (Fast Recovery / Tahoe vs Reno).',
        example: 'Max in-flight bytes = `min(cwnd, rwnd)`.',
        color: 'amber',
      },
      {
        term: 'Sliding Window ARQ: Stop-and-Wait vs. Go-Back-N vs. Selective Repeat',
        meaning: 'Stop-and-Wait keeps 1 packet in flight. Go-Back-N (`Ws=N, Wr=1`) drops out-of-order frames and resends from lost packet. Selective Repeat (`Ws=Wr=N`) buffers out-of-order frames and resends ONLY missing packets.',
        example: 'TCP Selective ACK (SACK) mimics Selective Repeat over high-bandwidth links.',
        color: 'sky',
      },
    ],
    diagramType: 'tcp-handshake',
    diagramCaption: 'TCP 3-Way Connection Establishment (SYN → SYN-ACK → ACK), Sequence Numbers & Congestion Window',
    conversionTables: [
      {
        title: 'TCP vs. UDP & Handshake Sequence Trace Table',
        ruleSummary: 'Every SYN and FIN consumes 1 sequence number even with 0 payload bytes (`ack = seq + 1`).',
        tables: [
          {
            tableName: 'TCP_VS_UDP_COMPARISON',
            badge: 'Transport Layer',
            columns: [{ name: 'Property', keyTag: 'PK' }, { name: 'TCP' }, { name: 'UDP' }],
            rows: [
              ['Connection Setup', '3-Way Handshake (1 RTT)', 'Connectionless (0 RTT)'],
              ['Reliability & Order', 'Guaranteed ACKs, Reorder & Retransmit', 'Best-effort (packets may drop/reorder)'],
              ['Header Overhead', '20–60 bytes', '8 bytes fixed'],
              ['Real-World Apps', 'HTTP/1.1, HTTP/2, SSH, Postgres, Email', 'DNS, Zoom/WebRTC, Online Gaming, QUIC (HTTP/3)'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'Why HTTP/3 Switched From TCP to QUIC Over UDP',
      scenario: 'TCP forces Head-of-Line Blocking: losing 1 packet stalls ALL HTTP/2 streams on that connection. QUIC runs encrypted multiplexed streams over UDP independently.',
    },
    interviewQuestions: [
      {
        q: 'Why does TCP need a 3-Way Handshake instead of 2-Way?',
        a: 'Both sides must synchronize initial sequence numbers AND prove bidirectional reachability before exchanging application payloads.',
      },
      {
        q: 'Why does `TIME_WAIT` last `2 * MSL` after closing TCP?',
        a: 'Ensures our final ACK reaches the server (or its FIN retransmit arrives) and lets delayed packets expire from the network before reusing the same port tuple.',
      },
      {
        q: 'Difference between TCP Tahoe and TCP Reno on Triple Duplicate ACK?',
        a: 'Tahoe drops `cwnd` all the way to 1 MSS; Reno performs Fast Retransmit + Fast Recovery setting `cwnd = ssthresh` instead of resetting to 1.',
      },
    ],
    youtubeLinks: [
      { title: 'TCP 3-Way Handshake, Flow & Congestion Control', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+tcp+3+way+handshake+congestion' },
      { title: 'Go-Back-N vs Selective Repeat Sliding Window', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+go+back+n+selective+repeat' },
    ],
  },
  'http-dns': {
    definitions: [
      {
        term: 'DNS Resolution Hierarchy (Browser → Resolver → Root → TLD → Auth)',
        meaning: 'Step-by-step IP discovery: Browser Cache → OS `/etc/hosts` → ISP Recursive Resolver → Root Nameserver (`.`) → TLD Server (`.com`) → Authoritative Nameserver → IP (A / AAAA / CNAME / MX records cached for TTL seconds).',
        example: 'DNS uses UDP Port 53 for fast 1-packet queries and TCP Port 53 for large Zone Transfers / DNSSEC.',
        color: 'indigo',
      },
      {
        term: 'HTTP/1.1 vs. HTTP/2 vs. HTTP/3 & HTTPS (TLS 1.3)',
        meaning: 'HTTP/1.1 opens 6 TCP connections with text headers; HTTP/2 compresses headers (HPACK) and multiplexes parallel binary streams on 1 TCP socket; HTTPS wraps HTTP in TLS: Asymmetric (ECDHE/RSA) key exchange + Digital Certificate → Symmetric AES bulk encryption.',
        example: 'TLS 1.3 cuts handshake latency down to just 1 RTT (0-RTT resumption)!',
        color: 'emerald',
      },
      {
        term: 'HTTP Methods, Safety & Idempotency',
        meaning: 'Safe (read-only): GET, HEAD. Idempotent (calling N times leaves identical server state as calling once): GET, PUT, DELETE. NON-Idempotent: POST (retries create duplicate orders without an `Idempotency-Key` header).',
        example: 'PUT replaces an entire resource cleanly; PATCH applies partial updates.',
        color: 'amber',
      },
      {
        term: 'HTTP Status Codes, REST, Cookies, JWT & WebSockets',
        meaning: '2xx Success (200/201), 3xx Redirect (301/304), 4xx Client Error (400 Bad Req, 401 Unauthenticated, 403 Forbidden, 404 Not Found, 429 Rate Limit), 5xx Server (500/502 Bad Gateway/503). Cookies & JWT make stateless HTTP retain auth sessions.',
        example: 'WebSocket upgrades an HTTP GET (`101 Switching Protocols`) into persistent bidirectional TCP messaging.',
        color: 'sky',
      },
    ],
    diagramType: 'http-dns',
    diagramCaption: 'Full "Type URL in Browser" Pipeline: DNS Hierarchy → TCP + TLS 1.3 → HTTP Request / Response',
    conversionTables: [
      {
        title: 'HTTP Methods & Status Code Quick Reference Table',
        ruleSummary: 'Interviewers frequently ask exact differences between 401 vs 403, PUT vs PATCH vs POST, and TLS Asymmetric vs Symmetric.',
        tables: [
          {
            tableName: 'HTTP_METHODS_STATUS_TABLE',
            badge: 'Web & REST API',
            columns: [{ name: 'Item', keyTag: 'PK' }, { name: 'Behavior' }, { name: 'Idempotent?' }],
            rows: [
              ['GET /api/users/1', 'Reads user representation', 'Yes ✅ (Safe)'],
              ['POST /api/orders', 'Creates a NEW order each call', 'No ❌ (Needs Idempotency-Key)'],
              ['PUT /api/users/1', 'Replaces full user #1 record', 'Yes ✅'],
              ['DELETE /api/users/1', 'Removes user #1 (2nd call still absent)', 'Yes ✅'],
              ['401 vs 403', '401 = Who are you? (No valid login); 403 = Logged in, but NOT allowed!', 'Client Auth Rule'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'CDN Edge Caching & Reverse Proxies (Cloudflare / Nginx)',
      scenario: 'Static JS/images are served from nearest CDN PoPs via `Cache-Control` & `304 Not Modified` ETags while Nginx terminates TLS and load-balances `/api` traffic.',
    },
    interviewQuestions: [
      {
        q: 'Explain everything that happens when you type `https://google.com` and press Enter?',
        a: '1) Browser checks DNS cache → Recursive DNS lookup (Root → .com → Auth) gets IP. 2) TCP 3-way handshake on Port 443. 3) TLS 1.3 certificate verification + ECDHE key exchange. 4) HTTP GET sent encrypted. 5) Server/CDN responds 200 OK HTML, browser builds DOM/CSSOM/JS.',
      },
      {
        q: 'Why does HTTPS use BOTH Asymmetric and Symmetric encryption?',
        a: 'Asymmetric (RSA/ECC) solves the key-distribution trust problem without a shared secret, while Symmetric (AES-GCM) encrypts megabytes of traffic ~1000x faster.',
      },
      {
        q: 'Session Cookies vs. Stateless JWT Tokens?',
        a: 'Session IDs require server/Redis lookup (easy instant logout/revocation); JWTs carry signed claims in the token itself (zero DB hit per request, harder to revoke before expiry).',
      },
    ],
    youtubeLinks: [
      { title: 'What Happens When You Type google.com?', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=what+happens+when+you+type+url+dns+tcp+http' },
      { title: 'HTTP, HTTPS, TLS Handshake & JWT Explained', channel: 'Hussein Nasser', url: 'https://www.youtube.com/results?search_query=https+tls+handshake+explained+rest+api' },
    ],
  },
  routing: {
    definitions: [
      {
        term: 'IPv4 Classes, Private Ranges & Subnetting / CIDR (`/k`)',
        meaning: 'Classful A(/8), B(/16), C(/24) wasted huge blocks; CIDR `/k` uses arbitrary `k` Network bits and `(32-k)` Host bits → Usable Hosts = `2^(32-k) - 2` (minus Network ID and Broadcast ID). Private RFC1918 ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.',
        example: '`192.168.10.0/26` → 6 host bits → 64 IPs (0..63) → 62 usable hosts (.1 to .62)!',
        color: 'indigo',
      },
      {
        term: 'NAT / PAT (Network Address Translation) & Loopback (`127.0.0.1`)',
        meaning: 'NAT rewrites private LAN IPs (`192.168.x.x`) into 1 shared public ISP IP + unique ephemeral source port (PAT table) when leaving the router, conserving scarce IPv4 addresses and hiding internal hosts.',
        example: '`127.0.0.1` (localhost) stays inside the host OS network stack without touching Wi-Fi hardware.',
        color: 'emerald',
      },
      {
        term: 'Routing Algorithms: Distance Vector (RIP/Bellman-Ford) vs. Link State (OSPF/Dijkstra) vs. BGP',
        meaning: 'Intra-AS: RIP exchanges neighbor vectors (Bellman-Ford; Count-to-Infinity problem, slow); OSPF floods link states so every router builds the full topology and runs Dijkstra (fast convergence). Inter-AS: BGP glues autonomous ISPs using Path-Vector policies.',
        example: 'OSPF metric = inverse link bandwidth; RIP hop limit = 15 (16 = infinity).',
        color: 'amber',
      },
      {
        term: 'DHCP (DORA) & ICMP (`ping` / `traceroute` / TTL)',
        meaning: 'DHCP auto-assigns IP, Subnet Mask, Default Gateway & DNS via DORA (`Discover → Offer → Request → Ack`). IP packet TTL decrements by 1 at each router; at `TTL=0` router drops packet & sends ICMP Time Exceeded (how `traceroute` maps hops!).',
        example: 'Longest Prefix Matching selects the most specific `/28` route over `/24` or default `0.0.0.0/0`.',
        color: 'sky',
      },
    ],
    diagramType: 'routing',
    diagramCaption: 'IPv4 CIDR Bit Splitting, Home Router NAT Translation & Longest-Prefix Forwarding Table',
    conversionTables: [
      {
        title: 'CIDR Subnet Cheat Sheet & NAT Translation Table',
        ruleSummary: 'Remember the golden CIDR formula: Host Bits = `32 - prefix`, Usable Hosts = `2^(hostBits) - 2`, Subnet Step = `256 - maskOctet`.',
        tables: [
          {
            tableName: 'CIDR_SUBNET_CHEATSHEET',
            badge: 'Networking Math',
            columns: [{ name: 'CIDR Prefix', keyTag: 'PK' }, { name: 'Subnet Mask' }, { name: 'Total IPs' }, { name: 'Usable Hosts' }],
            rows: [
              ['/24', '255.255.255.0', '256', '254'],
              ['/25', '255.255.255.128', '128', '126'],
              ['/26', '255.255.255.192', '64', '62'],
              ['/28', '255.255.255.240', '16', '14'],
              ['/30 (Point-to-Point)', '255.255.255.252', '4', '2'],
            ],
          },
        ],
      },
    ],
    industryApplication: {
      title: 'AWS VPC Public vs. Private Subnets with NAT Gateway',
      scenario: 'Production microservices & RDS databases sit inside private subnets (`10.0.2.0/24`) reachable only via Load Balancers, talking outbound through a NAT Gateway.',
    },
    interviewQuestions: [
      {
        q: 'Split `192.168.1.0/24` into 4 equal subnets—what is the new CIDR and usable hosts per subnet?',
        a: '4 = 2² needs 2 extra network bits → `/26` (`255.255.255.192`), giving 4 subnets of 64 IPs (62 usable each).',
      },
      {
        q: 'How does `traceroute` discover every intermediate router hop?',
        a: 'It sends UDP/ICMP probes with `TTL=1, 2, 3...`. Each router decrementing TTL to 0 returns an ICMP Time Exceeded message revealing its IP.',
      },
      {
        q: 'Why does Internet Backbone Routing use BGP instead of OSPF?',
        a: 'OSPF requires every router to flood the entire world topology (won\'t scale globally) and ignores ISP commercial routing policies; BGP handles policy-based Inter-AS paths.',
      },
    ],
    youtubeLinks: [
      { title: 'IPv4 Subnetting & CIDR Numericals One-Shot', channel: 'Gate Smashers', url: 'https://www.youtube.com/results?search_query=gate+smashers+subnetting+cidr+ip+addressing' },
      { title: 'NAT, DHCP (DORA), OSPF & BGP Explained', channel: 'Neso Academy', url: 'https://www.youtube.com/results?search_query=neso+academy+nat+dhcp+ospf+bgp' },
    ],
  },
};

export const DSA_TEMPLATES: Record<DSADiagramType, Omit<JavaDSANoteData, 'annotatedCode' | 'customHtmlOverride'>> = {
  'big-o': {
    keywordsTable: [
      {
        keyword: 'BufferedReader',
        purpose: 'Fast buffered line reader for large 10^5+ competitive/OA inputs',
        syntax: 'BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
        trace: 'Input: "10 20" → br.readLine() → Output: "10 20" (10x faster than Scanner)',
        complexity: 'O(1) buffered',
      },
      {
        keyword: 'StringTokenizer',
        purpose: 'Splits input lines by whitespace without heavy regex allocation',
        syntax: 'StringTokenizer st = new StringTokenizer(br.readLine());',
        trace: 'Input: "10 20" → st.nextToken() twice → Output: "10", then "20"',
        complexity: 'O(L) line',
      },
      {
        keyword: 'long (64-bit)',
        purpose: 'Prevents 32-bit int overflow in prefix sums, products & binary search bounds',
        syntax: 'long prod = (long) a * b;',
        trace: 'Input: a=100000, b=100000 → (long)a*b → Output: 10000000000L (int alone overflows!)',
        complexity: 'O(1)',
      },
      {
        keyword: 'Modulo Arithmetic',
        purpose: 'Keeps huge combinatorics/DP answers under 10^9 + 7 safely',
        syntax: 'int MOD = 1_000_000_007; long res = (a + b) % MOD;',
        trace: 'Input: a=1e9, b=10 → (a + b) % MOD → Output: 3',
        complexity: 'O(1)',
      },
      {
        keyword: 'Scanner (nextInt / nextLine)',
        purpose: 'Convenient standard input reader (watch newline trap after nextInt!)',
        syntax: 'int n = sc.nextInt(); sc.nextLine(); String s = sc.nextLine();',
        trace: 'Input: "5\\nHello" → clear "\\n" with sc.nextLine() → s = "Hello"',
        complexity: 'O(L)',
      },
    ],
    pitfalls: [
      'Multiplying two ints near 10^5 overflows int (max ~2.14e9) BEFORE assigning to long—always cast `(long) a * b`!',
      'Using `System.out.println` inside a 10^5 loop causes TLE; accumulate output in `StringBuilder` and print once.',
    ],
    diagramType: 'big-o',
    diagramCaption: 'Big-O Growth Curves: O(1) < O(log N) < O(N) < O(N log N) < O(N²) < O(2^N)',
    youtubeLinks: [
      { title: 'Time & Space Complexity Complete Guide', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+time+space+complexity+java' },
      { title: 'Big-O & Java Fast I/O Essentials', channel: 'Kunal Kushwaha', url: 'https://www.youtube.com/results?search_query=kunal+kushwaha+time+space+complexity+java' },
    ],
  },
  'arraylist-resize': {
    keywordsTable: [
      // String Methods (All 16 Core Methods)
      {
        keyword: 'String.charAt(i) & length()',
        purpose: 'Reads char at index i and total char count of immutable String',
        syntax: 'int len = s.length(); char ch = s.charAt(1);',
        trace: 's="Java" → s.length()=4, s.charAt(1)=\'a\'',
        complexity: 'O(1)',
      },
      {
        keyword: 'String.substring(start, end)',
        purpose: 'Extracts slice from start (inclusive) to end (exclusive)',
        syntax: 'String sub = s.substring(1, 4);',
        trace: 's="Coding" → s.substring(1, 4) → Output: "odi"',
        complexity: 'O(K) slice',
      },
      {
        keyword: 'equals() / equalsIgnoreCase() / compareTo()',
        purpose: 'Content equality check & lexicographical comparison (NEVER use == on Strings!)',
        syntax: 's1.equals(s2); s1.equalsIgnoreCase("ABC"); s1.compareTo(s2);',
        trace: '"abc".equals("abc") → true; "abc".compareTo("abd") → -1',
        complexity: 'O(N)',
      },
      {
        keyword: 'contains() / indexOf() / lastIndexOf()',
        purpose: 'Checks substring presence and finds first or last matching index (-1 if absent)',
        syntax: 's.contains("av"); s.indexOf(\'a\'); s.lastIndexOf(\'a\');',
        trace: 's="banana" → indexOf(\'a\')=1, lastIndexOf(\'a\')=5, contains("nan")=true',
        complexity: 'O(N * M)',
      },
      {
        keyword: 'startsWith() / endsWith()',
        purpose: 'Checks exact prefix or suffix match cleanly',
        syntax: 's.startsWith("pre"); s.endsWith(".java");',
        trace: '"Main.java".endsWith(".java") → true',
        complexity: 'O(P) prefix/suffix',
      },
      {
        keyword: 'toLowerCase() / toUpperCase() / trim()',
        purpose: 'Case normalization and stripping leading/trailing whitespace',
        syntax: 'String clean = raw.trim().toLowerCase();',
        trace: 'raw="  Hello  " → trim().toLowerCase() → Output: "hello"',
        complexity: 'O(N)',
      },
      {
        keyword: 'replace() / split() / toCharArray()',
        purpose: 'Character/substring replacement, tokenizing into String[], and converting to mutable char[]',
        syntax: 's.replace(\'a\',\'x\'); String[] w = s.split(" "); char[] c = s.toCharArray();',
        trace: '"a b c".split(" ") → ["a","b","c"]; "hi".toCharArray() → [\'h\',\'i\']',
        complexity: 'O(N)',
      },
      {
        keyword: 'String.valueOf() & Integer.parseInt()',
        purpose: 'Converts primitives/int to String and String digits back to primitive int',
        syntax: 'String s = String.valueOf(42); int n = Integer.parseInt("42");',
        trace: '42 → "42" → 42 + 8 → Output: 50',
        complexity: 'O(Digits)',
      },
      // StringBuilder (All 7 Core Methods)
      {
        keyword: 'StringBuilder (append, insert, reverse)',
        purpose: 'Mutable buffer avoiding O(N²) String copying inside loops',
        syntax: 'StringBuilder sb = new StringBuilder("hi"); sb.append("!"); sb.insert(2, "ya"); sb.reverse();',
        trace: '"hi" → append("!")="hi!" → insert(2,"ya")="hiya!" → reverse() → "!ayih"',
        complexity: 'O(1) append, O(N) rev/insert',
      },
      {
        keyword: 'StringBuilder (setCharAt, deleteCharAt, delete, toString)',
        purpose: 'In-place char edit, single/range removal (critical for Backtracking!) & final String export',
        syntax: 'sb.setCharAt(0, \'A\'); sb.deleteCharAt(sb.length()-1); sb.delete(0, 2); String res = sb.toString();',
        trace: 'sb="abcd" → setCharAt(0,\'X\')="Xbcd" → deleteCharAt(3)="Xbc" → toString()="Xbc"',
        complexity: 'O(1) end delete, O(N) mid',
      },
      // ArrayList
      {
        keyword: 'ArrayList<T> (add, get, set, remove, size, contains, indexOf, clear)',
        purpose: 'Resizable dynamic array growing 1.5x when full (fast random access)',
        syntax: 'List<Integer> a = new ArrayList<>(); a.add(10); a.add(0,5); a.set(1,9); a.remove(0);',
        trace: 'add(10)→[10]; add(0,5)→[5,10]; get(1)=10; set(1,9)→[5,9]; remove(0)→[9]; size()=1',
        complexity: 'O(1) get/amort add, O(N) mid insert/remove',
      },
      {
        keyword: 'Collections.sort(list)',
        purpose: 'Sorts ArrayList in-place ascending (or pass Comparator.reverseOrder())',
        syntax: 'Collections.sort(list);',
        trace: '[30, 10, 20] → Collections.sort(list) → [10, 20, 30]',
        complexity: 'O(N log N)',
      },
      // LinkedList
      {
        keyword: 'LinkedList<T> (addFirst/Last, removeFirst/Last, peek/poll)',
        purpose: 'Doubly-linked list giving O(1) Deque head/tail insertions & removals',
        syntax: 'LinkedList<Integer> ll = new LinkedList<>(); ll.addFirst(1); ll.addLast(2); ll.peekFirst(); ll.pollFirst();',
        trace: 'addFirst(1)→[1]; addLast(2)→[1,2]; peekFirst()→1; pollFirst()→1 (list=[2]); size()=1',
        complexity: 'O(1) both ends, O(N) get(i)',
      },
    ],
    pitfalls: [
      'Never compare Strings with `==` (compares memory addresses); ALWAYS use `s1.equals(s2)`!',
      '`list.remove(1)` removes INDEX 1, whereas `list.remove(Integer.valueOf(1))` removes VALUE 1!',
      'Concatenating Strings with `res += ch` inside a loop takes O(N²) time; always use `StringBuilder`!',
    ],
    diagramType: 'arraylist-resize',
    diagramCaption: 'Immutable String Pool vs. Mutable StringBuilder vs. ArrayList 1.5x Dynamic Array Copy',
    youtubeLinks: [
      { title: 'Java Strings & StringBuilder Complete One-Shot', channel: 'Kunal Kushwaha', url: 'https://www.youtube.com/results?search_query=kunal+kushwaha+strings+stringbuilder+java' },
      { title: 'Java Collections (ArrayList & LinkedList) Tutorial', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=java+collections+framework+striver+arraylist' },
    ],
  },
  'hashmap-buckets': {
    keywordsTable: [
      // Set Family
      {
        keyword: 'HashSet<T> & LinkedHashSet<T>',
        purpose: 'Unique elements only: HashSet is unordered O(1); LinkedHashSet keeps exact insertion order',
        syntax: 'Set<Integer> s = new HashSet<>(); boolean added = s.add(10); s.contains(10); s.remove(10);',
        trace: 'add(10)→true; add(10)→false (duplicate!); contains(10)→true; size()→1',
        complexity: 'O(1) avg',
      },
      {
        keyword: 'TreeSet<T> (first, last, floor, ceiling)',
        purpose: 'Self-balancing Red-Black BST storing unique elements in sorted order with range queries',
        syntax: 'TreeSet<Integer> ts = new TreeSet<>(List.of(10, 20, 30)); ts.floor(25); ts.ceiling(25);',
        trace: 'ts=[10,20,30] → first()=10, last()=30, floor(25)=20 (<=25), ceiling(25)=30 (>=25)',
        complexity: 'O(log N)',
      },
      // ArrayDeque
      {
        keyword: 'ArrayDeque<T> (Stack & Queue)',
        purpose: 'Fast array-backed Stack (push/pop/peek) AND Queue (offerLast/pollFirst/peekFirst)',
        syntax: 'Deque<Integer> dq = new ArrayDeque<>(); dq.push(1); dq.offerLast(2); dq.pollFirst();',
        trace: 'push(5)→[5]; push(9)→[9,5]; peek()=9; pop()→9; offerLast(3)→[5,3]; pollFirst()→5',
        complexity: 'O(1) amortized',
      },
      // PriorityQueue
      {
        keyword: 'PriorityQueue<T> (Min-Heap & Max-Heap)',
        purpose: 'Min-Heap by default; pass Comparator.reverseOrder() for Max-Heap (Top-K & Dijkstra)',
        syntax: 'PriorityQueue<Integer> minH = new PriorityQueue<>(); PriorityQueue<Integer> maxH = new PriorityQueue<>(Comparator.reverseOrder());',
        trace: 'minH.offer(30); minH.offer(10); minH.offer(20); peek()→10; poll()→10 (next poll→20)',
        complexity: 'O(log N) offer/poll, O(1) peek',
      },
      // Map Family
      {
        keyword: 'HashMap<K,V> (put, get, getOrDefault, containsKey, remove)',
        purpose: 'Key→Value hash table (Java 8+ converts bucket >8 nodes into Red-Black Tree)',
        syntax: 'map.put(k, map.getOrDefault(k, 0) + 1); map.containsKey(k); map.remove(k);',
        trace: 'Input: ["a","b","a"] → map becomes {a=2, b=1}; getOrDefault("c",0)→0',
        complexity: 'O(1) avg, O(log N) collision worst',
      },
      {
        keyword: 'HashMap (computeIfAbsent, keySet, entrySet)',
        purpose: 'Clean adjacency-list / grouping initialization & full key-value iteration',
        syntax: 'adj.computeIfAbsent(u, k -> new ArrayList<>()).add(v); for (var e : map.entrySet()) ...',
        trace: 'computeIfAbsent(0) creates [] then adds 1 → {0: [1]} in 1 line!',
        complexity: 'O(1) avg, O(N) iterate',
      },
      {
        keyword: 'LinkedHashMap<K,V> & TreeMap<K,V>',
        purpose: 'LinkedHashMap preserves insertion/access order (LRU Cache); TreeMap keeps keys sorted (floorKey/ceilingKey)',
        syntax: 'new LinkedHashMap<>(cap, 0.75f, true); TreeMap<Integer,String> tm = new TreeMap<>(); tm.floorKey(15);',
        trace: 'tm={10:"A", 20:"B"} → tm.floorKey(15)→10, tm.ceilingKey(15)→20',
        complexity: 'LinkedHashMap O(1), TreeMap O(log N)',
      },
      // Utilities
      {
        keyword: 'Arrays & Collections Utilities',
        purpose: 'Built-in sorting, filling, slicing, reversing, and binary search helpers',
        syntax: 'Arrays.sort(arr); Arrays.fill(dp, -1); Arrays.copyOfRange(a, 0, 2); Collections.reverse(list); Collections.binarySearch(list, x);',
        trace: 'arr=[3,1,2] → Arrays.sort(arr)→[1,2,3]; copyOfRange(arr,0,2)→[1,2]',
        complexity: 'sort O(N log N), fill O(N), binarySearch O(log N)',
      },
    ],
    pitfalls: [
      'NEVER modify a HashMap or HashSet inside a for-each loop (`ConcurrentModificationException`); use `Iterator.remove()`.',
      '`PriorityQueue` iterator order is NOT sorted—only repeated `poll()` gives sorted elements!',
      'Custom classes stored as HashMap/HashSet keys MUST override BOTH `equals()` and `hashCode()`.',
    ],
    diagramType: 'hashmap-buckets',
    diagramCaption: 'Java 8+ HashMap Bucket Array (`hash & (n-1)`), Linked Chaining & Treeify Red-Black Conversion (Threshold=8)',
    youtubeLinks: [
      { title: 'Java Collections Framework Complete One-Shot', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+java+collections+framework+one+shot' },
      { title: 'HashMap Internal Working & PriorityQueue', channel: 'Abdul Bari / Engineering Digest', url: 'https://www.youtube.com/results?search_query=hashmap+internal+working+java+interview' },
    ],
  },
  'recursion-stack': {
    keywordsTable: [
      {
        keyword: 'Base Case (if / return)',
        purpose: 'Stopping condition preventing infinite recursion & StackOverflowError',
        syntax: 'if (idx == nums.length) { res.add(new ArrayList<>(curr)); return; }',
        trace: 'idx=3, nums.length=3 → Base hit → Snapshot added & pops stack frame!',
        complexity: 'O(1)',
      },
      {
        keyword: 'Winding vs. Unwinding',
        purpose: 'Code BEFORE recursive call executes going down (push); code AFTER runs coming back up (pop)',
        syntax: 'print(n); solve(n - 1); print(n);',
        trace: 'solve(3) → prints "3 2 1" going down, then "1 2 3" coming back up!',
        complexity: 'O(Depth) stack',
      },
      {
        keyword: 'Deep Copy Snapshot',
        purpose: 'Copies mutable list BEFORE saving so future backtrack edits don\'t erase it',
        syntax: 'res.add(new ArrayList<>(curr));',
        trace: 'curr=[1,2] → snapshot stores [1,2]; later curr.remove() leaves res intact!',
        complexity: 'O(K) copy',
      },
      {
        keyword: 'Backtrack Undo (Unchoose)',
        purpose: 'Reverses state mutation after exploring a branch (pick → explore → unpick)',
        syntax: 'curr.add(x); dfs(i + 1); curr.remove(curr.size() - 1);',
        trace: 'curr=[1] → try 2 → curr=[1,2] → return → pop 2 → curr=[1] clean for next branch',
        complexity: 'O(1)',
      },
    ],
    pitfalls: [
      'Doing `res.add(curr)` instead of `res.add(new ArrayList<>(curr))` stores references to an empty list `[]` at the end!',
      'Forgetting `vis[r][c] = false` during backtracking blocks valid alternative paths.',
    ],
    diagramType: 'recursion-stack',
    diagramCaption: 'JVM Call Stack Push (Winding) & Pop (Unwinding) + Backtracking Choose-Explore-Unchoose Tree',
    youtubeLinks: [
      { title: 'Recursion & Backtracking Playlist', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+recursion+backtracking+playlist' },
      { title: 'Recursion Pattern Mastery in Java', channel: 'Kunal Kushwaha', url: 'https://www.youtube.com/results?search_query=kunal+kushwaha+recursion+backtracking+java' },
    ],
  },
  'sliding-window': {
    keywordsTable: [
      {
        keyword: 'Two Pointers (l, r)',
        purpose: 'Expands `r` to include elements and shrinks `l` monotonically when constraint breaks',
        syntax: 'for (int r = 0; r < n; r++) { sum += a[r]; while (sum > k) sum -= a[l++]; }',
        trace: 'a=[2,1,5,1], k=6 → [2,1] sum=3 → [2,1,5] sum=8>6 → shrink → [1,5] len=2!',
        complexity: 'O(N) amortized',
      },
      {
        keyword: 'Prefix Sum Array',
        purpose: 'Precomputes cumulative sums for O(1) arbitrary subarray sum `[l..r]` queries',
        syntax: 'pref[i + 1] = pref[i] + a[i]; int rangeSum = pref[r + 1] - pref[l];',
        trace: 'a=[3,1,4] → pref=[0,3,4,8] → sum(1..2) = pref[3]-pref[1] = 8-3 = 5',
        complexity: 'O(N) build, O(1) query',
      },
      {
        keyword: 'Kadane\'s Algorithm',
        purpose: 'Finds Maximum Subarray Sum (including negatives) in 1 linear pass',
        syntax: 'curr = Math.max(x, curr + x); best = Math.max(best, curr);',
        trace: 'a=[-2,1,-3,4,-1,2,1] → resets at 4 → peak subarray [4,-1,2,1] = 6',
        complexity: 'O(N) time, O(1) space',
      },
      {
        keyword: 'Dutch National Flag (3-Way)',
        purpose: 'Sorts 0s, 1s, 2s in 1 pass using `(low, mid, high)` pointers',
        syntax: 'if (a[mid]==0) swap(a,low++,mid++); else if (a[mid]==1) mid++; else swap(a,mid,high--);',
        trace: '[2,0,1] → swap(2,1)→[1,0,2] → mid++ → ... → Output: [0,1,2]',
        complexity: 'O(N) time, O(1) space',
      },
    ],
    pitfalls: [
      'Pure Sliding Window fails on NEGATIVE numbers for Subarray Sum = K; use `Prefix Sum + HashMap` instead!',
      'Watch off-by-one window length: always `r - l + 1`.',
    ],
    diagramType: 'sliding-window',
    diagramCaption: 'Two Pointers & Sliding Window [L .. R] Monotonic Expansion and Shrinkage',
    youtubeLinks: [
      { title: 'Sliding Window & Two Pointers Playlist', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+sliding+window+two+pointer' },
      { title: 'Sliding Window Patterns Explained', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+sliding+window+two+pointers' },
    ],
  },
  'binary-search': {
    keywordsTable: [
      {
        keyword: 'Overflow-Safe Mid',
        purpose: 'Prevents integer overflow when `low + high > Integer.MAX_VALUE`',
        syntax: 'int mid = low + (high - low) / 2;',
        trace: 'low=2e9, high=2.1e9 → (low+high)/2 overflows, `low+(high-low)/2` = 2.05e9 ✅',
        complexity: 'O(1)',
      },
      {
        keyword: 'Lower Bound & Upper Bound',
        purpose: 'Finds first index `>= target` (Lower) or strictly `> target` (Upper) in sorted arrays',
        syntax: 'if (a[mid] >= target) { ans = mid; hi = mid - 1; } else lo = mid + 1;',
        trace: 'a=[1,2,2,5], target=2 → LowerBound=1, UpperBound=3 (count = 3-1 = 2)',
        complexity: 'O(log N)',
      },
      {
        keyword: 'Binary Search on Answer',
        purpose: 'Binary searches monotonic feasibility predicate `check(mid)` (Koko Bananas, Aggressive Cows)',
        syntax: 'if (canFinish(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;',
        trace: 'speed 1..11 → canFinish(4)=true → saves ans=4 and searches left [1..3] for smaller!',
        complexity: 'O(N log Range)',
      },
      {
        keyword: 'Safe Comparator Sort',
        purpose: 'Sorts 2D intervals without subtraction overflow bugs',
        syntax: 'Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));',
        trace: '[[5,7],[1,3]] → sorted to [[1,3],[5,7]] safely even at MIN_VALUE',
        complexity: 'O(N log N)',
      },
    ],
    pitfalls: [
      'Using `(a, b) -> a[0] - b[0]` in Comparators overflows near `Integer.MIN_VALUE`; always use `Integer.compare(a[0], b[0])`!',
      'Verify boundary contraction (`lo = mid + 1` or `hi = mid - 1`) so binary search never hangs in an infinite loop.',
    ],
    diagramType: 'binary-search',
    diagramCaption: 'Binary Search Space Halving (low, mid, high) & Monotonic Answer Predicate Boundary',
    youtubeLinks: [
      { title: 'Binary Search Full Playlist (BS on 1D, 2D & Answers)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+binary+search+playlist' },
      { title: 'Binary Search Mastery in Java', channel: 'Kunal Kushwaha', url: 'https://www.youtube.com/results?search_query=kunal+kushwaha+binary+search+java' },
    ],
  },
  'linked-list': {
    keywordsTable: [
      {
        keyword: 'Dummy Sentinel Node',
        purpose: 'Eliminates special null-head edge cases when deleting or merging list heads',
        syntax: 'ListNode dummy = new ListNode(0); dummy.next = head; return dummy.next;',
        trace: 'Remove val=1 from [1→2] → dummy→2 without crashing on head!',
        complexity: 'O(1) space',
      },
      {
        keyword: 'Slow & Fast Pointers (Floyd)',
        purpose: 'Finds exact middle or detects cycle + cycle entry point in O(1) space',
        syntax: 'while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }',
        trace: '[1→2→3→4→5] → slow stops at 3 when fast reaches 5',
        complexity: 'O(N) time, O(1) space',
      },
      {
        keyword: 'Iterative Reverse Rewiring',
        purpose: 'Saves `next`, reverses `curr.next = prev`, and advances both pointers',
        syntax: 'ListNode nxt = cur.next; cur.next = prev; prev = cur; cur = nxt;',
        trace: '[1→2→3] → null←1←2←3 → returns prev=3',
        complexity: 'O(N) time, O(1) space',
      },
      {
        keyword: 'LRU Cache (HashMap + DLL)',
        purpose: 'Combines O(1) map lookup with O(1) doubly-linked node moveToFront & evictTail',
        syntax: 'Node node = map.get(key); remove(node); insertAfterHead(node);',
        trace: 'get(2) promotes node(2) right after head in O(1)!',
        complexity: 'O(1) get & put',
      },
    ],
    pitfalls: [
      'Always check `fast != null && fast.next != null` BEFORE accessing `fast.next.next` to avoid `NullPointerException`!',
      'Update `next` pointers BEFORE overwriting `cur.next = prev` or you lose the rest of the list.',
    ],
    diagramType: 'linked-list',
    diagramCaption: 'In-Place Linked List Pointer Rewiring (prev ← curr, next) & Slow/Fast Floyd Cycle Detection',
    youtubeLinks: [
      { title: 'Linked List Playlist (Reverse, Floyd, LRU)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+linked+list+playlist+java' },
      { title: 'Linked List Interview Problems', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+linked+list+lru+cache' },
    ],
  },
  'monotonic-stack': {
    keywordsTable: [
      {
        keyword: 'ArrayDeque as Stack',
        purpose: 'Single-threaded fast array stack replacing legacy synchronized Stack',
        syntax: 'Deque<Integer> st = new ArrayDeque<>(); st.push(i); st.peek(); st.pop();',
        trace: 'push(0) → push(2) → peek()=2 → pop()=2 (returns top)',
        complexity: 'O(1) amortized',
      },
      {
        keyword: 'Next Greater Element Monotonic Stack',
        purpose: 'Pops smaller indices whenever a taller bar `arr[i]` resolves their answer',
        syntax: 'while (!st.isEmpty() && a[st.peek()] < a[i]) nge[st.pop()] = a[i]; st.push(i);',
        trace: 'a=[2,1,5] → push 0(2), 1(1) → at 5: pop 1→5, pop 0→5 → Output: [5,5,-1]',
        complexity: 'O(N) total (each pushed/popped <= 1x)',
      },
      {
        keyword: 'Largest Rectangle Histogram',
        purpose: 'Maintains monotonic increasing heights; pops compute `width = i - st.peek() - 1`',
        syntax: 'int h = heights[st.pop()]; int w = st.isEmpty() ? i : i - st.peek() - 1;',
        trace: 'heights=[2,1,5,6] → pops 6(w=1), 5(w=2 → area=10)!',
        complexity: 'O(N)',
      },
      {
        keyword: 'Sliding Window Maximum Deque',
        purpose: 'Prunes stale indices `< i-k+1` at front and smaller values at back',
        syntax: 'if (dq.peekFirst() <= i - k) dq.pollFirst(); while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();',
        trace: 'a=[1,3,-1,-3], k=3 → max at i=2 is a[dq.peekFirst()] = 3',
        complexity: 'O(N) total',
      },
    ],
    pitfalls: [
      'Always push INDICES (not values) onto Monotonic Stacks/Deques when distances, widths, or window expiry matter!',
      'Prefer `ArrayDeque` over `java.util.Stack` (Stack inherits synchronized Vector locks).',
    ],
    diagramType: 'monotonic-stack',
    diagramCaption: 'Monotonic Decreasing Stack & Sliding Window Deque Index Pruning',
    youtubeLinks: [
      { title: 'Monotonic Stack & Queue Playlist (NGE, Histogram)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+stack+queue+monotonic+histogram' },
      { title: 'Monotonic Stack Problems Explained', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+monotonic+stack+largest+rectangle' },
    ],
  },
  'heap-tree': {
    keywordsTable: [
      {
        keyword: 'Min-Heap & Max-Heap PriorityQueue',
        purpose: 'Maintains top-K smallest/largest or earliest-finishing elements dynamically',
        syntax: 'PriorityQueue<Integer> maxH = new PriorityQueue<>((a, b) -> Integer.compare(b, a));',
        trace: 'Stream [4,9,2] in K=2 Min-Heap → evicts 2 → Min-Heap top = 2nd largest (4)!',
        complexity: 'O(N log K)',
      },
      {
        keyword: 'Two Heaps (Streaming Median)',
        purpose: 'Max-Heap stores smaller left half; Min-Heap stores larger right half balanced within 1',
        syntax: 'leftMax.offer(x); rightMin.offer(leftMax.poll()); if (rightMin.size() > leftMax.size()) ...',
        trace: 'Stream [1,5,2] → left=[2,1], right=[5] → Median = leftMax.peek() = 2!',
        complexity: 'O(log N) add, O(1) median',
      },
      {
        keyword: 'Bitwise Single-Bit Tricks',
        purpose: 'Check bit k `(n>>k)&1`, set bit `n|(1<<k)`, clear lowest set bit `n&(n-1)`',
        syntax: 'while (n != 0) { n &= (n - 1); count++; }',
        trace: 'n=12 (1100₂) → 1100 & 1011 = 1000 → 1000 & 0111 = 0 → set bits = 2',
        complexity: 'O(set bits)',
      },
      {
        keyword: 'XOR Cancellation Property',
        purpose: '`a ^ a = 0` and `a ^ 0 = a` cancels paired elements in O(1) space',
        syntax: 'int xor = 0; for (int x : nums) xor ^= x;',
        trace: '[4,1,2,1,2] → 4^(1^1)^(2^2) = 4!',
        complexity: 'O(N) time, O(1) space',
      },
    ],
    pitfalls: [
      'Iterating a `PriorityQueue` with `for (int x : pq)` prints raw heap array order—NOT sorted order!',
      'Bitwise shift operators have LOWER precedence than `+` or `-`; ALWAYS wrap `(1 << k)` in parentheses!',
    ],
    diagramType: 'heap-tree',
    diagramCaption: 'Binary Min-Heap Array Mapping (parent=(i-1)/2, children=2i+1, 2i+2) & Heapify',
    youtubeLinks: [
      { title: 'Heaps & PriorityQueue Complete Playlist', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+heap+priority+queue+java' },
      { title: 'Bit Manipulation Complete Guide', channel: 'Abdul Bari / Striver', url: 'https://www.youtube.com/results?search_query=striver+bit+manipulation+playlist' },
    ],
  },
  'binary-tree': {
    keywordsTable: [
      {
        keyword: 'Postorder Bottom-Up DFS',
        purpose: 'Computes left & right subtree results before combining at root (Height, Diameter, LCA)',
        syntax: 'int lh = height(node.left); int rh = height(node.right); return 1 + Math.max(lh, rh);',
        trace: 'Leaf returns 1; Parent with lh=2, rh=1 updates diam=max(d, 2+1) & returns 3',
        complexity: 'O(N) time, O(H) stack',
      },
      {
        keyword: 'BFS Level-Order Queue Snapshot',
        purpose: 'Fixes `int sz = q.size()` at start of each while-iteration to group one level cleanly',
        syntax: 'int sz = q.size(); for (int i = 0; i < sz; i++) { TreeNode cur = q.poll(); ... }',
        trace: 'Level 0 sz=1 ([3]) → enqueues 9,20 → Level 1 sz=2 ([9,20])',
        complexity: 'O(N) time & width',
      },
      {
        keyword: 'Morris O(1)-Space Inorder',
        purpose: 'Threads predecessor.right temporarily back to curr to traverse without recursion stack',
        syntax: 'pred.right = curr; curr = curr.left;',
        trace: 'Visits tree Inorder using O(1) extra memory (restores null links cleanly!)',
        complexity: 'O(N) time, O(1) space',
      },
      {
        keyword: 'BST Range Validation `(min, max)`',
        purpose: 'Passes strict Long bounds down the tree so deep grandchildren obey ancestor constraints',
        syntax: 'return isValid(n.left, min, n.val) && isValid(n.right, n.val, max);',
        trace: 'Node(4) inside right subtree of Root(5) fails `(5, +INF)` even if < its parent(6)!',
        complexity: 'O(N)',
      },
    ],
    pitfalls: [
      'Validating a BST by checking only `node.left.val < node.val < node.right.val` FAILS on deep nodes—pass `(min, max)` `long` bounds!',
      'Reset or pass `int[] maxSum = {Integer.MIN_VALUE}` rather than `0` when all tree node values can be negative.',
    ],
    diagramType: 'binary-tree',
    diagramCaption: 'Binary Tree DFS (Pre/In/Postorder) vs. Level-Order BFS Queue & BST Bounds',
    youtubeLinks: [
      { title: 'Binary Trees & BST Complete 50-Video Series', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+binary+tree+bst+playlist' },
      { title: 'Trees & BST Core Patterns', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+trees+playlist' },
    ],
  },
  trie: {
    keywordsTable: [
      {
        keyword: 'Prefix Trie (`TrieNode[26]`)',
        purpose: 'Shares common string prefixes in O(L) insert/search without hash collisions',
        syntax: 'if (node.links[c - \'a\'] == null) node.links[c - \'a\'] = new TrieNode();',
        trace: 'insert("apple"), insert("app") → shares a→p→p nodes, marks isEnd at p & e!',
        complexity: 'O(L) word len',
      },
      {
        keyword: 'Bitwise XOR Trie (31-bit)',
        purpose: 'Inserts MSB→LSB bits and walks opposite bit `(1 - bit)` to maximize XOR',
        syntax: 'int bit = (num >> i) & 1; if (cur.links[1 - bit] != null) { maxXor |= (1 << i); }',
        trace: 'num=5 (0101₂) seeks 1010₂ path → finds max XOR partner in 32 steps!',
        complexity: 'O(32 * N)',
      },
      {
        keyword: 'DSU Find + Path Compression',
        purpose: 'Flattens parent pointers directly to root representative during find()',
        syntax: 'int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }',
        trace: '0→1→2→3 → find(0) sets parent[0]=3, parent[1]=3, parent[2]=3 in 1 walk!',
        complexity: 'O(α(N)) ≈ O(1)',
      },
      {
        keyword: 'Kruskal MST (Edge Sort + DSU)',
        purpose: 'Sorts edges by ascending weight and unions components if `find(u) != find(v)`',
        syntax: 'if (dsu.union(u, v)) mstWeight += w;',
        trace: 'Picks smallest non-cycle edges until V-1 edges connect all vertices',
        complexity: 'O(E log E)',
      },
    ],
    pitfalls: [
      'Forgetting `parent[x] = find(parent[x])` turns DSU from O(1) amortized into O(N) chain traversal!',
      'Using `TrieNode[26]` crashes on uppercase or symbols; check character range or use `HashMap<Character, TrieNode>`.',
    ],
    diagramType: 'trie',
    diagramCaption: 'Prefix Trie Shared Paths & Disjoint Set Union (DSU) Path Compression',
    youtubeLinks: [
      { title: 'Trie Complete Series (Prefix & Bitwise XOR)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+trie+playlist' },
      { title: 'Disjoint Set Union (Union by Rank & Path Compression)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+disjoint+set+union+kruskal' },
    ],
  },
  'graph-bfs-dfs': {
    keywordsTable: [
      {
        keyword: 'Adjacency List Representation',
        purpose: 'Stores only existing edges for each vertex (far lighter than V×V Matrix)',
        syntax: 'List<List<Integer>> adj = new ArrayList<>(); adj.get(u).add(v);',
        trace: 'Edge 0–1 → adj[0]=[1], adj[1]=[0] for undirected graphs',
        complexity: 'O(V + E) space',
      },
      {
        keyword: '4-Directional Grid DFS/BFS',
        purpose: 'Uses static `dr/dc` delta arrays instead of 4 duplicated recursive calls',
        syntax: 'int[] dr = {-1,1,0,0}, dc = {0,0,-1,1}; for (int d=0; d<4; d++) ...',
        trace: '(r=1,c=1) explores (0,1), (2,1), (1,0), (1,2) cleanly in 1 loop',
        complexity: 'O(R * C)',
      },
      {
        keyword: 'Kahn\'s Algorithm (Topo Sort BFS)',
        purpose: 'Maintains `indegree[]`; nodes hitting 0 enter queue (remaining nodes < V ⇒ Cycle!)',
        syntax: 'for (int nxt : adj.get(u)) if (--indegree[nxt] == 0) q.offer(nxt);',
        trace: 'Course 0→1 → indegree[1] drops 1→0 → 1 pushed after 0 finishes!',
        complexity: 'O(V + E)',
      },
      {
        keyword: 'Bipartite 2-Coloring Check',
        purpose: 'Assigns alternating colors 0/1; finding neighbor with same color proves odd cycle',
        syntax: 'if (color[v] == -1) { color[v] = 1 - color[u]; q.offer(v); } else if (color[v] == color[u]) return false;',
        trace: 'Triangle 0-1-2: 0(R)→1(B)→2(R) sees edge 2-0 both R → Not Bipartite!',
        complexity: 'O(V + E)',
      },
    ],
    pitfalls: [
      'Always mark `vis[nei] = true` WHEN PUSHING to the BFS Queue (not after polling) to prevent exponential duplicate pushes!',
      'Directed cycle detection requires TWO states (`vis` + `pathVis`), whereas undirected needs only `(node, parent)`.',
    ],
    diagramType: 'graph-bfs-dfs',
    diagramCaption: 'Graph Adjacency List, BFS Level Wavefront vs. DFS Recursion & Cycle Detection',
    youtubeLinks: [
      { title: 'Graphs Series (BFS, DFS, Topo, Cycle, Bridges)', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+graph+series+playlist' },
      { title: 'Graphs & Topological Sort Patterns', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+graphs+bfs+dfs+topological' },
    ],
  },
  dijkstra: {
    keywordsTable: [
      {
        keyword: 'Dijkstra Min-Heap (`int[]{dist, node}`)',
        purpose: 'Greedily expands nearest unfinalized node for non-negative weighted graphs',
        syntax: 'PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));',
        trace: '0→1(4), 0→2(1), 2→1(2) → pops (1, node 2), relaxes dist[1] from 4 down to 3!',
        complexity: 'O((V + E) log V)',
      },
      {
        keyword: 'Stale Heap Entry Skip',
        purpose: 'Ignores outdated tuples whose stored cost exceeds already-improved `dist[u]`',
        syntax: 'if (d > dist[u]) continue;',
        trace: 'Old entry (4, node 1) skipped immediately since dist[1] is already 3!',
        complexity: 'O(1)',
      },
      {
        keyword: 'Bellman-Ford (V-1 Edge Relaxations)',
        purpose: 'Handles negative weights; an extra V-th relaxation proving improvement detects negative cycle',
        syntax: 'for (int i = 0; i < V - 1; i++) for (int[] e : edges) if (dist[u] + w < dist[v]) ...',
        trace: 'Each pass guarantees shortest paths using at most `i+1` edges converge!',
        complexity: 'O(V * E)',
      },
      {
        keyword: 'Floyd-Warshall All-Pairs Shortest Path',
        purpose: 'Tries every intermediate hub `k` (`k` MUST be the outermost loop!)',
        syntax: 'for (int k=0; k<V; k++) for (int i=0; i<V; i++) for (int j=0; j<V; j++) d[i][j]=Math.min(d[i][j], d[i][k]+d[k][j]);',
        trace: 'Detects negative cycle cleanly if `d[i][i] < 0` after all k!',
        complexity: 'O(V³)',
      },
    ],
    pitfalls: [
      'Dijkstra FAILS on negative-weight edges because greedy finalized distances become invalid!',
      'In Floyd-Warshall, `k` MUST be the outermost loop (putting `k` innermost computes wrong paths)!',
    ],
    diagramType: 'dijkstra',
    diagramCaption: 'Dijkstra Min-Heap Edge Relaxation vs. Bellman-Ford & Floyd-Warshall All-Pairs',
    youtubeLinks: [
      { title: 'Dijkstra, Bellman-Ford & Floyd-Warshall Explained', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+dijkstra+bellman+ford+floyd+warshall' },
      { title: 'Shortest Path Algorithms Intuition', channel: 'Abdul Bari', url: 'https://www.youtube.com/results?search_query=abdul+bari+dijkstra+bellman+ford+floyd+warshall' },
    ],
  },
  'dp-table': {
    keywordsTable: [
      {
        keyword: 'Top-Down Memoization (`dp[][]`)',
        purpose: 'Caches overlapping recursive subproblems initialized to `-1` (never `0` if 0 is valid!)',
        syntax: 'if (dp[i][w] != -1) return dp[i][w]; return dp[i][w] = Math.max(take, skip);',
        trace: 'fib(5) reuses fib(3) & fib(2) in O(1) instead of recomputing 2^N calls!',
        complexity: 'O(States * Transition)',
      },
      {
        keyword: 'Bottom-Up Tabulation',
        purpose: 'Fills iterative DP matrix from base cases up, eliminating recursion stack overflow',
        syntax: 'for (int i = 1; i <= n; i++) for (int j = 1; j <= m; j++) dp[i][j] = ...;',
        trace: 'LCS("abc","ac") fills 3×2 table row-by-row → dp[3][2] = 2!',
        complexity: 'O(N * M)',
      },
      {
        keyword: '1D Rolling Space Optimization',
        purpose: 'Replaces 2D `dp[i][w]` with 1D array `dp[w]`; loop backwards for 0/1 Knapsack!',
        syntax: 'for (int w = W; w >= wt[i]; w--) dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);',
        trace: 'Backward loop ensures item i is used AT MOST ONCE (forward loop = Unbounded Knapsack!)',
        complexity: 'O(W) space',
      },
      {
        keyword: 'LIS Patience Binary Search (`tails[]`)',
        purpose: 'Maintains smallest ending value per subsequence length in O(N log N)',
        syntax: 'int pos = Arrays.binarySearch(tails, 0, len, x); if (pos < 0) pos = -(pos + 1); tails[pos] = x;',
        trace: '[10,9,2,5,3,7] → tails builds [2,3,7] → LIS length = 3 in O(N log N)!',
        complexity: 'O(N log N)',
      },
    ],
    pitfalls: [
      'Initializing memo table to `0` when valid answers can be `0` turns O(N²) DP back into exponential TLE—use `Arrays.fill(row, -1)`!',
      'In 1D 0/1 Knapsack optimization, looping `w` forward reuses the same item infinitely by mistake!',
    ],
    diagramType: 'dp-table',
    diagramCaption: 'Recursion Tree Overlap → Memoization Cache → Bottom-Up Tabulation → 1D Space Optimization',
    youtubeLinks: [
      { title: 'Dynamic Programming Complete 56-Video Series', channel: 'take U forward (Striver)', url: 'https://www.youtube.com/results?search_query=striver+dp+series+playlist' },
      { title: '1D & 2D DP Patterns Visualized', channel: 'NeetCode', url: 'https://www.youtube.com/results?search_query=neetcode+dynamic+programming+playlist' },
    ],
  },
};

export function getCSChannelQuery(subject: CSSubject, topic: string): YouTubeRef[] {
  const q = encodeURIComponent(`${subject === 'MIXED' ? '' : subject + ' '}${topic}`);
  return [
    { title: `${topic} — Visual Lecture`, channel: 'Gate Smashers', url: `https://www.youtube.com/results?search_query=gate+smashers+${q}` },
    { title: `${topic} — Core CS`, channel: 'Neso Academy', url: `https://www.youtube.com/results?search_query=neso+academy+${q}` },
  ];
}

export function getDSAChannelQuery(topic: string): YouTubeRef[] {
  const q = encodeURIComponent(`${topic} java dsa`);
  return [
    { title: `${topic} — Java Intuition & Code`, channel: 'take U forward (Striver)', url: `https://www.youtube.com/results?search_query=striver+${q}` },
    { title: `${topic} — Visual Walkthrough`, channel: 'NeetCode', url: `https://www.youtube.com/results?search_query=neetcode+${encodeURIComponent(topic)}` },
  ];
}
