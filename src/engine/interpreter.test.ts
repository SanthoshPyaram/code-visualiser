import { describe, it, expect } from 'vitest';
import { executeJavaProgram, executeJavaProject } from './javaInterpreter';
import { PROBLEMS_DATABASE, MODULE_LIST } from '../data/problemsDatabase';
import { detectRecommendedVisualizerTab } from '../components/RightVisualizerPanel';
import { generateChatbotReply } from './chatbotAdvisor';

describe('Java Recursion Studio Engine', () => {
  it('contains 216+ categorized problems across 12 modules with unique IDs', () => {
    expect(PROBLEMS_DATABASE.length).toBeGreaterThanOrEqual(216);
    expect(MODULE_LIST.length).toBe(12);
    const ids = new Set(PROBLEMS_DATABASE.map((p) => p.id));
    expect(ids.size).toBe(PROBLEMS_DATABASE.length);
  });

  it('compiles and executes standalone method snippets without a class wrapper', () => {
    const code = `public static int fact(int n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}`;
    const res = executeJavaProgram(code, {
      mode: 'visual',
      standaloneCall: 'fact(4)',
    });
    expect(res.success).toBe(true);
    expect(res.detectedEntryMode).toBe('standalone');
    expect(res.standaloneSignature?.methodName).toBe('fact');
    expect(res.consoleOutput).toContain('24');
    expect(res.steps.length).toBeGreaterThan(5);
    expect(res.steps.some((s) => s.highlightType === 'base-case')).toBe(true);
    expect(res.steps.some((s) => s.highlightType === 'return' && s.returnFlight !== undefined)).toBe(true);
  });

  it('catches syntax errors with exact line numbers', () => {
    const badCode = `public class Main {
  public static void main(String[] args) {
    int x = ;
  }
}`;
    const res = executeJavaProgram(badCode, { mode: 'fast' });
    expect(res.success).toBe(false);
    expect(res.errors.length).toBeGreaterThan(0);
    expect(res.errors[0].line).toBe(3);
  });

  it('catches infinite recursion with max depth guard and explains StackOverflowError', () => {
    const infCode = `public class Main {
  static int loop(int n) {
    return loop(n - 1);
  }
  public static void main(String[] args) {
    loop(5);
  }
}`;
    const res = executeJavaProgram(infCode, { mode: 'visual', maxDepth: 15 });
    expect(res.stackOverflow).toBe(true);
    expect(res.stackOverflowReason).toContain('StackOverflowError');
    expect(res.maxDepth).toBeGreaterThanOrEqual(15);
  });

  it('verifies exact outputs for classic recursion benchmarks', () => {
    const check = (id: string, expectedSubstring: string) => {
      const prob = PROBLEMS_DATABASE.find((p) => p.id === id);
      expect(prob).toBeDefined();
      const res = executeJavaProgram(prob!.code, { mode: 'visual', maxDepth: 45, maxSteps: 1800 });
      expect(res.success).toBe(true);
      expect(res.consoleOutput).toContain(expectedSubstring);
    };

    check('m1-p4', '24');         // Factorial(4)
    check('m1-p8', '729');        // Fast Power 3^6
    check('m3-p7', '[1, 2, 4, 5, 8]'); // Merge Sort
    check('m4-p14', 'accaccacc'); // Decode String
    check('m5-p12', '[[2, 2, 2], [3, 3], [6]]'); // Combination Sum I
    check('m7-p5', 'DDRDRR');     // Rat in a Maze
    check('m8-p1', 'true');       // N-Queens
    check('m8-p3', 'true');       // Sudoku
    check('m9-p2', '3 2 1');      // Reverse Linked List
    check('m10-p6', '35');        // 0/1 Knapsack
  });

  it('supports Scanner(System.in) user input and reports missing input clearly', () => {
    const code = `import java.util.Scanner;
public class Main {
  static int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
  }
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    System.out.println("Fact=" + fact(n));
  }
}`;
    const resOk = executeJavaProgram(code, { mode: 'visual', stdinInput: '5' });
    expect(resOk.success).toBe(true);
    expect(resOk.consoleOutput).toContain('Fact=120');

    const resMissing = executeJavaProgram(code, { mode: 'visual', stdinInput: '' });
    expect(resMissing.success).toBe(false);
    expect(resMissing.errors[0].message).toContain('Program Input (stdin)');
  });

  it('extracts Graphs and Binary Trees for visual rendering', () => {
    const graphProb = PROBLEMS_DATABASE.find((p) => p.id === 'm8-p4')!;
    const gRes = executeJavaProgram(graphProb.code, { mode: 'visual' });
    expect(gRes.success).toBe(true);
    expect(gRes.steps.some((s) => s.dataStructures.graphs.length > 0)).toBe(true);

    const treeProb = PROBLEMS_DATABASE.find((p) => p.id === 'm9-p11')!;
    const tRes = executeJavaProgram(treeProb.code, { mode: 'visual' });
    expect(tRes.success).toBe(true);
    expect(tRes.steps.some((s) => s.dataStructures.binaryTrees.length > 0)).toBe(true);
  });

  it('auto-selects Matrix, Array, Tree, Graph, or Recursion Tree visualizer tab accurately', () => {
    const matrixRes = executeJavaProgram(PROBLEMS_DATABASE.find((p) => p.id === 'm7-p5')!.code, { mode: 'visual' });
    expect(detectRecommendedVisualizerTab(matrixRes.steps).tab).toBe('structures');
    expect(detectRecommendedVisualizerTab(matrixRes.steps).reason).toBe('2D Matrix');

    const treeRes = executeJavaProgram(PROBLEMS_DATABASE.find((p) => p.id === 'm9-p11')!.code, { mode: 'visual' });
    expect(detectRecommendedVisualizerTab(treeRes.steps).tab).toBe('structures');
    expect(detectRecommendedVisualizerTab(treeRes.steps).reason).toBe('Binary Tree');

    const arrRes = executeJavaProgram(PROBLEMS_DATABASE.find((p) => p.id === 'm3-p7')!.code, { mode: 'visual' });
    expect(detectRecommendedVisualizerTab(arrRes.steps).tab).toBe('structures');
    expect(detectRecommendedVisualizerTab(arrRes.steps).reason).toBe('Array');

    const graphRes = executeJavaProgram(PROBLEMS_DATABASE.find((p) => p.id === 'm8-p4')!.code, { mode: 'visual' });
    expect(detectRecommendedVisualizerTab(graphRes.steps).tab).toBe('structures');
    expect(detectRecommendedVisualizerTab(graphRes.steps).reason).toBe('Graph');

    const factRes = executeJavaProgram(PROBLEMS_DATABASE.find((p) => p.id === 'm1-p4')!.code, { mode: 'visual' });
    expect(detectRecommendedVisualizerTab(factRes.steps).tab).toBe('tree');
  });

  it('provides helpful chatbot replies for errors, steps, and problem search', () => {
    const prob = PROBLEMS_DATABASE.find((p) => p.id === 'm1-p4')!;
    const res = executeJavaProgram(prob.code, { mode: 'visual' });

    const stepReply = generateChatbotReply('What happens at this step?', {
      code: prob.code,
      result: res,
      currentStep: res.steps[0],
    });
    expect(stepReply.text).toContain('Step 1');

    const searchReply = generateChatbotReply('Find N-Queens problem', {
      code: prob.code,
      result: res,
    });
    expect(searchReply.suggestedProblems && searchReply.suggestedProblems.length > 0).toBe(true);

    const errRes = executeJavaProgram('public class Main { int x = ; }', { mode: 'fast' });
    const errReply = generateChatbotReply('Why did it error?', {
      code: 'public class Main { int x = ; }',
      result: errRes,
    });
    expect(errReply.text).toContain('Line 1');
  });

  it('has no third-party trademark brand tags in problem titles or categories', () => {
    const bad = PROBLEMS_DATABASE.filter(
      (p) => /leetcode|geeksforgeeks/i.test(p.title + ' ' + p.category + ' ' + p.code)
    );
    expect(bad).toEqual([]);
  });

  it('supports Java OOPs inheritance, super, polymorphism, interfaces, instanceof & Heap snapshots', () => {
    const polyProb = PROBLEMS_DATABASE.find((p) => p.id === 'm11-p3')!;
    const pRes = executeJavaProgram(polyProb.code, { mode: 'visual' });
    expect(pRes.success).toBe(true);
    expect(pRes.consoleOutput).toContain('Bruno makes a sound -> Woof!');
    expect(pRes.steps.some((s) => s.dataStructures.classHierarchy.length >= 2)).toBe(true);
    expect(pRes.steps.some((s) => s.dataStructures.heapObjects.length >= 1)).toBe(true);
    expect(detectRecommendedVisualizerTab(pRes.steps).tab).toBe('structures');

    const ifaceProb = PROBLEMS_DATABASE.find((p) => p.id === 'm11-p5')!;
    const iRes = executeJavaProgram(ifaceProb.code, { mode: 'visual' });
    expect(iRes.success).toBe(true);
    expect(iRes.consoleOutput).toContain('Golden Eagle -> Aerial Glide max=4500');
    expect(iRes.consoleOutput).toContain('instanceof Flyable=true, Bird=true');
  });

  it('supports String Pool vs Heap String, immutability tracking & StringBuilder buffer snapshots', () => {
    const poolProb = PROBLEMS_DATABASE.find((p) => p.id === 'm12-p1')!;
    const poolRes = executeJavaProgram(poolProb.code, { mode: 'visual' });
    expect(poolRes.success).toBe(true);
    expect(poolRes.consoleOutput).toContain('s1 == s2 (Pool): true');
    expect(poolRes.consoleOutput).toContain('s1 == s3 (Heap): false');
    expect(poolRes.consoleOutput).toContain('s1.equals(s3): true');
    expect(detectRecommendedVisualizerTab(poolRes.steps).tab).toBe('structures');

    const sbProb = PROBLEMS_DATABASE.find((p) => p.id === 'm12-p2')!;
    const sbRes = executeJavaProgram(sbProb.code, { mode: 'visual' });
    expect(sbRes.success).toBe(true);
    expect(sbRes.consoleOutput).toContain('Immutable String: CODE21');
    expect(sbRes.consoleOutput).toContain('Mutable StringBuilder: 12-edoM');
    expect(sbRes.steps.some((s) => s.dataStructures.stringBuilders.length > 0)).toBe(true);
    expect(sbRes.steps.some((s) => s.dataStructures.strings.some((st) => st.reassignedFrom !== undefined))).toBe(true);
    expect(detectRecommendedVisualizerTab(sbRes.steps).tab).toBe('structures');
  });

  it('resolves same-arity overloaded methods and constructors by exact parameter types', () => {
    const code = `import java.util.*;

class MethodOverloading {
  String tag;
  MethodOverloading() { this.tag = "empty"; }
  MethodOverloading(int x) { this.tag = "int:" + x; }
  MethodOverloading(String s) { this.tag = "str:" + s; }

  public void display() {
    System.out.println("1st Method with empty parameters.");
  }
  public void display(int a) {
    System.out.println("2nd Method with Int Datatype.");
  }
  public void display(String a) {
    System.out.println("3rd Method with String Datatype.");
  }
  public void display(int a, int b) {
    System.out.println("4th Method with 2 Int Datatypes.");
  }
  public void display(String a, String b) {
    System.out.println("5th Method with 2 String Datatypes.");
  }
  public void display(String a, int b) {
    System.out.println("6th Method with 1 String Datatype and 1 int datatype.");
  }
  public void display(int a, String b) {
    System.out.println("7th Method with 1 int Datatype and 1 String datatype.");
  }
}

public class Main {
  public static void main(String[] args) {
    MethodOverloading Ml = new MethodOverloading();
    MethodOverloading MlInt = new MethodOverloading(42);
    MethodOverloading MlStr = new MethodOverloading("Hi");
    System.out.println(MlInt.tag + "|" + MlStr.tag);
    Ml.display();
    Ml.display(9);
    Ml.display("Hello");
    Ml.display("hello", "hello");
    Ml.display(9, 7);
    Ml.display("Hello", 3);
    Ml.display(4, "Kioo");
  }
}`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.success).toBe(true);
    expect(res.consoleOutput).toContain('int:42|str:Hi');
    expect(res.consoleOutput).toContain('1st Method with empty parameters.');
    expect(res.consoleOutput).toContain('2nd Method with Int Datatype.');
    expect(res.consoleOutput).toContain('3rd Method with String Datatype.');
    expect(res.consoleOutput).toContain('4th Method with 2 Int Datatypes.');
    expect(res.consoleOutput).toContain('5th Method with 2 String Datatypes.');
    expect(res.consoleOutput).toContain('6th Method with 1 String Datatype and 1 int datatype.');
    expect(res.consoleOutput).toContain('7th Method with 1 int Datatype and 1 String datatype.');
  });

  it('handles @Override polymorphism, toString(), compile checks, super.field, try/catch, enums, and varargs', () => {
    const oopOverrideCode = `class Parent {
  int val = 10;
  String title() { return "ParentTitle"; }
  void introduce() {
    System.out.println("Intro: " + title());
  }
  @Override
  public String toString() {
    return "Parent(val=" + val + ")";
  }
}

class Child extends Parent {
  int val = 99;

  @Override
  String title() {
    return "ChildTitle";
  }

  @Override
  public String toString() {
    return "Child(this=" + this.val + ", super=" + super.val + ")";
  }
}

public class Main {
  public static void main(String[] args) {
    Parent p = new Child();
    p.introduce();
    System.out.println(p);
  }
}`;
    const res1 = executeJavaProgram(oopOverrideCode, { mode: 'visual' });
    expect(res1.success).toBe(true);
    expect(res1.consoleOutput).toContain('Intro: ChildTitle');
    expect(res1.consoleOutput).toContain('Child(this=99, super=10)');

    // Invalid @Override signature caught at compile time
    const badOverrideCode = `class A { void show(int x) {} }
class B extends A {
  @Override void show(int x, int y) {}
  public static void main(String[] args) {}
}`;
    const resBad = executeJavaProgram(badOverrideCode, { mode: 'fast' });
    expect(resBad.success).toBe(false);
    expect(resBad.errors[0].message).toContain('@Override error');

    // try / catch / finally, enum, and varargs
    const javaFeaturesCode = `enum Level { LOW, HIGH }

public class Main {
  static int sumAll(String label, int... nums) {
    int total = 0;
    for (int x : nums) total += x;
    return total;
  }

  public static void main(String[] args) {
    Level lv = Level.HIGH;
    int s = sumAll("nums", 10, 20, 30);
    String msg = "";
    try {
      throw new IllegalArgumentException("bad-arg");
    } catch (IllegalArgumentException e) {
      msg = e.getMessage();
    } finally {
      System.out.println("level=" + lv + "|sum=" + s + "|caught=" + msg);
    }
  }
}`;
    const res2 = executeJavaProgram(javaFeaturesCode, { mode: 'visual' });
    expect(res2.success).toBe(true);
    expect(res2.consoleOutput).toContain('level=HIGH|sum=60|caught=bad-arg');
  });

  it('supports all Java interface patterns: extends, multiple implements, default/static/private/constants, super-interface calls, anonymous classes & lambdas', () => {
    const ifaceCode = `interface BaseA {
  int LIMIT = 50;
  default String greet() { return "BaseA"; }
  static String helper() { return "StaticHelper"; }
}

interface BaseB {
  default String greet() { return "BaseB"; }
}

interface ExtendedIface extends BaseA, BaseB {
  int compute(int a, int b);
  private int doubleVal(int x) { return x * 2; }
  default int computeDoubled(int x) { return doubleVal(x); }
}

class Impl implements ExtendedIface {
  @Override
  public String greet() {
    return BaseA.super.greet() + "+" + BaseB.super.greet() + "|LIMIT=" + LIMIT;
  }

  @Override
  public int compute(int a, int b) {
    return a + b;
  }
}

interface Transformer {
  int apply(int x);
}

public class Main {
  public static void main(String[] args) {
    ExtendedIface obj = new Impl();
    System.out.println("greet=" + obj.greet());
    System.out.println("compute=" + obj.compute(3, 4) + "|doubled=" + obj.computeDoubled(6));
    System.out.println("static=" + BaseA.helper() + "|inst=" + (obj instanceof BaseA));

    // Anonymous class implementing interface
    Transformer anon = new Transformer() {
      @Override
      public int apply(int x) { return x + 100; }
    };
    System.out.println("anon=" + anon.apply(5));

    // Lambda + closure capture
    int factor = 3;
    Transformer lam = x -> x * factor;
    System.out.println("lambda=" + lam.apply(7));

    // Comparator lambdas on Arrays, Collections, PriorityQueue
    int[][] intervals = {{5, 9}, {1, 3}, {2, 4}};
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    System.out.println("sorted0=" + intervals[0][0] + "," + intervals[1][0]);

    PriorityQueue<Integer> maxPQ = new PriorityQueue<>((a, b) -> b - a);
    maxPQ.offer(10); maxPQ.offer(40); maxPQ.offer(25);
    System.out.println("maxPQ=" + maxPQ.poll());
  }
}`;
    const res = executeJavaProgram(ifaceCode, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput).toContain('greet=BaseA+BaseB|LIMIT=50');
    expect(res.consoleOutput).toContain('compute=7|doubled=12');
    expect(res.consoleOutput).toContain('static=StaticHelper|inst=true');
    expect(res.consoleOutput).toContain('anon=105');
    expect(res.consoleOutput).toContain('lambda=21');
    expect(res.consoleOutput).toContain('sorted0=1,2');
    expect(res.consoleOutput).toContain('maxPQ=40');
  });

  it('supports enum switch statements, String.format, Double/Boolean wrappers, and abstract anonymous classes', () => {
    const code = `enum Mode { FAST, SAFE }

abstract class Worker {
  String id;
  Worker(String id) { this.id = id; }
  abstract String work();
}

public class Main {
  public static void main(String[] args) {
    Mode m = Mode.FAST;
    String tag = "";
    switch (m) {
      case FAST: tag = "Turbo"; break;
      case SAFE: tag = "Guard"; break;
    }
    Worker w = new Worker("W1") {
      @Override
      String work() { return id + ":" + tag; }
    };
    double pi = Double.parseDouble("3.5");
    boolean ok = Boolean.parseBoolean("true");
    System.out.println(String.format("%s|%s|%s", w.work(), pi, ok));
  }
}`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput).toContain('W1:Turbo|3.5|true');
  });

  it('resolves interface static constants accessed via implementing object references (m.ownerName)', () => {
    const code = `interface Owner {
  String ownerName = "Amarendra Bahubali";
  int ownerAge = 79;
  void display();
}
interface OwnerSon {
  String ownerSonName = "Mahendra Bahubali";
  int Sonage = 49;
}
class Mahismathi implements Owner, OwnerSon {
  String name = "Kingdom";
  public void display() {
    System.out.println("Display called for " + ownerName + " & " + ownerSonName);
  }
}
public class Main {
  public static void main(String[] args) {
    Mahismathi m = new Mahismathi();
    System.out.println(m.ownerName);
    System.out.println(m.ownerSonName);
    System.out.println(m.ownerAge + "|" + m.Sonage + "|" + m.name);
    m.display();
  }
}`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput).toContain('Amarendra Bahubali');
    expect(res.consoleOutput).toContain('Mahendra Bahubali');
    expect(res.consoleOutput).toContain('79|49|Kingdom');
    expect(res.consoleOutput).toContain('Display called for Amarendra Bahubali & Mahendra Bahubali');
  });

  it('supports qualified non-static inner class instantiation (m.new Inner()), enclosing access & static nested classes', () => {
    const code = `class Mahishmathi {
  String name = "Kingdom";
  String king = "Bahubali";
  String queen = "Devasena";

  class KingDom {
    String king = "Ranabali";
    String queen = "Jayamma";
    public void display() {
      System.out.println("Inner display -> " + name + ":" + king + "/" + queen);
    }
  }

  static class Fortress {
    String gate = "IronGate";
  }
}

public class Main {
  public static void main(String[] args) {
    Mahishmathi m = new Mahishmathi();
    Mahishmathi.KingDom k = m.new KingDom();
    Mahishmathi.Fortress f = new Mahishmathi.Fortress();
    System.out.println(m.king + "|" + m.queen);
    System.out.println(k.king + "|" + k.queen + "|" + f.gate);
    k.display();
  }
}`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput).toContain('Bahubali|Devasena');
    expect(res.consoleOutput).toContain('Ranabali|Jayamma|IronGate');
    expect(res.consoleOutput).toContain('Inner display -> Kingdom:Ranabali/Jayamma');
  });

  it('compiles and executes all 216 built-in problems in visual mode without errors', () => {
    const failures: Array<{ id: string; title: string; errors: unknown; stackOverflow: boolean; output: string }> = [];
    for (const p of PROBLEMS_DATABASE) {
      const res = executeJavaProgram(p.code, { mode: 'visual', maxDepth: 45, maxSteps: 1800 });
      if (!res.success || res.errors.length > 0 || res.stackOverflow || res.steps.length === 0 || res.consoleOutput.trim().length === 0) {
        failures.push({
          id: p.id,
          title: p.title,
          errors: res.errors,
          stackOverflow: res.stackOverflow,
          output: res.consoleOutput,
        });
      }
    }
    expect(failures).toEqual([]);
  });

  it('deduplicates LinkedList chains, attaches pointer badges, detects cycles/doubly links, and suppresses raw Node heap clutter', () => {
    const llCode = `public class Main {
  static class Node {
    int val;
    Node next;
    Node(int v) { val = v; }
  }
  public static void main(String[] args) {
    Node head = new Node(10);
    head.next = new Node(20);
    head.next.next = new Node(30);
    Node curr = head.next;
    Node prev = null;
    System.out.println(curr.val);
  }
}`;
    const res = executeJavaProgram(llCode, { mode: 'visual' });
    expect(res.success).toBe(true);
    const lastStep = res.steps[res.steps.length - 1];
    expect(lastStep.dataStructures.linkedLists.length).toBe(1);
    const ll = lastStep.dataStructures.linkedLists[0];
    expect(ll.nodes.map((n) => n.val)).toEqual(['10', '20', '30']);
    expect(ll.nodes[0].pointers).toContain('head');
    expect(ll.nodes[1].pointers).toContain('curr');
    expect(ll.nullPointers).toContain('prev');
    expect(lastStep.dataStructures.heapObjects).toEqual([]);
    expect(lastStep.dataStructures.classHierarchy).toEqual([]);

    const cycleCode = `public class Main {
  static class DNode {
    int val;
    DNode next;
    DNode prev;
    DNode(int v) { val = v; }
  }
  public static void main(String[] args) {
    DNode a = new DNode(1);
    DNode b = new DNode(2);
    a.next = b; b.prev = a;
    b.next = a;
    System.out.println(a.next.val);
  }
}`;
    const cRes = executeJavaProgram(cycleCode, { mode: 'visual' });
    expect(cRes.success).toBe(true);
    const cLast = cRes.steps[cRes.steps.length - 1];
    expect(cLast.dataStructures.linkedLists[0].isDoubly).toBe(true);
    expect(cLast.dataStructures.linkedLists[0].cycleToId).toBe(cLast.dataStructures.linkedLists[0].nodes[0].id);
  });

  it('extracts custom wrapper LinkedList nodes, handles null equality, and throws catchable NullPointerException', () => {
    const code = `
class Node {
  int item;
  Node next;
  Node(int item) { this.item = item; }
}
class LinkedList {
  Node head;
  void add(int x) {
    Node n = new Node(x);
    if (head == null) {
      head = n;
      return;
    }
    Node cur = head;
    while (cur.next != null) cur = cur.next;
    cur.next = n;
  }
}
public class Main {
  static Node uninitialized;
  public static void main(String[] args) {
    LinkedList list = new LinkedList();
    list.add(1);
    list.add(2);
    System.out.println(uninitialized == null);
    Node empty = null;
    try {
      int x = empty.item;
      System.out.println("NO_NPE:" + x);
    } catch (NullPointerException e) {
      System.out.println("CAUGHT_FIELD_NPE");
    }
    try {
      int[] arr = null;
      System.out.println(arr[0]);
    } catch (NullPointerException e) {
      System.out.println("CAUGHT_ARRAY_NPE");
    }
  }
}
`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim().split(/\r?\n/)).toEqual([
      'true',
      'CAUGHT_FIELD_NPE',
      'CAUGHT_ARRAY_NPE',
    ]);
    const last = res.steps[res.steps.length - 1];
    expect(last.dataStructures.linkedLists.length).toBeGreaterThan(0);
    expect(last.dataStructures.linkedLists[0].nodes.map((n) => n.val)).toEqual(['1', '2']);
  });

  it('resolves interface default methods alongside abstract declarations and single-file package private members', () => {
    const code = `
package demo.pkg;

interface IAbstract {
  String greet();
}

interface IDefault {
  default String greet() { return "hello-default"; }
}

class Impl implements IAbstract, IDefault {}

public class Main {
  private static class SecretBox {
    private int secret = 42;
    private int readSecret() { return secret; }
  }

  public static void main(String[] args) {
    IAbstract obj = new Impl();
    SecretBox box = new SecretBox();
    System.out.println(obj.greet() + ":" + box.readSecret());
  }
}
`;
    const res = executeJavaProgram(code, { mode: 'fast' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim()).toBe('hello-default:42');
  });

  it('runs user LinkedList with Node(data, next), insertFirst, insertLast, display without false null values', () => {
    const code = `
class Node {
    int data;
    Node next;

    public Node(int data) {
        this.data = data;
        this.next = null;
    }
}

class LinkedList {
    Node head;
    int size;

    public LinkedList() {
        this.size = 0;
    }

    public void insertFirst(int data) {
        Node curr = new Node(data);

        curr.next = head;
        head = curr;

        size++;
    }

    public void insertLast(int data) {
        Node curr = new Node(data);

        if (head == null) {
            head = curr;
            size++;
            return;
        }

        Node temp = head;

        while (temp.next != null) {
            temp = temp.next;
        }

        temp.next = curr;
        size++;
    }

    public void display() {
        if (size == 0) {
            System.out.println("No elements in linked list");
            return;
        }

        Node temp = head;

        while (temp != null) {
            System.out.print(temp.data + " -> ");
            temp = temp.next;
        }

        System.out.println("END");
    }
}

public class Main {
    public static void main(String[] args) {

        LinkedList l = new LinkedList();

        System.out.println("Initial Size: " + l.size);

        l.insertFirst(9);
        l.insertFirst(12);
        l.insertFirst(8);
        l.insertFirst(0);

        l.insertLast(16);
        l.insertLast(7);

        System.out.println("Final Size: " + l.size);

        System.out.println("Displaying Linked List:");

        l.display();
    }
}
`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim().split(/\r?\n/)).toEqual([
      'Initial Size: 0',
      'Final Size: 6',
      'Displaying Linked List:',
      '0 -> 8 -> 12 -> 9 -> 16 -> 7 -> END',
    ]);
    const last = res.steps[res.steps.length - 1];
    expect(last.dataStructures.linkedLists.length).toBeGreaterThan(0);
    expect(last.dataStructures.linkedLists[0].nodes.map((n) => n.val)).toEqual(['0', '8', '12', '9', '16', '7']);
    for (const st of res.steps) {
      expect(st.consoleOutput).not.toContain('null');
      for (const ll of st.dataStructures.linkedLists) {
        for (const n of ll.nodes) {
          expect(n.val).not.toBe('null');
          expect(n.val).not.toBe('void');
        }
      }
    }
    const projRes = executeJavaProject([{ path: 'Main.java', code }], { mode: 'visual' });
    expect(projRes.errors).toEqual([]);
    expect(projRes.success).toBe(true);
    expect(projRes.consoleOutput).toBe(res.consoleOutput);
  });

  it('tracks LinkedList construction roles, nextId links, and non-duplicated node IDs across reverse()', () => {
    const code = `
class Node {
  int data;
  Node next;
  Node(int data) {
    this.data = data;
    this.next = null;
  }
}
class LL {
  Node head;
  public void insert(int data) {
    Node curr = new Node(data);
    if (head == null) {
      head = curr;
      return;
    }
    Node temp = head;
    while (temp.next != null) {
      temp = temp.next;
    }
    temp.next = curr;
  }
  public void reverse() {
    Node temp = head;
    Node prev = null;
    while (temp != null) {
      Node nxt = temp.next;
      temp.next = prev;
      prev = temp;
      temp = nxt;
    }
    head = prev;
  }
}
public class Main {
  public static void main(String[] args) {
    LL l = new LL();
    l.insert(4);
    l.insert(8);
    l.insert(12);
    l.reverse();
    System.out.println(l.head.data + "->" + l.head.next.data + "->" + l.head.next.next.data);
  }
}
`;
    const res = executeJavaProgram(code, { mode: 'visual' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim()).toBe('12->8->4');

    // No step should label a constructing Node as plain "this" or duplicate a Node#id across multiple lists
    for (const st of res.steps) {
      const seenInStep = new Set<string>();
      for (const ll of st.dataStructures.linkedLists) {
        expect(ll.name).not.toBe('this');
        for (const n of ll.nodes) {
          expect(seenInStep.has(n.id)).toBe(false);
          seenInStep.add(n.id);
        }
      }
    }

    const last = res.steps[res.steps.length - 1];
    expect(last.dataStructures.linkedLists[0].role).toBe('primary');
    expect(last.dataStructures.linkedLists[0].nodes.map((n) => n.val)).toEqual(['12', '8', '4']);
    expect(last.dataStructures.linkedLists[0].nodes[2].nextId).toBeNull();
  });

  it('catches undeclared symbols (return m), wrong method arity, static misuse, missing returns, and runtime Arithmetic/ArrayIndex exceptions', () => {
    const buggyBs = `
class BS {
  public static void main(String[] args) {
    int[] arr = {2, 5, 7, 9, 12, 19, 76, 89, 99};
    int tar = 89;
    int ans = search(arr, tar, 0, arr.length - 1);
    System.out.println(ans);
  }
  static int search(int[] arr, int tar, int st, int e) {
    if (st > e) return -1;
    int mid = st + (e - st) / 2;
    if (arr[mid] == tar) return m;
    else if (tar < arr[mid]) {
      return search(arr, tar, st, mid - 1);
    }
    return search(arr, tar, mid + 1, e);
  }
}
`;
    const buggyRes = executeJavaProgram(buggyBs, { mode: 'fast' });
    expect(buggyRes.success).toBe(false);
    expect(buggyRes.errors.length).toBeGreaterThan(0);
    expect(buggyRes.errors[0].line).toBe(12);
    expect(buggyRes.errors[0].message).toContain('cannot find symbol');
    expect(buggyRes.errors[0].message).toContain('"m"');
    expect(buggyRes.errors[0].message).toContain('did you mean "mid"');
    expect(buggyRes.consoleOutput).toBe('');

    const fixedBs = buggyBs.replace('return m;', 'return mid;');
    const fixedRes = executeJavaProgram(fixedBs, { mode: 'visual' });
    expect(fixedRes.errors).toEqual([]);
    expect(fixedRes.success).toBe(true);
    expect(fixedRes.consoleOutput.trim()).toBe('7');

    const badArityAndReturn = `
class Demo {
  int instanceField = 10;
  static void helper(int a) {}
  static int broken(int x) {
    helper();
    int y = instanceField;
    if (x > 0) return x;
  }
  public static void main(String[] args) {
    System.out.println(broken(1));
  }
}
`;
    const badRes = executeJavaProgram(badArityAndReturn, { mode: 'fast' });
    expect(badRes.success).toBe(false);
    expect(badRes.errors.some((e) => e.message.includes('cannot be applied to 0 argument'))).toBe(true);
    expect(badRes.errors.some((e) => e.message.includes('non-static variable "instanceField"'))).toBe(true);
    expect(badRes.errors.some((e) => e.message.includes('missing return statement'))).toBe(true);

    const runtimeChecks = `
public class Main {
  public static void main(String[] args) {
    try {
      int x = 10 / 0;
      System.out.println(x);
    } catch (ArithmeticException e) {
      System.out.println("CAUGHT_DIV0");
    }
    try {
      int[] a = {1, 2};
      System.out.println(a[5]);
    } catch (ArrayIndexOutOfBoundsException e) {
      System.out.println("CAUGHT_OOB");
    }
  }
}
`;
    const rtRes = executeJavaProgram(runtimeChecks, { mode: 'fast' });
    expect(rtRes.errors).toEqual([]);
    expect(rtRes.success).toBe(true);
    expect(rtRes.consoleOutput.trim().split(/\r?\n/)).toEqual(['CAUGHT_DIV0', 'CAUGHT_OOB']);
  });
});
