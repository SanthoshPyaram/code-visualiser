import type { RecursionProblem } from '../types/visualizer';

const MOD_ID = 12;
const MOD_TITLE = 'Strings, StringBuilder & Java Collections';

export const module12Problems: RecursionProblem[] = [
  {
    id: 'm12-p1',
    number: 211,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'String Constant Pool vs. new String() (== vs .equals)',
    difficulty: 'Beginner',
    category: 'Strings & Memory',
    description: 'See why interned literals share `@SP_1` (`==` is true) whereas `new String("Java")` allocates a separate Heap object `@HP_N` (`==` is false, `.equals()` is true)!',
    code: `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = "Java";
        String s3 = new String("Java");

        boolean samePoolRef = (s1 == s2);
        boolean heapVsPoolRef = (s1 == s3);
        boolean sameContent = s1.equals(s3);

        System.out.println("s1 == s2 (Pool): " + samePoolRef);
        System.out.println("s1 == s3 (Heap): " + heapVsPoolRef);
        System.out.println("s1.equals(s3): " + sameContent);
    }
}`,
  },
  {
    id: 'm12-p2',
    number: 212,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'String Immutability vs. Mutable StringBuilder Buffer',
    difficulty: 'Beginner',
    category: 'StringBuilder',
    description: 'Watch `String word` allocate new immutable String copies on every concatenation while `StringBuilder sb` mutates one Heap buffer `@SB_1` in place!',
    code: `public class Main {
    public static void main(String[] args) {
        String word = "Code";
        word = word + "21"; // Allocates new String in Pool
        word = word.toUpperCase();

        StringBuilder sb = new StringBuilder("Code");
        sb.append("21");
        sb.insert(4, "-");
        sb.setCharAt(0, 'M');
        sb.reverse();

        System.out.println("Immutable String: " + word);
        System.out.println("Mutable StringBuilder: " + sb.toString());
        System.out.println("Capacity: " + sb.capacity() + ", Len: " + sb.length());
    }
}`,
  },
  {
    id: 'm12-p3',
    number: 213,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'StringBuilder In-Place Editing & Capacity Doubling',
    difficulty: 'Intermediate',
    category: 'StringBuilder',
    description: 'Traces how `append`, `replace`, `deleteCharAt`, and `delete` mutate character indices and trigger JVM capacity expansion (`old*2 + 2`).',
    code: `public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("Hi");
        sb.append(" Java!");
        sb.replace(3, 7, "OOP");
        sb.deleteCharAt(sb.length() - 1);
        sb.append(" Studio Visualization");
        System.out.println("Final: " + sb.toString());
        System.out.println("Length=" + sb.length() + " Capacity=" + sb.capacity());
    }
}`,
  },
  {
    id: 'm12-p4',
    number: 214,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'String Methods & Token Parsing Playground',
    difficulty: 'Beginner',
    category: 'Strings & Chars',
    description: 'Visualizes `trim`, `substring`, `indexOf`, `split`, `toCharArray`, and `Character` utilities step-by-step.',
    code: `public class Main {
    public static void main(String[] args) {
        String raw = "  alpha-beta-gamma  ";
        String clean = raw.trim();
        String mid = clean.substring(6, 10);
        String[] parts = clean.split("-");
        char[] letters = mid.toCharArray();

        System.out.println("Clean: " + clean);
        System.out.println("Mid indexOf('b'): " + clean.indexOf("b"));
        System.out.println("Split count: " + parts.length + ", First char: " + letters[0]);
    }
}`,
  },
  {
    id: 'm12-p5',
    number: 215,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'ArrayDeque (Stack & Queue) + PriorityQueue Heap',
    difficulty: 'Intermediate',
    category: 'Java Collections',
    description: 'Watch `ArrayDeque` act as both LIFO Stack and FIFO Queue while `PriorityQueue` maintains sorted Min-Heap & Max-Heap priority order.',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> dq = new ArrayDeque<>();
        dq.offerLast(10);
        dq.offerLast(20);
        dq.offerFirst(5);

        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        minHeap.offer(40);
        minHeap.offer(15);
        minHeap.offer(30);

        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
        maxHeap.offer(40);
        maxHeap.offer(15);
        maxHeap.offer(30);

        System.out.println("Deque pollFirst=" + dq.pollFirst());
        System.out.println("MinHeap poll=" + minHeap.poll());
        System.out.println("MaxHeap poll=" + maxHeap.poll());
    }
}`,
  },
  {
    id: 'm12-p6',
    number: 216,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'HashMap, TreeMap & TreeSet Frequency & Range Queries',
    difficulty: 'Intermediate',
    category: 'Java Collections',
    description: 'Visualizes `HashMap` character counting, `TreeMap` sorted keys (`floorKey` / `ceilingKey`), and `TreeSet` deduplication.',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "banana";
        HashMap<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) {
            freq.put(c, freq.getOrDefault(c, 0) + 1);
        }

        TreeMap<Integer, String> scores = new TreeMap<>();
        scores.put(90, "A+");
        scores.put(75, "B");
        scores.put(82, "A");

        TreeSet<Integer> unique = new TreeSet<>();
        unique.add(30);
        unique.add(10);
        unique.add(20);
        unique.add(10);

        System.out.println("Freq map: " + freq);
        System.out.println("FloorKey(80): " + scores.floorKey(80));
        System.out.println("TreeSet ceiling(15): " + unique.ceiling(15));
    }
}`,
  },
];
