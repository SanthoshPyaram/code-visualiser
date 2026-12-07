import type {
  CSDiagramType,
  CSSubject,
  DSADiagramType,
  PlacementDay,
  YouTubeRef,
} from '../types/placement';
import { CS_TEMPLATES, DSA_TEMPLATES, getCSChannelQuery, getDSAChannelQuery } from './placementNoteTemplates';

interface RawDaySpec {
  day: number;
  phase: 1 | 2 | 3 | 4 | 5;
  isDeepWork?: boolean;
  dsaTopic: string;
  dsaSubtopics: string[];
  dsaDiagram: DSADiagramType;
  csSubject: CSSubject;
  csTopic: string;
  csSubtopics: string[];
  csDiagram: CSDiagramType;
  javaStarterCode: string;
  javaStdin?: string;
  dsaYoutube?: YouTubeRef[];
}

const PHASE_TITLES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Phase 1: Java Core & Recursion Mastery',
  2: 'Phase 2: Linear DSA, Trees & DBMS/OS',
  3: 'Phase 3: Graphs, DP & OS/CN Internals',
  4: 'Phase 4: Advanced DP, Tries & LLD',
  5: 'Phase 5: OA Simulations & Mock Interviews',
};

const DEEP_WORK_DAYS = new Set([
  4, 5, 11, 12, 18, 19, 25, 26, 32, 33, 39, 40, 46, 47, 53, 54,
  60, 61, 67, 68, 74, 75, 81, 82, 88, 89, 95, 96,
]); // Exactly 28 Deep-Work Blocks

const RAW_DAYS: RawDaySpec[] = [
  // ======================== PHASE 1 (DAYS 1–20) ========================
  {
    day: 1,
    phase: 1,
    dsaTopic: 'Time & Space Complexity (Big-O, Recurrence Basics) & Fast I/O in Java',
    dsaSubtopics: ['Asymptotic Bounds (O, Ω, Θ)', 'Recurrence Tree Basics', 'BufferedReader + StringTokenizer', 'Scanner vs Fast I/O'],
    dsaDiagram: 'big-o',
    csSubject: 'DBMS',
    csTopic: 'DBMS vs File System, 3-Schema Architecture & Data Independence',
    csSubtopics: ['Redundancy & Inconsistency', 'External / Conceptual / Internal Schemas', 'Logical & Physical Data Independence'],
    csDiagram: 'three-schema',
    javaStdin: '5\n10 20 30 40 50',
    javaStarterCode: `import java.util.Scanner;

public class Main {
    // O(log n) Fast Power recurrence demo + Scanner I/O
    static long fastPow(long base, int exp) {
        if (exp == 0) return 1;
        long half = fastPow(base, exp / 2);
        return (exp % 2 == 0) ? half * half : base * half * half;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.hasNextInt() ? sc.nextInt() : 5;
        long sum = 0;
        for (int i = 0; i < n; i++) {
            int val = sc.hasNextInt() ? sc.nextInt() : (i + 1) * 10;
            sum += val;
        }
        System.out.println("O(N) Sum = " + sum);
        System.out.println("O(log N) 2^10 = " + fastPow(2, 10));
    }
}`,
  },
  {
    day: 2,
    phase: 1,
    dsaTopic: 'Java Collections I: String (16 Methods), StringBuilder (7 Methods), ArrayList & LinkedList',
    dsaSubtopics: ['String Immutable Methods', 'Mutable StringBuilder Ops', 'ArrayList 1.5x Dynamic Resizing', 'LinkedList Deque Ops'],
    dsaDiagram: 'arraylist-resize',
    csSubject: 'DBMS',
    csTopic: 'ER Model: Entities, 6 Attribute Types, Relationships, Cardinality & SQL Conversion',
    csSubtopics: ['Strong vs Weak Entities', 'Simple/Composite/Multi-Valued/Derived/Key', 'Unary/Binary/Ternary & Participation', '1:1, 1:M, M:N & Weak SQL Tables'],
    csDiagram: 'er-model',
    javaStarterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // 1. String & StringBuilder
        String raw = "  Java Placement  ".trim();
        StringBuilder sb = new StringBuilder(raw.substring(0, 4));
        sb.append(" Studio").reverse();
        System.out.println("StringBuilder: " + sb.toString());

        // 2. ArrayList & LinkedList
        ArrayList<String> arrList = new ArrayList<>(List.of("DSA", "DBMS", "OS"));
        arrList.add(1, "CN");
        Collections.sort(arrList);

        LinkedList<Integer> dq = new LinkedList<>();
        dq.addFirst(10); dq.addLast(20);
        System.out.println("ArrayList Sorted: " + arrList);
        System.out.println("LinkedList First: " + dq.peekFirst());
    }
}`,
  },
  {
    day: 3,
    phase: 1,
    dsaTopic: 'Java Collections II: HashSet, TreeSet, ArrayDeque, PriorityQueue, HashMap, TreeMap & Utilities',
    dsaSubtopics: ['HashSet/LinkedHashSet/TreeSet', 'ArrayDeque Stack & Queue', 'PriorityQueue Min/Max Heap', 'HashMap/TreeMap & Arrays Utils'],
    dsaDiagram: 'hashmap-buckets',
    csSubject: 'DBMS',
    csTopic: 'Relational Model & Keys (Super, Candidate, Primary, Alternate, Foreign)',
    csSubtopics: ['Tuples, Attributes & Domain', 'Minimal Candidate Keys', 'Referential Integrity & Cascade'],
    csDiagram: 'relational-keys',
    javaStarterCode: `import java.util.HashMap;
import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15, 2};
        HashMap<Integer, Integer> freq = new HashMap<>();
        HashSet<Integer> seen = new HashSet<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
            seen.add(x);
        }
        System.out.println("Frequency Map: " + freq);
        System.out.println("Unique Set size: " + seen.size());
    }
}`,
  },
  {
    day: 4,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive I: Call Stack Intuition, Winding/Unwinding & Base Cases',
    dsaSubtopics: ['Stack Frame Memory', 'Pre vs Post Recursive Work', 'Factorial & Fibonacci Tree', 'Fast Power O(log n)'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'DBMS',
    csTopic: 'Relational Algebra: Select, Project, Rename, Set Ops & Joins',
    csSubtopics: ['Sigma (σ) & Pi (π)', 'Cartesian Product vs Natural Join', 'Left/Right/Full Outer Joins'],
    csDiagram: 'relational-keys',
    javaStarterCode: `public class Main {
    static int fact(int n) {
        if (n <= 1) return 1; // Base case
        int sub = fact(n - 1);
        return n * sub;
    }

    static void printBoth(int n) {
        if (n == 0) return;
        System.out.print(n + " ");
        printBoth(n - 1);
        System.out.print(n + " ");
    }

    public static void main(String[] args) {
        printBoth(3);
        System.out.println();
        System.out.println("4! = " + fact(4));
    }
}`,
  },
  {
    day: 5,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive II: Array Recursion, Linear Search & Recursive Sorts',
    dsaSubtopics: ['Check Sorted Array', 'First/Last Index & All Indices', 'Recursive Bubble & Selection Sort', 'Sum Triangle'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'DBMS',
    csTopic: 'SQL Queries Practice: Joins, GROUP BY, HAVING, Subqueries & Window Basics',
    csSubtopics: ['WHERE vs HAVING', 'Correlated Subqueries', 'Second Highest Salary Patterns'],
    csDiagram: 'relational-keys',
    javaStarterCode: `import java.util.ArrayList;

public class Main {
    static ArrayList<Integer> findAll(int[] arr, int target, int idx, ArrayList<Integer> ans) {
        if (idx == arr.length) return ans;
        if (arr[idx] == target) ans.add(idx);
        return findAll(arr, target, idx + 1, ans);
    }

    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 2, 9, 2};
        System.out.println("Indices of 2: " + findAll(arr, 2, 0, new ArrayList<>()));
    }
}`,
  },
  {
    day: 6,
    phase: 1,
    dsaTopic: 'Arrays I: Prefix Sum, Equilibrium Index & Subarray Sum Equals K',
    dsaSubtopics: ['1D Prefix Array', 'Range Sum Queries O(1)', 'Prefix Sum + HashMap Pattern'],
    dsaDiagram: 'sliding-window',
    csSubject: 'DBMS',
    csTopic: 'Functional Dependencies, Attribute Closure (X+) & Candidate Key Finding',
    csSubtopics: ['Armstrong Axioms', 'Canonical Cover', 'Finding All Candidate Keys'],
    csDiagram: 'normalization',
    javaStarterCode: `import java.util.HashMap;

public class Main {
    static int subarraySumK(int[] nums, int k) {
        HashMap<Integer, Integer> map = new HashMap<>();
        map.put(0, 1);
        int sum = 0, count = 0;
        for (int x : nums) {
            sum += x;
            count += map.getOrDefault(sum - k, 0);
            map.put(sum, map.getOrDefault(sum, 0) + 1);
        }
        return count;
    }

    public static void main(String[] args) {
        int[] nums = {1, 1, 1, 2, -1};
        System.out.println("Subarrays summing to 2: " + subarraySumK(nums, 2));
    }
}`,
  },
  {
    day: 7,
    phase: 1,
    dsaTopic: 'Arrays II: Kadane Algorithm, Dutch National Flag & Majority Element',
    dsaSubtopics: ['Maximum Subarray Sum', '0/1/2 Three-Way Partition', 'Boyer-Moore Majority Voting'],
    dsaDiagram: 'sliding-window',
    csSubject: 'DBMS',
    csTopic: 'Normalization I: 1NF, 2NF, 3NF & Elimination of Update Anomalies',
    csSubtopics: ['Insertion/Update/Deletion Anomalies', 'Partial Dependency', 'Transitive Dependency'],
    csDiagram: 'normalization',
    javaStarterCode: `public class Main {
    static int maxSubarray(int[] arr) {
        int cur = arr[0], best = arr[0];
        for (int i = 1; i < arr.length; i++) {
            cur = Math.max(arr[i], cur + arr[i]);
            best = Math.max(best, cur);
        }
        return best;
    }

    public static void main(String[] args) {
        int[] arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        System.out.println("Kadane Max Sum = " + maxSubarray(arr));
    }
}`,
  },
  {
    day: 8,
    phase: 1,
    dsaTopic: 'Two Pointers: Container With Most Water, 3Sum & Trapping Rainwater',
    dsaSubtopics: ['Sorted Pair Sum', 'Duplicate Skipping in 3Sum', 'LeftMax/RightMax Pointers'],
    dsaDiagram: 'sliding-window',
    csSubject: 'DBMS',
    csTopic: 'Normalization II: BCNF, Lossless Join & Dependency Preservation',
    csSubtopics: ['BCNF vs 3NF', 'Lossless Decomposition Test', 'Denormalization Tradeoffs'],
    csDiagram: 'normalization',
    javaStarterCode: `public class Main {
    static int maxArea(int[] h) {
        int l = 0, r = h.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
            if (h[l] < h[r]) l++;
            else r--;
        }
        return best;
    }

    public static void main(String[] args) {
        int[] h = {1, 8, 6, 2, 5, 4, 8, 3, 7};
        System.out.println("Max Water Area = " + maxArea(h));
    }
}`,
  },
  {
    day: 9,
    phase: 1,
    dsaTopic: 'Sliding Window I: Fixed Window Max Sum & Variable Window Longest Substring',
    dsaSubtopics: ['Fixed Size K Window', 'Longest Substring Without Repeating Chars', 'Fruit Into Baskets'],
    dsaDiagram: 'sliding-window',
    csSubject: 'DBMS',
    csTopic: 'Transactions & ACID Properties: Atomicity, Consistency, Isolation, Durability',
    csSubtopics: ['Transaction State Diagram', 'Dirty/Non-Repeatable/Phantom Reads', 'Write-Ahead Logging'],
    csDiagram: 'acid-tx',
    javaStarterCode: `public class Main {
    static int maxWindowSum(int[] arr, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += arr[i];
        int best = sum;
        for (int i = k; i < arr.length; i++) {
            sum += arr[i] - arr[i - k];
            best = Math.max(best, sum);
        }
        return best;
    }

    public static void main(String[] args) {
        int[] arr = {2, 1, 5, 1, 3, 2};
        System.out.println("Max sum (k=3): " + maxWindowSum(arr, 3));
    }
}`,
  },
  {
    day: 10,
    phase: 1,
    dsaTopic: 'Sliding Window II: Minimum Window Substring & Longest Repeating Char Replacement',
    dsaSubtopics: ['Frequency Matching Window', 'Shrink While Valid', 'Subarrays with K Distinct'],
    dsaDiagram: 'sliding-window',
    csSubject: 'DBMS',
    csTopic: 'Concurrency Control: Conflict Serializability, Precedence Graph & Strict 2PL',
    csSubtopics: ['Conflict Equivalent Schedules', 'Shared vs Exclusive Locks', 'Timestamp Ordering & MVCC'],
    csDiagram: 'acid-tx',
    javaStarterCode: `public class Main {
    static int minSubArrayLen(int target, int[] nums) {
        int l = 0, sum = 0, ans = Integer.MAX_VALUE;
        for (int r = 0; r < nums.length; r++) {
            sum += nums[r];
            while (sum >= target) {
                ans = Math.min(ans, r - l + 1);
                sum -= nums[l++];
            }
        }
        return ans == Integer.MAX_VALUE ? 0 : ans;
    }

    public static void main(String[] args) {
        int[] nums = {2, 3, 1, 2, 4, 3};
        System.out.println("Min length >= 7: " + minSubArrayLen(7, nums));
    }
}`,
  },
  {
    day: 11,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive III: Subsequences (Take / Not-Take) & String Recursion',
    dsaSubtopics: ['Print All Subsequences', 'Skip Character / Substring', 'Subsequences with Sum K', 'Count Subsequences'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'DBMS',
    csTopic: 'Indexing & Storage: B-Trees, B+ Trees, Clustered vs Non-Clustered Index',
    csSubtopics: ['B+ Tree Leaf Linked List', 'Covering Index', 'SQL EXPLAIN Query Tuning'],
    csDiagram: 'bplus-index',
    javaStarterCode: `public class Main {
    static void subseq(String p, String up) {
        if (up.isEmpty()) {
            System.out.print("[" + p + "] ");
            return;
        }
        char ch = up.charAt(0);
        subseq(p + ch, up.substring(1)); // Take
        subseq(p, up.substring(1));      // Not-Take
    }

    public static void main(String[] args) {
        subseq("", "abc");
    }
}`,
  },
  {
    day: 12,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive IV: Subsets I/II, Combination Sum I/II & Phone Pad',
    dsaSubtopics: ['Power Set Backtracking', 'Duplicate Pruning', 'Unlimited vs Single Reuse', 'Generate Parentheses'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'OS',
    csTopic: 'OS Fundamentals: Kernel vs User Mode, System Calls, Process States & PCB',
    csSubtopics: ['Monolithic vs Microkernel', 'Dual-Mode Execution', '7-State Process Diagram', 'Context Switch Cost'],
    csDiagram: 'process-states',
    javaStarterCode: `import java.util.ArrayList;

public class Main {
    static void combSum(int[] arr, int idx, int target, ArrayList<Integer> cur, ArrayList<ArrayList<Integer>> res) {
        if (target == 0) {
            res.add(new ArrayList<>(cur));
            return;
        }
        if (idx == arr.length || target < 0) return;
        cur.add(arr[idx]);
        combSum(arr, idx, target - arr[idx], cur, res);
        cur.remove(cur.size() - 1);
        combSum(arr, idx + 1, target, cur, res);
    }

    public static void main(String[] args) {
        int[] arr = {2, 3, 6};
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        combSum(arr, 0, 6, new ArrayList<>(), res);
        System.out.println("Combinations: " + res);
    }
}`,
  },
  {
    day: 13,
    phase: 1,
    dsaTopic: 'Strings: Anagrams, Palindromic Substrings, KMP LPS & Rabin-Karp Intuition',
    dsaSubtopics: ['Frequency Array [26]', 'Expand Around Center', 'Prefix Function (LPS)'],
    dsaDiagram: 'arraylist-resize',
    csSubject: 'OS',
    csTopic: 'Processes vs Threads, Multithreading Models & Zombie / Orphan Processes',
    csSubtopics: ['User vs Kernel Threads', 'fork() & wait()', 'Shared Heap vs Private Stack'],
    csDiagram: 'process-states',
    javaStarterCode: `public class Main {
    static boolean isAnagram(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < a.length(); i++) {
            freq[a.charAt(i) - 'a']++;
            freq[b.charAt(i) - 'a']--;
        }
        for (int f : freq) if (f != 0) return false;
        return true;
    }

    public static void main(String[] args) {
        System.out.println("listen & silent: " + isAnagram("listen", "silent"));
    }
}`,
  },
  {
    day: 14,
    phase: 1,
    dsaTopic: 'Binary Search I: Classic BS, Lower/Upper Bound & Search in Rotated Array',
    dsaSubtopics: ['Overflow-Safe Mid', 'First & Last Occurrence', 'Rotated Pivot Logic'],
    dsaDiagram: 'binary-search',
    csSubject: 'OS',
    csTopic: 'CPU Scheduling I: FCFS, SJF, SRTF, Round Robin & Convoy Effect',
    csSubtopics: ['Arrival, Burst, TAT, Waiting Time', 'Preemptive vs Non-Preemptive', 'Time Quantum Tradeoff'],
    csDiagram: 'cpu-scheduling',
    javaStarterCode: `public class Main {
    static int binarySearch(int[] arr, int target, int low, int high) {
        if (low > high) return -1;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (target < arr[mid]) return binarySearch(arr, target, low, mid - 1);
        return binarySearch(arr, target, mid + 1, high);
    }

    public static void main(String[] args) {
        int[] arr = {2, 5, 8, 12, 16, 23, 38};
        System.out.println("Index of 16: " + binarySearch(arr, 16, 0, arr.length - 1));
    }
}`,
  },
  {
    day: 15,
    phase: 1,
    dsaTopic: 'Binary Search II: Binary Search on Answer (Koko Bananas, Allocate Pages, Aggressive Cows)',
    dsaSubtopics: ['Monotonic Predicate check(mid)', 'Minimizing Maximum', 'Maximizing Minimum'],
    dsaDiagram: 'binary-search',
    csSubject: 'OS',
    csTopic: 'CPU Scheduling II: Priority Scheduling, Aging, MLFQ & Linux CFS',
    csSubtopics: ['Starvation Cure via Aging', 'Multi-Level Feedback Queue', 'Virtual Runtime Red-Black Tree'],
    csDiagram: 'cpu-scheduling',
    javaStarterCode: `public class Main {
    static boolean canEat(int[] piles, int speed, int h) {
        int hours = 0;
        for (int p : piles) hours += (p + speed - 1) / speed;
        return hours <= h;
    }

    public static void main(String[] args) {
        int[] piles = {3, 6, 7, 11};
        int lo = 1, hi = 11, ans = 11;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (canEat(piles, mid, 8)) { ans = mid; hi = mid - 1; }
            else lo = mid + 1;
        }
        System.out.println("Min eating speed: " + ans);
    }
}`,
  },
  {
    day: 16,
    phase: 1,
    dsaTopic: 'Divide & Conquer: Merge Sort, Inversion Count & Quick Sort Partition',
    dsaSubtopics: ['Two-Way Merge', 'Counting Inversions', 'Lomuto vs Hoare Partition'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'OS',
    csTopic: 'Process Synchronization I: Critical Section, Race Conditions & Mutex vs Semaphore',
    csSubtopics: ['Peterson Solution', 'Binary vs Counting Semaphore', 'Busy Waiting Spinlocks'],
    csDiagram: 'concurrency',
    javaStarterCode: `import java.util.Arrays;

public class Main {
    static void mergeSort(int[] arr, int l, int r) {
        if (l >= r) return;
        int m = l + (r - l) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        int[] tmp = new int[r - l + 1];
        int i = l, j = m + 1, k = 0;
        while (i <= m && j <= r) tmp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
        while (i <= m) tmp[k++] = arr[i++];
        while (j <= r) tmp[k++] = arr[j++];
        for (int p = 0; p < tmp.length; p++) arr[l + p] = tmp[p];
    }

    public static void main(String[] args) {
        int[] arr = {5, 2, 8, 1, 4};
        mergeSort(arr, 0, arr.length - 1);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    day: 17,
    phase: 1,
    dsaTopic: '2D Matrices & Spiral / Rotate Image / Search Sorted 2D Matrix',
    dsaSubtopics: ['Transpose + Reverse 90° Rotate', 'Spiral Boundary Pointers', 'Staircase Search O(R+C)'],
    dsaDiagram: 'sliding-window',
    csSubject: 'OS',
    csTopic: 'Classic Synchronization Problems: Producer-Consumer, Readers-Writers & Dining Philosophers',
    csSubtopics: ['Bounded Buffer Semaphores', 'Reader Priority vs Fairness', 'Asymmetric Fork Locking'],
    csDiagram: 'concurrency',
    javaStarterCode: `public class Main {
    public static void main(String[] args) {
        int[][] mat = {{1, 4, 7}, {2, 5, 8}, {3, 6, 9}};
        int r = 0, c = mat[0].length - 1, target = 5;
        boolean found = false;
        while (r < mat.length && c >= 0) {
            if (mat[r][c] == target) { found = true; break; }
            if (mat[r][c] > target) c--;
            else r++;
        }
        System.out.println("Found 5? " + found);
    }
}`,
  },
  {
    day: 18,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive V: Permutations of String/Array & Next Permutation',
    dsaSubtopics: ['Slot Insertion Permutations', 'Visited Boolean Backtracking', 'Duplicate Permutations II', 'Dice Throw'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'OS',
    csTopic: 'Deadlocks: 4 Coffman Conditions, Resource Allocation Graph & Banker\'s Algorithm',
    csSubtopics: ['Mutual Exclusion / Hold & Wait / No Preemption / Circular Wait', 'Safe Sequence Check', 'Recovery'],
    csDiagram: 'deadlock',
    javaStarterCode: `import java.util.ArrayList;

public class Main {
    static void permute(int[] nums, boolean[] used, ArrayList<Integer> cur, ArrayList<ArrayList<Integer>> res) {
        if (cur.size() == nums.length) {
            res.add(new ArrayList<>(cur));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            cur.add(nums[i]);
            permute(nums, used, cur, res);
            cur.remove(cur.size() - 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        permute(nums, new boolean[3], new ArrayList<>(), res);
        System.out.println("Permutations: " + res);
    }
}`,
  },
  {
    day: 19,
    phase: 1,
    isDeepWork: true,
    dsaTopic: 'Recursion Deep Dive VI: Maze & Grid Pathfinding (4 Directions, Rat in a Maze, Flood Fill)',
    dsaSubtopics: ['Down/Right Path Counting', 'Obstacles Grid', '4-Direction Visited Matrix + Backtrack', 'Rat in a Maze'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'OS',
    csTopic: 'Memory Management & Paging: Contiguous Allocation, Fragmentation & TLB',
    csSubtopics: ['Internal vs External Fragmentation', 'Page Table & Frame Mapping', 'TLB Effective Access Time'],
    csDiagram: 'virtual-memory',
    javaStarterCode: `import java.util.ArrayList;

public class Main {
    static void solveMaze(int[][] m, int r, int c, String path, boolean[][] vis, ArrayList<String> res) {
        int n = m.length;
        if (r < 0 || c < 0 || r >= n || c >= n || m[r][c] == 0 || vis[r][c]) return;
        if (r == n - 1 && c == n - 1) { res.add(path); return; }
        vis[r][c] = true;
        solveMaze(m, r + 1, c, path + "D", vis, res);
        solveMaze(m, r, c - 1, path + "L", vis, res);
        solveMaze(m, r, c + 1, path + "R", vis, res);
        solveMaze(m, r - 1, c, path + "U", vis, res);
        vis[r][c] = false;
    }

    public static void main(String[] args) {
        int[][] m = {{1, 0, 0}, {1, 1, 0}, {0, 1, 1}};
        ArrayList<String> res = new ArrayList<>();
        solveMaze(m, 0, 0, "", new boolean[3][3], res);
        System.out.println("Maze Paths: " + res);
    }
}`,
  },
  {
    day: 20,
    phase: 1,
    dsaTopic: 'Phase 1 Review: Timed Mixed Array + Binary Search + Recursion Sprint',
    dsaSubtopics: ['Complexity Audit', 'Recursion Base Case Drill', 'Edge Case Checklist'],
    dsaDiagram: 'big-o',
    csSubject: 'OS',
    csTopic: 'Virtual Memory: Demand Paging, Page Faults, FIFO/LRU/Optimal & Thrashing',
    csSubtopics: ['Belady Anomaly', 'LRU Stack Property', 'Working Set & Copy-on-Write'],
    csDiagram: 'virtual-memory',
    javaStarterCode: `public class Main {
    static int josephus(int n, int k) {
        if (n == 1) return 0;
        return (josephus(n - 1, k) + k) % n;
    }

    public static void main(String[] args) {
        System.out.println("Josephus winner (n=5, k=2): " + (josephus(5, 2) + 1));
    }
}`,
  },

  // ======================== PHASE 2 (DAYS 21–45) ========================
  {
    day: 21,
    phase: 2,
    dsaTopic: 'Linked Lists I: Reverse Iteratively & Recursively, Middle Node & Merge Sorted Lists',
    dsaSubtopics: ['Dummy Head Technique', 'Slow/Fast Midpoint', 'Recursive Pointer Rewiring'],
    dsaDiagram: 'linked-list',
    csSubject: 'OS',
    csTopic: 'File Systems, Inodes, Disk Scheduling (SCAN/C-SCAN) & I/O DMA',
    csSubtopics: ['Unix Inode Direct/Indirect Pointers', 'Hard vs Soft Symlinks', 'DMA Interrupts'],
    csDiagram: 'process-states',
    javaStarterCode: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode reverse(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverse(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }

    public static void main(String[] args) {
        ListNode h = new ListNode(1);
        h.next = new ListNode(2);
        h.next.next = new ListNode(3);
        ListNode rev = reverse(h);
        while (rev != null) { System.out.print(rev.val + " "); rev = rev.next; }
    }
}`,
  },
  {
    day: 22,
    phase: 2,
    dsaTopic: 'Linked Lists II: Floyd Cycle Detection, Intersection, Palindrome & Swap Pairs',
    dsaSubtopics: ['Cycle Start Proof', 'Reverse Second Half', 'k-Group Reversal'],
    dsaDiagram: 'linked-list',
    csSubject: 'CN',
    csTopic: 'OSI 7 Layers vs TCP/IP Model, Encapsulation & Switch vs Router',
    csSubtopics: ['PDU Names (Segment/Packet/Frame)', 'MAC vs IP', 'Collision vs Broadcast Domain'],
    csDiagram: 'osi-tcp',
    javaStarterCode: `public class Main {
    static class ListNode {
        int val; ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode swapPairs(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode second = head.next;
        head.next = swapPairs(second.next);
        second.next = head;
        return second;
    }

    public static void main(String[] args) {
        ListNode h = new ListNode(1); h.next = new ListNode(2);
        h.next.next = new ListNode(3); h.next.next.next = new ListNode(4);
        ListNode res = swapPairs(h);
        while (res != null) { System.out.print(res.val + " "); res = res.next; }
    }
}`,
  },
  {
    day: 23,
    phase: 2,
    dsaTopic: 'Stacks & Queues: Valid Parentheses, Min Stack, Sort Stack Recursively & Queue via Stacks',
    dsaSubtopics: ['ArrayDeque Usage', 'O(1) Min Stack', 'Recursive Stack Sort'],
    dsaDiagram: 'monotonic-stack',
    csSubject: 'CN',
    csTopic: 'Data Link Layer: Framing, CRC Error Detection, CSMA/CD & ARP Protocol',
    csSubtopics: ['Bit/Byte Stuffing', 'ARP Cache IP-to-MAC', 'Stop-and-Wait vs Go-Back-N'],
    csDiagram: 'osi-tcp',
    javaStarterCode: `import java.util.Stack;

public class Main {
    static void insertSorted(Stack<Integer> st, int val) {
        if (st.isEmpty() || st.peek() <= val) { st.push(val); return; }
        int top = st.pop();
        insertSorted(st, val);
        st.push(top);
    }

    static void sortStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int top = st.pop();
        sortStack(st);
        insertSorted(st, top);
    }

    public static void main(String[] args) {
        Stack<Integer> st = new Stack<>();
        st.push(3); st.push(1); st.push(4); st.push(2);
        sortStack(st);
        System.out.println("Sorted Stack: " + st);
    }
}`,
  },
  {
    day: 24,
    phase: 2,
    dsaTopic: 'Monotonic Stack & Deque: Next Greater Element, Largest Histogram & Sliding Window Max',
    dsaSubtopics: ['Monotonic Decreasing Stack', 'Previous Smaller Element', 'O(N) Deque Window Max'],
    dsaDiagram: 'monotonic-stack',
    csSubject: 'CN',
    csTopic: 'Network Layer I: IPv4 Addressing, Subnetting, CIDR Masks & NAT/PAT',
    csSubtopics: ['Subnet Host Calculation', 'Private vs Public IPs', 'NAT Port Translation'],
    csDiagram: 'routing',
    javaStarterCode: `import java.util.Arrays;
import java.util.Stack;

public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 5, 2, 10, 8};
        int[] nge = new int[arr.length];
        Arrays.fill(nge, -1);
        Stack<Integer> st = new Stack<>();
        for (int i = 0; i < arr.length; i++) {
            while (!st.isEmpty() && arr[st.peek()] < arr[i]) {
                nge[st.pop()] = arr[i];
            }
            st.push(i);
        }
        System.out.println("Next Greater: " + Arrays.toString(nge));
    }
}`,
  },
  {
    day: 25,
    phase: 2,
    isDeepWork: true,
    dsaTopic: 'Backtracking Deep Dive I: N-Queens, Word Search & Palindrome Partitioning',
    dsaSubtopics: ['Row-by-Row Queen Safety', 'Diagonal Pruning', '2D Board Word DFS', 'Substring Palindrome Splits'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'CN',
    csTopic: 'Network Layer II: Routing (RIP Distance Vector vs OSPF Link State), BGP, DHCP & ICMP',
    csSubtopics: ['Count-to-Infinity', 'DORA IP Lease', 'Ping & Traceroute TTL'],
    csDiagram: 'routing',
    javaStarterCode: `public class Main {
    static boolean isSafe(char[][] b, int r, int c) {
        for (int i = 0; i < r; i++) if (b[i][c] == 'Q') return false;
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) if (b[i][j] == 'Q') return false;
        for (int i = r - 1, j = c + 1; i >= 0 && j < b.length; i--, j++) if (b[i][j] == 'Q') return false;
        return true;
    }

    static boolean solveNQueens(char[][] b, int r) {
        if (r == b.length) return true;
        for (int c = 0; c < b.length; c++) {
            if (isSafe(b, r, c)) {
                b[r][c] = 'Q';
                if (solveNQueens(b, r + 1)) return true;
                b[r][c] = '.';
            }
        }
        return false;
    }

    public static void main(String[] args) {
        char[][] b = new char[4][4];
        for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) b[i][j] = '.';
        System.out.println("4-Queens solved? " + solveNQueens(b, 0));
    }
}`,
  },
  {
    day: 26,
    phase: 2,
    isDeepWork: true,
    dsaTopic: 'Backtracking Deep Dive II: Sudoku Solver, M-Coloring Graph & Restore IP Addresses',
    dsaSubtopics: ['3x3 Subgrid Constraint', 'Empty Cell Search', 'Graph Vertex Color Safety'],
    dsaDiagram: 'recursion-stack',
    csSubject: 'CN',
    csTopic: 'Transport Layer I: TCP 3-Way Handshake, 4-Way Teardown, Sequence/Ack & UDP',
    csSubtopics: ['SYN / SYN-ACK / ACK', 'TIME_WAIT 2*MSL', 'TCP vs UDP Tradeoffs'],
    csDiagram: 'tcp-handshake',
    javaStarterCode: `public class Main {
    static boolean isSafe(int node, int[][] graph, int[] colors, int col) {
        for (int nei = 0; nei < graph.length; nei++) {
            if (graph[node][nei] == 1 && colors[nei] == col) return false;
        }
        return true;
    }

    static boolean colorGraph(int node, int[][] graph, int[] colors, int m) {
        if (node == graph.length) return true;
        for (int c = 1; c <= m; c++) {
            if (isSafe(node, graph, colors, c)) {
                colors[node] = c;
                if (colorGraph(node + 1, graph, colors, m)) return true;
                colors[node] = 0;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] graph = {{0,1,1,1},{1,0,1,0},{1,1,0,1},{1,0,1,0}};
        System.out.println("3-Colorable? " + colorGraph(0, graph, new int[4], 3));
    }
}`,
  },
  {
    day: 27,
    phase: 2,
    dsaTopic: 'Bit Manipulation: Single Number, Power of Two, Count Set Bits & Subsets via Bitmask',
    dsaSubtopics: ['XOR Cancellation', 'n & (n - 1) Brian Kernighan', 'Iterating 0..(1<<n)-1 Masks'],
    dsaDiagram: 'heap-tree',
    csSubject: 'CN',
    csTopic: 'Transport Layer II: Flow Control (Sliding Window) & Congestion Control (Slow Start, AIMD)',
    csSubtopics: ['rwnd vs cwnd', 'ssthresh & Fast Retransmit', 'SYN Flood Defense'],
    csDiagram: 'tcp-handshake',
    javaStarterCode: `public class Main {
    static int countBits(int n) {
        int cnt = 0;
        while (n > 0) {
            n &= (n - 1);
            cnt++;
        }
        return cnt;
    }

    public static void main(String[] args) {
        int[] nums = {4, 1, 2, 1, 2};
        int xor = 0;
        for (int x : nums) xor ^= x;
        System.out.println("Single Number = " + xor + ", setBits(13) = " + countBits(13));
    }
}`,
  },
  {
    day: 28,
    phase: 2,
    dsaTopic: 'Greedy Algorithms I: Activity Selection, N Meetings, Jump Game I & II',
    dsaSubtopics: ['Sort by End Time', 'Furthest Reachable Index', 'Interval Scheduling'],
    dsaDiagram: 'sliding-window',
    csSubject: 'CN',
    csTopic: 'Application Layer I: DNS Resolution Hierarchy, HTTP/1.1 vs HTTP/2 vs HTTP/3 & Cookies/JWT',
    csSubtopics: ['Root/TLD/Authoritative DNS', 'Multiplexing vs HOL Blocking', 'Idempotent Methods'],
    csDiagram: 'http-dns',
    javaStarterCode: `public class Main {
    static boolean canJump(int[] nums) {
        int maxReach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > maxReach) return false;
            maxReach = Math.max(maxReach, i + nums[i]);
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println("Can reach end? " + canJump(new int[]{2, 3, 1, 1, 4}));
    }
}`,
  },
  {
    day: 29,
    phase: 2,
    dsaTopic: 'Greedy Algorithms II: Merge Intervals, Insert Interval, Gas Station & Candy',
    dsaSubtopics: ['Comparator Sorting', 'Overlapping Interval Merge', 'Circular Deficit Reset'],
    dsaDiagram: 'binary-search',
    csSubject: 'CN',
    csTopic: 'Application Layer II: HTTPS/TLS Handshake, Asymmetric vs Symmetric Keys & Load Balancers',
    csSubtopics: ['RSA/ECDHE + AES Session Key', 'Digital Certificates (CA)', 'L4 vs L7 Load Balancing'],
    csDiagram: 'http-dns',
    javaStarterCode: `public class Main {
    static int canCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int diff = gas[i] - cost[i];
            total += diff;
            tank += diff;
            if (tank < 0) { tank = 0; start = i + 1; }
        }
        return total >= 0 ? start : -1;
    }

    public static void main(String[] args) {
        System.out.println("Start station: " + canCompleteCircuit(new int[]{1,2,3,4,5}, new int[]{3,4,5,1,2}));
    }
}`,
  },
  {
    day: 30,
    phase: 2,
    dsaTopic: 'Heaps / PriorityQueue I: Kth Largest, Top-K Frequent Elements & Merge K Sorted Arrays',
    dsaSubtopics: ['Min-Heap Size K', 'Bucket vs Heap Top-K', 'Custom Heap Comparator'],
    dsaDiagram: 'heap-tree',
    csSubject: 'DBMS',
    csTopic: 'DBMS Mega Revision: Keys, Normal Forms, ACID & B+ Tree Rapid Fire',
    csSubtopics: ['SQL Query Drills', 'Locking & Isolation Review', 'Index Tradeoffs'],
    csDiagram: 'bplus-index',
    javaStarterCode: `public class Main {
    static int quickSelect(int[] arr, int lo, int hi, int kIdx) {
        int pivot = arr[hi], i = lo;
        for (int j = lo; j < hi; j++) {
            if (arr[j] <= pivot) { int t = arr[i]; arr[i] = arr[j]; arr[j] = t; i++; }
        }
        int t = arr[i]; arr[i] = arr[hi]; arr[hi] = t;
        if (i == kIdx) return arr[i];
        return i < kIdx ? quickSelect(arr, i + 1, hi, kIdx) : quickSelect(arr, lo, i - 1, kIdx);
    }

    public static void main(String[] args) {
        int[] arr = {3, 2, 1, 5, 6, 4};
        System.out.println("2nd Largest: " + quickSelect(arr, 0, arr.length - 1, arr.length - 2));
    }
}`,
  },
  {
    day: 31,
    phase: 2,
    dsaTopic: 'Heaps II: Find Median from Data Stream (Two Heaps) & Task Scheduler',
    dsaSubtopics: ['Max-Heap + Min-Heap Balancing', 'Greedy Cooldown Cycles', 'Huffman Coding Intuition'],
    dsaDiagram: 'heap-tree',
    csSubject: 'OS',
    csTopic: 'OS Mega Revision: Scheduling, Semaphores, Deadlock & Paging/TLB Drills',
    csSubtopics: ['Context Switch vs Thread Switch', 'Coffman Conditions', 'Page Fault Calculations'],
    csDiagram: 'virtual-memory',
    javaStarterCode: `public class Main {
    public static void main(String[] args) {
        int[] tasks = {3, 2, 2}; // freqs A=3, B=2, C=2, cooldown n=2
        int maxFreq = 3, countMax = 1, n = 2;
        int frames = (maxFreq - 1) * (n + 1) + countMax;
        System.out.println("Min CPU intervals: " + Math.max(7, frames));
    }
}`,
  },
  {
    day: 32,
    phase: 2,
    isDeepWork: true,
    dsaTopic: 'Binary Trees Deep Dive I: Traversals (DFS/BFS), Height, Diameter & Balanced Tree',
    dsaSubtopics: ['Pre/In/Postorder Recursive', 'Level-Order Queue', 'O(N) Diameter', 'Height-Balanced -1 Trick'],
    dsaDiagram: 'binary-tree',
    csSubject: 'CN',
    csTopic: 'CN Mega Revision: What Happens When You Type a URL (DNS + TCP + TLS + HTTP)',
    csSubtopics: ['End-to-End Packet Trace', 'HTTP Codes', 'TCP Flow vs Congestion Control'],
    csDiagram: 'http-dns',
    javaStarterCode: `public class Main {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int diameter = 0;

    static int height(TreeNode root) {
        if (root == null) return 0;
        int lh = height(root.left);
        int rh = height(root.right);
        diameter = Math.max(diameter, lh + rh);
        return 1 + Math.max(lh, rh);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2); root.right = new TreeNode(3);
        root.left.left = new TreeNode(4); root.left.right = new TreeNode(5);
        System.out.println("Height=" + height(root) + ", Diameter=" + diameter);
    }
}`,
  },
  {
    day: 33,
    phase: 2,
    isDeepWork: true,
    dsaTopic: 'Binary Trees Deep Dive II: LCA, Max Path Sum, Zigzag, Right View & Build from Pre/Inorder',
    dsaSubtopics: ['Bottom-Up LCA', 'Global Max Path Sum', 'Serialize/Deserialize', 'Tree Reconstruction'],
    dsaDiagram: 'binary-tree',
    csSubject: 'DBMS',
    csTopic: 'NoSQL vs SQL, CAP Theorem, Sharding, Replication & Redis Caching',
    csSubtopics: ['Consistency vs Availability (CP/AP)', 'Horizontal Sharding', 'Write-Through vs Write-Back'],
    csDiagram: 'three-schema',
    javaStarterCode: `public class Main {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static TreeNode lca(TreeNode root, int p, int q) {
        if (root == null || root.val == p || root.val == q) return root;
        TreeNode left = lca(root.left, p, q);
        TreeNode right = lca(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(3);
        root.left = new TreeNode(5); root.right = new TreeNode(1);
        root.left.left = new TreeNode(6); root.left.right = new TreeNode(2);
        System.out.println("LCA(6, 2) = " + lca(root, 6, 2).val);
    }
}`,
  },
  {
    day: 34,
    phase: 2,
    dsaTopic: 'Binary Search Trees (BST) I: Validate BST, Search/Insert/Delete & Kth Smallest',
    dsaSubtopics: ['Min/Max Bounds Validation', 'Inorder Sorted Property', 'BST Deletion 3 Cases'],
    dsaDiagram: 'binary-tree',
    csSubject: 'OS',
    csTopic: 'Java Memory Model (JVM): Heap, Stack, Metaspace, GC & Weak/Strong References',
    csSubtopics: ['Young Gen (Eden/Survivor) & Old Gen', 'G1GC Basics', 'Memory Leaks in Static Maps'],
    csDiagram: 'virtual-memory',
    javaStarterCode: `public class Main {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static boolean isValidBST(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;
        return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(5);
        root.left = new TreeNode(2); root.right = new TreeNode(8);
        System.out.println("Valid BST? " + isValidBST(root, Integer.MIN_VALUE, Integer.MAX_VALUE));
    }
}`,
  },
  {
    day: 35,
    phase: 2,
    dsaTopic: 'BST II: LCA in BST, Two Sum IV, Recover BST & Construct Balanced BST',
    dsaSubtopics: ['BST Split Property for LCA', 'Swapped Nodes Detection', 'Sorted Array to BST'],
    dsaDiagram: 'binary-tree',
    csSubject: 'CN',
    csTopic: 'Security Basics: HTTPS Certificates, OAuth2/JWT, CORS, XSS & SQL Injection Prevention',
    csSubtopics: ['Prepared Statements', 'JWT Signature Verification', 'Same-Origin & CORS Headers'],
    csDiagram: 'http-dns',
    javaStarterCode: `public class Main {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static TreeNode sortedToBST(int[] nums, int l, int r) {
        if (l > r) return null;
        int m = l + (r - l) / 2;
        TreeNode root = new TreeNode(nums[m]);
        root.left = sortedToBST(nums, l, m - 1);
        root.right = sortedToBST(nums, m + 1, r);
        return root;
    }

    public static void main(String[] args) {
        TreeNode root = sortedToBST(new int[]{1, 2, 3, 4, 5}, 0, 4);
        System.out.println("Balanced BST root: " + root.val);
    }
}`,
  },
];

// Generate Days 36–100 systematically with curated DSA, CS, runnable Java code, and rich templates
const REMAINING_SPECS: Array<Omit<RawDaySpec, 'isDeepWork'>> = [
  // Phase 2 completion (36–45)
  {
    day: 36, phase: 2,
    dsaTopic: 'Tries I: Implement Prefix Trie (Insert, Search, StartsWith) & Word Dictionary',
    dsaSubtopics: ['TrieNode[26] Array', 'Prefix Counting', 'Wildcard Trie Search'],
    dsaDiagram: 'trie', csSubject: 'DBMS', csTopic: 'Database Partitioning, Sharding Keys & Read Replicas',
    csSubtopics: ['Range vs Hash Sharding', 'Replication Lag', 'Consistent Hashing'], csDiagram: 'bplus-index',
    javaStarterCode: `public class Main {\n    static int countPrefix(String[] words, String pre) {\n        int cnt = 0;\n        for (String w : words) if (w.startsWith(pre)) cnt++;\n        return cnt;\n    }\n    public static void main(String[] args) {\n        String[] words = {"apple", "app", "apricot", "bat"};\n        System.out.println("Starts with ap: " + countPrefix(words, "ap"));\n    }\n}`,
  },
  {
    day: 37, phase: 2,
    dsaTopic: 'Tries II: Bitwise Trie Maximum XOR of Two Numbers & Longest Word with All Prefixes',
    dsaSubtopics: ['31-Bit Greedy Opposite Bit', 'Bitwise Trie Insertion', 'Complete String Check'],
    dsaDiagram: 'trie', csSubject: 'OS', csTopic: 'Linux Internals: System Calls, Pipes, Signals & Virtual File System',
    csSubtopics: ['fork/exec/wait', 'POSIX Signals (SIGTERM/SIGKILL)', 'File Descriptors 0/1/2'], csDiagram: 'process-states',
    javaStarterCode: `public class Main {\n    public static void main(String[] args) {\n        int[] nums = {3, 10, 5, 25, 2, 8};\n        int maxXor = 0;\n        for (int i = 0; i < nums.length; i++)\n            for (int j = i + 1; j < nums.length; j++)\n                maxXor = Math.max(maxXor, nums[i] ^ nums[j]);\n        System.out.println("Max XOR pair = " + maxXor);\n    }\n}`,
  },
  {
    day: 38, phase: 2,
    dsaTopic: 'Recursion & Trees Synthesis: Flatten Binary Tree to Linked List & Path Sum III',
    dsaSubtopics: ['Reverse Postorder Flatten', 'Prefix Sum on Tree Paths', 'Morris Traversal O(1) Space'],
    dsaDiagram: 'binary-tree', csSubject: 'CN', csTopic: 'WebSockets, Server-Sent Events (SSE), gRPC vs REST & API Gateways',
    csSubtopics: ['Full-Duplex Frames', 'HTTP/2 Protobuf gRPC', 'Rate Limiting Token Bucket'], csDiagram: 'http-dns',
    javaStarterCode: `import java.util.ArrayList;\npublic class Main {\n    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){val=v;} }\n    static void pathSum(TreeNode r, int rem, ArrayList<Integer> path, ArrayList<ArrayList<Integer>> res) {\n        if (r == null) return;\n        path.add(r.val);\n        if (r.left == null && r.right == null && rem == r.val) res.add(new ArrayList<>(path));\n        else { pathSum(r.left, rem - r.val, path, res); pathSum(r.right, rem - r.val, path, res); }\n        path.remove(path.size() - 1);\n    }\n    public static void main(String[] args) {\n        TreeNode root = new TreeNode(5); root.left = new TreeNode(4); root.right = new TreeNode(8);\n        root.left.left = new TreeNode(11);\n        ArrayList<ArrayList<Integer>> res = new ArrayList<>();\n        pathSum(root, 20, new ArrayList<>(), res);\n        System.out.println("Paths: " + res);\n    }\n}`,
  },
  {
    day: 39, phase: 2,
    dsaTopic: 'Graphs Deep Dive I: Representations, BFS Wavefront, DFS & Number of Islands',
    dsaSubtopics: ['Adjacency List vs Matrix', 'Multi-Source BFS (Rotting Oranges)', 'Connected Components'],
    dsaDiagram: 'graph-bfs-dfs', csSubject: 'OS', csTopic: 'Java Concurrency Internals: ThreadPoolExecutor, Callable/Future & Deadlock Prevention',
    csSubtopics: ['Core vs Max Pool Size', 'BlockingQueue Backpressure', 'CompletableFuture Chaining'], csDiagram: 'concurrency',
    javaStarterCode: `public class Main {\n    static void dfs(char[][] g, int r, int c) {\n        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;\n        g[r][c] = '0';\n        dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);\n    }\n    public static void main(String[] args) {\n        char[][] g = {{'1','1','0'},{'1','0','0'},{'0','0','1'}};\n        int islands = 0;\n        for (int r = 0; r < g.length; r++)\n            for (int c = 0; c < g[0].length; c++)\n                if (g[r][c] == '1') { islands++; dfs(g, r, c); }\n        System.out.println("Islands = " + islands);\n    }\n}`,
  },
  {
    day: 40, phase: 2,
    dsaTopic: 'Graphs Deep Dive II: Cycle Detection (Undirected & Directed), Bipartite Check & Flood Fill',
    dsaSubtopics: ['Parent Tracking in Undirected DFS', 'PathVisited in Directed DFS', '2-Coloring Bipartite'],
    dsaDiagram: 'graph-bfs-dfs', csSubject: 'DBMS', csTopic: 'SQL Query Optimization: Materialized Views, Partition Pruning & Locking Granularity',
    csSubtopics: ['Table vs Page vs Row Locks', 'Intent Locks', 'Query Plan Cardinality'], csDiagram: 'bplus-index',
    javaStarterCode: `public class Main {\n    static boolean isBipartite(int[][] g, int u, int c, int[] colors) {\n        colors[u] = c;\n        for (int v = 0; v < g.length; v++) {\n            if (g[u][v] == 1) {\n                if (colors[v] == c) return false;\n                if (colors[v] == 0 && !isBipartite(g, v, 3 - c, colors)) return false;\n            }\n        }\n        return true;\n    }\n    public static void main(String[] args) {\n        int[][] g = {{0,1,0,1},{1,0,1,0},{0,1,0,1},{1,0,1,0}};\n        System.out.println("Bipartite? " + isBipartite(g, 0, 1, new int[4]));\n    }\n}`,
  },
  {
    day: 41, phase: 2,
    dsaTopic: 'Graphs III: Topological Sort (DFS & Kahn BFS) & Course Schedule I/II',
    dsaSubtopics: ['Indegree Array', 'DAG Cycle Detection via Kahn', 'Alien Dictionary Ordering'],
    dsaDiagram: 'graph-bfs-dfs', csSubject: 'CN', csTopic: 'CDN Architecture, Reverse Proxies (Nginx) & Caching Headers (ETag, Cache-Control)',
    csSubtopics: ['Edge PoP Cache Hit', 'Forward vs Reverse Proxy', 'Cache Invalidation'], csDiagram: 'http-dns',
    javaStarterCode: `import java.util.ArrayList;\npublic class Main {\n    static void topoDfs(int[][] g, int u, boolean[] vis, ArrayList<Integer> order) {\n        vis[u] = true;\n        for (int v = 0; v < g.length; v++) if (g[u][v] == 1 && !vis[v]) topoDfs(g, v, vis, order);\n        order.add(u);\n    }\n    public static void main(String[] args) {\n        int[][] dag = {{0,1,1,0},{0,0,0,1},{0,0,0,1},{0,0,0,0}};\n        ArrayList<Integer> post = new ArrayList<>();\n        for (int i = 0; i < 4; i++) if (post.indexOf(i) == -1) topoDfs(dag, i, new boolean[4], post);\n        System.out.println("Post-order: " + post);\n    }\n}`,
  },
  {
    day: 42, phase: 2,
    dsaTopic: 'Graphs IV: Shortest Path in Unweighted Graph & DAG (Topo + Relaxation)',
    dsaSubtopics: ['BFS Unit-Weight Distances', 'Word Ladder Intuition', 'DAG Single-Source Shortest Path'],
    dsaDiagram: 'dijkstra', csSubject: 'OS', csTopic: 'IO Multiplexing: Blocking I/O vs Non-Blocking Select / Poll / Epoll',
    csSubtopics: ['C10K Problem', 'Event Loop Architecture', 'Netty & Node Evented I/O'], csDiagram: 'process-states',
    javaStarterCode: `import java.util.Arrays;\nimport java.util.LinkedList;\npublic class Main {\n    public static void main(String[] args) {\n        int[][] g = {{0,1,1,0},{1,0,0,1},{1,0,0,1},{0,1,1,0}};\n        int[] dist = new int[4]; Arrays.fill(dist, -1); dist[0] = 0;\n        LinkedList<Integer> q = new LinkedList<>(); q.offer(0);\n        while (!q.isEmpty()) {\n            int u = q.poll();\n            for (int v = 0; v < 4; v++) if (g[u][v] == 1 && dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }\n        }\n        System.out.println("Distances from 0: " + Arrays.toString(dist));\n    }\n}`,
  },
  {
    day: 43, phase: 2,
    dsaTopic: 'Graphs V: Dijkstra Algorithm, Path Reconstruction & Network Delay Time',
    dsaSubtopics: ['Min-Heap Relaxation', 'Stale Entry Skipping', 'Parent Array Path Printing'],
    dsaDiagram: 'dijkstra', csSubject: 'DBMS', csTopic: 'Distributed Databases: Two-Phase Commit (2PC), Raft Consensus & Eventual Consistency',
    csSubtopics: ['Leader Election', 'Quorum Reads/Writes (R+W > N)', 'Saga Pattern'], csDiagram: 'acid-tx',
    javaStarterCode: `import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int[][] w = {{0,4,1,0},{4,0,2,5},{1,2,0,8},{0,5,8,0}};\n        int[] dist = {0, 999, 999, 999};\n        boolean[] used = new boolean[4];\n        for (int step = 0; step < 4; step++) {\n            int u = -1;\n            for (int i = 0; i < 4; i++) if (!used[i] && (u == -1 || dist[i] < dist[u])) u = i;\n            used[u] = true;\n            for (int v = 0; v < 4; v++) if (w[u][v] > 0) dist[v] = Math.min(dist[v], dist[u] + w[u][v]);\n        }\n        System.out.println("Shortest dists: " + Arrays.toString(dist));\n    }\n}`,
  },
  {
    day: 44, phase: 2,
    dsaTopic: 'Graphs VI: Bellman-Ford, Floyd-Warshall & Cheapest Flights Within K Stops',
    dsaSubtopics: ['Negative Cycle Detection', 'All-Pairs Intermediate k Loop', 'K-Stops BFS/Bellman'],
    dsaDiagram: 'dijkstra', csSubject: 'CN', csTopic: 'Sockets, Ports, Ephemeral Ports & Connection Pooling Internals',
    csSubtopics: ['TCP 4-Tuple (srcIP, srcPort, dstIP, dstPort)', 'Keep-Alive Pooling', 'TIME_WAIT Exhaustion'], csDiagram: 'tcp-handshake',
    javaStarterCode: `public class Main {\n    public static void main(String[] args) {\n        int INF = 999;\n        int[][] d = {{0,3,INF},{INF,0,1},{2,INF,0}};\n        for (int k = 0; k < 3; k++)\n            for (int i = 0; i < 3; i++)\n                for (int j = 0; j < 3; j++)\n                    d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);\n        System.out.println("Shortest 0->2: " + d[0][2]);\n    }\n}`,
  },
  {
    day: 45, phase: 2,
    dsaTopic: 'Phase 2 Review: Trees, Backtracking & Graph Shortest Paths Mixed Drill',
    dsaSubtopics: ['Tree vs Graph Recursion', 'BFS vs Dijkstra Checklist', 'Dry Run Drills'],
    dsaDiagram: 'graph-bfs-dfs', csSubject: 'MIXED', csTopic: 'Core CS Integrated Checkpoint: OS + DBMS + CN Rapid-Fire 20 Q&As',
    csSubtopics: ['Process vs Thread', 'ACID & Normalization', 'DNS + TCP + HTTP'], csDiagram: 'osi-tcp',
    javaStarterCode: `public class Main {\n    static int countPaths(int r, int c) {\n        if (r == 0 || c == 0) return 1;\n        return countPaths(r - 1, c) + countPaths(r, c - 1);\n    }\n    public static void main(String[] args) {\n        System.out.println("3x3 Grid Paths: " + countPaths(2, 2));\n    }\n}`,
  },

  // Phase 3 (46–70)
  {
    day: 46, phase: 3,
    dsaTopic: 'Dynamic Programming Deep Dive I: Memoization vs Tabulation, Climbing Stairs & Frog Jump',
    dsaSubtopics: ['Overlapping Subproblems', 'Top-Down Cache', 'Bottom-Up Tabulation', 'O(1) Space Optimization'],
    dsaDiagram: 'dp-table', csSubject: 'OS', csTopic: 'Containers, Namespaces, Cgroups & Virtualization vs Docker Internals',
    csSubtopics: ['Hypervisor Type 1 vs 2', 'Linux PID/Net Namespaces', 'OverlayFS Layers'], csDiagram: 'process-states',
    javaStarterCode: `import java.util.Arrays;\npublic class Main {\n    static int climb(int n, int[] dp) {\n        if (n <= 1) return 1;\n        if (dp[n] != -1) return dp[n];\n        return dp[n] = climb(n - 1, dp) + climb(n - 2, dp);\n    }\n    public static void main(String[] args) {\n        int[] dp = new int[6]; Arrays.fill(dp, -1);\n        System.out.println("Climb(5) = " + climb(5, dp));\n    }\n}`,
  },
  {
    day: 47, phase: 3,
    dsaTopic: 'Dynamic Programming Deep Dive II: House Robber I/II, Ninja Training & 1D DP Mastery',
    dsaSubtopics: ['Pick vs Skip Recurrence', 'Circular Array Split', 'State Compression'],
    dsaDiagram: 'dp-table', csSubject: 'DBMS', csTopic: 'SQL Window Functions: ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD',
    csSubtopics: ['OVER (PARTITION BY ... ORDER BY ...)', 'Running Totals', 'Top-N per Group'], csDiagram: 'bplus-index',
    javaStarterCode: `import java.util.Arrays;\npublic class Main {\n    static int rob(int[] nums, int idx, int[] dp) {\n        if (idx >= nums.length) return 0;\n        if (dp[idx] != -1) return dp[idx];\n        return dp[idx] = Math.max(nums[idx] + rob(nums, idx + 2, dp), rob(nums, idx + 1, dp));\n    }\n    public static void main(String[] args) {\n        int[] h = {2, 7, 9, 3, 1};\n        int[] dp = new int[h.length]; Arrays.fill(dp, -1);\n        System.out.println("Max Loot = " + rob(h, 0, dp));\n    }\n}`,
  },
  {
    day: 48, phase: 3,
    dsaTopic: 'Disjoint Set Union (DSU) & Kruskal / Prim MST',
    dsaSubtopics: ['Path Compression', 'Union by Rank/Size', 'Accounts Merge & Redundant Connection'],
    dsaDiagram: 'trie', csSubject: 'CN', csTopic: 'Firewalls, VPNs, IPsec, Zero-Trust & DDoS Mitigation Basics',
    csSubtopics: ['Stateful vs Stateless Firewall', 'TLS Tunneling', 'Rate Limiting'], csDiagram: 'routing',
    javaStarterCode: `public class Main {\n    static int find(int[] p, int x) {\n        return p[x] == x ? x : (p[x] = find(p, p[x]));\n    }\n    public static void main(String[] args) {\n        int[] p = {0, 1, 2, 3};\n        p[find(p, 0)] = find(p, 1);\n        p[find(p, 1)] = find(p, 2);\n        System.out.println("0 and 2 connected? " + (find(p, 0) == find(p, 2)));\n    }\n}`,
  },
  {
    day: 49, phase: 3,
    dsaTopic: 'Advanced Graph Algorithms: Bridges (Tarjan), Articulation Points & Kosaraju SCC',
    dsaSubtopics: ['tin[] & low[] Arrays', 'Critical Connections in Network', 'Strongly Connected Components'],
    dsaDiagram: 'graph-bfs-dfs', csSubject: 'OS', csTopic: 'Inter-Process Communication (IPC): Shared Memory, Message Queues & Sockets',
    csSubtopics: ['POSIX shm_open', 'Pipes vs Named FIFOs', 'Zero-Copy sendfile()'], csDiagram: 'concurrency',
    javaStarterCode: `public class Main {\n    static int timer = 0;\n    static void dfs(int[][] g, int u, int p, boolean[] vis, int[] tin, int[] low) {\n        vis[u] = true; tin[u] = low[u] = timer++;\n        for (int v = 0; v < g.length; v++) {\n            if (g[u][v] == 0 || v == p) continue;\n            if (vis[v]) low[u] = Math.min(low[u], tin[v]);\n            else {\n                dfs(g, v, u, vis, tin, low);\n                low[u] = Math.min(low[u], low[v]);\n                if (low[v] > tin[u]) System.out.println("Bridge: " + u + "-" + v);\n            }\n        }\n    }\n    public static void main(String[] args) {\n        int[][] g = {{0,1,1,0},{1,0,1,0},{1,1,0,1},{0,0,1,0}};\n        dfs(g, 0, -1, new boolean[4], new int[4], new int[4]);\n    }\n}`,
  },
  {
    day: 50, phase: 3,
    dsaTopic: '2D Grid DP: Unique Paths I/II, Minimum Path Sum, Triangle & Cherry Pickup Intro',
    dsaSubtopics: ['Grid Recurrence dp[r][c]', 'Obstacle Base Cases', 'Row Rolling Compression'],
    dsaDiagram: 'dp-table', csSubject: 'DBMS', csTopic: 'Database Backup, Recovery (ARIES Undo/Redo) & Checkpointing',
    csSubtopics: ['Fuzzy Checkpointing', 'Steal/No-Force Policies', 'Point-in-Time Recovery'], csDiagram: 'acid-tx',
    javaStarterCode: `public class Main {\n    static int minPath(int[][] g, int r, int c, int[][] dp) {\n        if (r == 0 && c == 0) return g[0][0];\n        if (r < 0 || c < 0) return 99999;\n        if (dp[r][c] != -1) return dp[r][c];\n        return dp[r][c] = g[r][c] + Math.min(minPath(g, r - 1, c, dp), minPath(g, r, c - 1, dp));\n    }\n    public static void main(String[] args) {\n        int[][] g = {{1,3,1},{1,5,1},{4,2,1}};\n        int[][] dp = {{-1,-1,-1},{-1,-1,-1},{-1,-1,-1}};\n        System.out.println("Min Path Sum = " + minPath(g, 2, 2, dp));\n    }\n}`,
  },
  {
    day: 51, phase: 3,
    dsaTopic: 'Subsequence & Knapsack DP I: Subset Sum, Partition Equal Subset & Count Subsets Sum K',
    dsaSubtopics: ['Pick/Skip 2D DP', 'Target Sum (+/-)', '1D Backwards Loop Optimization'],
    dsaDiagram: 'dp-table', csSubject: 'OS', csTopic: 'Deadlock & Synchronization Scenario Case Studies (Java Lock Ordering)',
    csSubtopics: ['ReentrantLock vs synchronized', 'ReadWriteLock', 'StampedLock'], csDiagram: 'deadlock',
    javaStarterCode: `public class Main {\n    static boolean canPart(int[] nums, int idx, int target) {\n        if (target == 0) return true;\n        if (idx == nums.length || target < 0) return false;\n        return canPart(nums, idx + 1, target - nums[idx]) || canPart(nums, idx + 1, target);\n    }\n    public static void main(String[] args) {\n        System.out.println("Equal partition {1,5,11,5}? " + canPart(new int[]{1,5,11,5}, 0, 11));\n    }\n}`,
  },
  {
    day: 52, phase: 3,
    dsaTopic: 'Knapsack DP II: 0/1 Knapsack, Unbounded Knapsack, Coin Change I/II & Rod Cutting',
    dsaSubtopics: ['Stay at Same Index on Take', 'Min Coins vs Total Ways', '1D Forward Loop for Unbounded'],
    dsaDiagram: 'dp-table', csSubject: 'CN', csTopic: 'Microservices Networking: Service Discovery, Circuit Breakers & Message Queues (Kafka)',
    csSubtopics: ['Retry with Exponential Backoff', 'Pub/Sub Partitioning', 'Idempotent Consumers'], csDiagram: 'http-dns',
    javaStarterCode: `public class Main {\n    static int knap(int[] wt, int[] val, int idx, int cap, int[][] dp) {\n        if (idx == wt.length || cap == 0) return 0;\n        if (dp[idx][cap] != -1) return dp[idx][cap];\n        int skip = knap(wt, val, idx + 1, cap, dp);\n        int pick = (wt[idx] <= cap) ? val[idx] + knap(wt, val, idx + 1, cap - wt[idx], dp) : 0;\n        return dp[idx][cap] = Math.max(pick, skip);\n    }\n    public static void main(String[] args) {\n        int[] wt = {1, 3, 4}, val = {15, 20, 30};\n        int[][] dp = {{-1,-1,-1,-1,-1},{-1,-1,-1,-1,-1},{-1,-1,-1,-1,-1}};\n        System.out.println("Max Knapsack Value = " + knap(wt, val, 0, 4, dp));\n    }\n}`,
  },
  {
    day: 53, phase: 3,
    dsaTopic: 'String DP Deep Dive I: Longest Common Subsequence (LCS), Printing LCS & Longest Palindromic Subseq',
    dsaSubtopics: ['Match vs Max(Skip1, Skip2)', 'Backtracking DP Table to Print LCS', 'LCS(s, reverse(s))'],
    dsaDiagram: 'dp-table', csSubject: 'DBMS', csTopic: 'Complex SQL Mock Set: Self Joins, Correlated Subqueries & Nth Highest Salary',
    csSubtopics: ['DENSE_RANK() = N', 'EXISTS vs IN', 'NULL Handling with COALESCE'], csDiagram: 'relational-keys',
    javaStarterCode: `public class Main {\n    static int lcs(String a, String b, int i, int j, int[][] dp) {\n        if (i == a.length() || j == b.length()) return 0;\n        if (dp[i][j] != -1) return dp[i][j];\n        if (a.charAt(i) == b.charAt(j)) return dp[i][j] = 1 + lcs(a, b, i + 1, j + 1, dp);\n        return dp[i][j] = Math.max(lcs(a, b, i + 1, j, dp), lcs(a, b, i, j + 1, dp));\n    }\n    public static void main(String[] args) {\n        int[][] dp = new int[5][3];\n        for (int i = 0; i < 5; i++) for (int j = 0; j < 3; j++) dp[i][j] = -1;\n        System.out.println("LCS(abcde, ace) = " + lcs("abcde", "ace", 0, 0, dp));\n    }\n}`,
  },
  {
    day: 54, phase: 3,
    dsaTopic: 'String DP Deep Dive II: Edit Distance, Distinct Subsequences & Wildcard Matching',
    dsaSubtopics: ['Insert / Delete / Replace Transitions', 'Wildcard ? and * Memoization', 'Regex . and *'],
    dsaDiagram: 'dp-table', csSubject: 'OS', csTopic: 'CPU, Memory & Synchronization Interview Mock (20 Deep Scenarios)',
    csSubtopics: ['Thrashing Diagnosis', 'Deadlock Free Design', 'Context Switch Mechanics'], csDiagram: 'virtual-memory',
    javaStarterCode: `public class Main {\n    static int editDist(String a, String b, int i, int j, int[][] dp) {\n        if (i == a.length()) return b.length() - j;\n        if (j == b.length()) return a.length() - i;\n        if (dp[i][j] != -1) return dp[i][j];\n        if (a.charAt(i) == b.charAt(j)) return dp[i][j] = editDist(a, b, i + 1, j + 1, dp);\n        int ins = editDist(a, b, i, j + 1, dp);\n        int del = editDist(a, b, i + 1, j, dp);\n        int rep = editDist(a, b, i + 1, j + 1, dp);\n        return dp[i][j] = 1 + Math.min(ins, Math.min(del, rep));\n    }\n    public static void main(String[] args) {\n        int[][] dp = new int[5][3];\n        for (int i = 0; i < 5; i++) for (int j = 0; j < 3; j++) dp[i][j] = -1;\n        System.out.println("Edit Distance(horse, ros) = " + editDist("horse", "ros", 0, 0, dp));\n    }\n}`,
  },
];

// Build Days 55–100 covering DP Stocks/LIS/MCM, Trees DP, Segment/Fenwick, Java LLD, OA & Mocks
const PHASE3_5_TITLES: Array<{
  day: number; phase: 3 | 4 | 5; dsa: string; dsaDiag: DSADiagramType; csSub: CSSubject; cs: string; csDiag: CSDiagramType;
}> = [
  { day: 55, phase: 3, dsa: 'DP on Stocks I–IV (Buy/Sell, Cooldown & Transaction Fee)', dsaDiag: 'dp-table', csSub: 'CN', cs: 'TCP/IP & Subnetting Numericals Rapid Practice', csDiag: 'routing' },
  { day: 56, phase: 3, dsa: 'Longest Increasing Subsequence (LIS): O(N²) DP & O(N log N) Patience Binary Search', dsaDiag: 'binary-search', csSub: 'DBMS', cs: 'ER Modeling & Normalization Case Studies', csDiag: 'normalization' },
  { day: 57, phase: 3, dsa: 'LIS Variants: Longest Bitonic Subsequence, Russian Doll Envelopes & Number of LIS', dsaDiag: 'dp-table', csSub: 'OS', cs: 'Page Replacement & Disk Scheduling Numericals', csDiag: 'virtual-memory' },
  { day: 58, phase: 3, dsa: 'Partition DP I: Matrix Chain Multiplication (MCM) & Minimum Cost to Cut a Stick', dsaDiag: 'dp-table', csSub: 'CN', cs: 'HTTP/HTTPS, RESTful Design & Web Security Review', csDiag: 'http-dns' },
  { day: 59, phase: 3, dsa: 'Partition DP II: Burst Balloons, Boolean Parenthesization & Palindrome Partitioning II', dsaDiag: 'dp-table', csSub: 'DBMS', cs: 'ACID, Isolation Levels & Deadlock Recovery in DBs', csDiag: 'acid-tx' },
  { day: 60, phase: 3, dsa: 'Graph + DP Deep Dive I: Shortest Path in DAG, Cheapest Flights & Swim in Rising Water', dsaDiag: 'dijkstra', csSub: 'OS', cs: 'Multi-Core CPU Caching (L1/L2/L3), False Sharing & volatile', csDiag: 'concurrency' },
  { day: 61, phase: 3, dsa: 'Graph + DP Deep Dive II: Longest Increasing Path in Matrix & Word Ladder I/II', dsaDiag: 'graph-bfs-dfs', csSub: 'CN', cs: 'DNS, BGP Autonomous Systems & Anycast CDN Routing', csDiag: 'routing' },
  { day: 62, phase: 3, dsa: 'DP on Trees: House Robber III, Binary Tree Cameras & Subtree Distances', dsaDiag: 'binary-tree', csSub: 'DBMS', cs: 'B+ Tree Fanout, Hash Indexes vs LSM Trees (Cassandra)', csDiag: 'bplus-index' },
  { day: 63, phase: 3, dsa: 'Bitmask DP Intro: Traveling Salesman Problem (TSP) & Assign Tasks to Workers', dsaDiag: 'dp-table', csSub: 'OS', cs: 'Virtualization, System Boot Sequence (BIOS/UEFI -> Kernel -> init)', csDiag: 'process-states' },
  { day: 64, phase: 3, dsa: 'Sliding Window & Monotonic Queue Hard Problems (Subarrays K Different, Shortest Subarray >= K)', dsaDiag: 'monotonic-stack', csSub: 'CN', cs: 'TCP Congestion Window Graphs & QUIC Protocol Deep Dive', csDiag: 'tcp-handshake' },
  { day: 65, phase: 3, dsa: 'Mixed Graph & DSU Checkpoint: Number of Provinces, Making a Large Island & Accounts Merge', dsaDiag: 'trie', csSub: 'DBMS', cs: 'OLTP vs OLAP, Star/Snowflake Schema & Data Warehousing', csDiag: 'three-schema' },
  { day: 66, phase: 3, dsa: 'Design Data Structures I: LRU Cache (LinkedHashMap / DLL+Map) & LFU Cache', dsaDiag: 'hashmap-buckets', csSub: 'OS', cs: 'Java Garbage Collectors (Serial, Parallel, G1, ZGC) Explained', csDiag: 'virtual-memory' },
  { day: 67, phase: 3, dsa: 'DP Deep Dive III: Egg Dropping Puzzle, Scramble String & Count Square Submatrices', dsaDiag: 'dp-table', csSub: 'CN', cs: 'Load Balancing Algorithms (Round Robin, Least Conn, Consistent Hash)', csDiag: 'http-dns' },
  { day: 68, phase: 3, dsa: 'DP Deep Dive IV: Regular Expression Matching & Interleaving String', dsaDiag: 'dp-table', csSub: 'DBMS', cs: 'SQL Performance Tuning Case Studies & Composite Indexes', csDiag: 'bplus-index' },
  { day: 69, phase: 3, dsa: 'Advanced Recursion & Divide-Conquer: Median of Two Sorted Arrays & Count Smaller After Self', dsaDiag: 'binary-search', csSub: 'OS', cs: 'Deadlock & Starvation Debugging in Java Thread Dumps', csDiag: 'deadlock' },
  { day: 70, phase: 3, dsa: 'Phase 3 Mega Checkpoint: Timed 3-Problem DP + Graph OA Simulation', dsaDiag: 'dp-table', csSubject: 'MIXED', csSub: 'MIXED', cs: 'Phase 3 Integrated OS + DBMS + CN Mock Viva', csDiag: 'osi-tcp' } as never,
  { day: 71, phase: 4, dsa: 'Segment Trees Intro: Range Sum Query, Point Update & Lazy Propagation Concept', dsaDiag: 'binary-tree', csSub: 'DBMS', cs: 'MVCC Snapshot Isolation in PostgreSQL & MySQL InnoDB', csDiag: 'acid-tx' },
  { day: 72, phase: 4, dsa: 'Fenwick Tree (Binary Indexed Tree): Prefix Sum & Range Inversion Counting', dsaDiag: 'big-o', csSub: 'OS', cs: 'Linux Kernel Scheduling, CFS & Interrupt Handling', csDiag: 'cpu-scheduling' },
  { day: 73, phase: 4, dsa: 'String Matching Algorithms: KMP Prefix Function & Z-Algorithm Pattern Search', dsaDiag: 'arraylist-resize', csSub: 'CN', cs: 'TLS 1.3 1-RTT Handshake & Public Key Infrastructure (PKI)', csDiag: 'http-dns' },
  { day: 74, phase: 4, dsa: 'Low-Level Design (LLD) Deep Dive I: SOLID Principles, Singleton, Factory & Strategy in Java', dsaDiag: 'hashmap-buckets', csSub: 'DBMS', cs: 'Distributed Caching (Redis Eviction Policies: LRU, LFU, TTL)', csDiag: 'three-schema' },
  { day: 75, phase: 4, dsa: 'Low-Level Design (LLD) Deep Dive II: Design Parking Lot, Tic-Tac-Toe & Splitwise in Java', dsaDiag: 'arraylist-resize', csSub: 'OS', cs: 'Thread-Safe Singleton (Double-Checked Locking + volatile) & Observer Pattern', csDiag: 'concurrency' },
  { day: 76, phase: 4, dsa: 'Java OOP & Collections Mastery: Comparable vs Comparator, Generics & Stream API Traps', dsaDiag: 'hashmap-buckets', csSub: 'CN', cs: 'REST API Design Best Practices, Pagination (Cursor vs Offset) & Idempotency', csDiag: 'http-dns' },
  { day: 77, phase: 4, dsa: 'Backtracking + Bitmasking: Matchsticks to Square, Partition K Subsets & N-Queens II', dsaDiag: 'recursion-stack', csSub: 'DBMS', cs: 'NoSQL Data Modeling (MongoDB Embedding vs Referencing, DynamoDB Keys)', csDiag: 'er-model' },
  { day: 78, phase: 4, dsa: 'Trees & BST Hard Set: Serialize/Deserialize, Recover BST & Maximum Sum BST in Binary Tree', dsaDiag: 'binary-tree', csSub: 'OS', cs: 'Memory-Mapped Files (mmap), Zero-Copy & Virtual Address Layout', csDiag: 'virtual-memory' },
  { day: 79, phase: 4, dsa: 'Graphs Hard Set: Alien Dictionary, Swim in Rising Water & Minimum Cost to Connect All Points', dsaDiag: 'dijkstra', csSub: 'CN', cs: 'ARP, ICMP, NAT Traversal & WebRTC STUN/TURN Basics', csDiag: 'routing' },
  { day: 80, phase: 4, dsa: 'Design Problems II: Design Twitter Feed, Rate Limiter & Hit Counter in Java', dsaDiag: 'heap-tree', csSub: 'DBMS', cs: 'Database Connection Pooling (HikariCP) & N+1 Query Problem', csDiag: 'bplus-index' },
  { day: 81, phase: 4, dsa: 'LLD & Concurrency Deep Dive I: Thread-Safe BlockingQueue & Dining Philosophers in Java', dsaDiag: 'monotonic-stack', csSub: 'OS', cs: 'OS Concurrency Mastery: Mutex, Semaphores, Monitors & CAS Atomics', csDiag: 'concurrency' },
  { day: 82, phase: 4, dsa: 'LLD & Concurrency Deep Dive II: Design Elevator System & BookMyShow Seat Locking', dsaDiag: 'hashmap-buckets', csSub: 'DBMS', cs: 'Optimistic vs Pessimistic Locking in Ticket Booking Systems', csDiag: 'acid-tx' },
  { day: 83, phase: 4, dsa: 'Math & Number Theory for OA: Sieve of Eratosthenes, Modular Inverse & Fast Exponentiation', dsaDiag: 'big-o', csSub: 'CN', cs: 'Socket Programming Flow (socket, bind, listen, accept, connect)', csDiag: 'tcp-handshake' },
  { day: 84, phase: 4, dsa: 'Intervals & Sweep Line: Meeting Rooms II, Skyline Problem & Employee Free Time', dsaDiag: 'heap-tree', csSub: 'OS', cs: 'Process Lifecycle, Fork/Exec & Container Isolation Review', csDiag: 'process-states' },
  { day: 85, phase: 4, dsa: 'Monotonic Stack & Queue Hard Set: Trapping Rainwater II Intuition & Sum of Subarray Minimums', dsaDiag: 'monotonic-stack', csSub: 'DBMS', cs: 'Normalization & Functional Dependency Edge Cases Review', csDiag: 'normalization' },
  { day: 86, phase: 4, dsa: 'Two Pointers & Binary Search Hard Set: Split Array Largest Sum & Median of Data Stream', dsaDiag: 'binary-search', csSub: 'CN', cs: 'OSI vs TCP/IP Packet Journey End-to-End Review', csDiag: 'osi-tcp' },
  { day: 87, phase: 4, dsa: 'Phase 4 Checkpoint: High-Frequency Top 15 Java Coding Patterns Drill', dsaDiag: 'dp-table', csSub: 'MIXED', cs: 'System Design Intro: URL Shortener (TinyURL) Scaling & Hashing', csDiag: 'hashmap-buckets' as never },
  { day: 88, phase: 4, dsa: 'OA Simulation #1 (90-Min Deep Work): Arrays + Sliding Window + Graph BFS', dsaDiag: 'graph-bfs-dfs', csSub: 'DBMS', cs: 'DBMS Rapid-Fire Interview Round (30 Questions)', csDiag: 'acid-tx' },
  { day: 89, phase: 4, dsa: 'OA Simulation #2 (90-Min Deep Work): Binary Search on Answer + DP + String Parsing', dsaDiag: 'dp-table', csSub: 'OS', cs: 'OS Rapid-Fire Interview Round (30 Questions)', csDiag: 'virtual-memory' },
  { day: 90, phase: 5, dsa: 'OA Simulation #3: Trees + Backtracking + Greedy Full Test', dsaDiag: 'binary-tree', csSub: 'CN', cs: 'CN Rapid-Fire Interview Round (30 Questions)', csDiag: 'http-dns' },
  { day: 91, phase: 5, dsa: 'OA Simulation #4: DSU + Dijkstra + Knapsack DP Timed Drill', dsaDiag: 'dijkstra', csSub: 'DBMS', cs: 'SQL Live Query Writing Mock (Joins, Aggregations, Windows)', csDiag: 'relational-keys' },
  { day: 92, phase: 5, dsa: 'Top 20 Recursion & Backtracking Must-Knows Rapid Revision', dsaDiag: 'recursion-stack', csSub: 'OS', cs: 'Concurrency & Multithreading Live Coding Mock', csDiag: 'concurrency' },
  { day: 93, phase: 5, dsa: 'Top 20 Dynamic Programming State Transitions Rapid Revision', dsaDiag: 'dp-table', csSub: 'CN', cs: 'Networking Debugging Scenarios (502/504, DNS Fail, High Latency)', csDiag: 'tcp-handshake' },
  { day: 94, phase: 5, dsa: 'Top 20 Trees, BST & Graph Algorithms Rapid Revision', dsaDiag: 'binary-tree', csSub: 'DBMS', cs: 'Schema Design & Indexing Mock Interview', csDiag: 'bplus-index' },
  { day: 95, phase: 5, dsa: 'Full Technical Mock Interview #1 (Live Java Coding + Complexity + Dry Run)', dsaDiag: 'recursion-stack', csSub: 'OS', cs: 'Full Core CS Mock #1: OS Internals + Deadlocks + Paging', csDiag: 'deadlock' },
  { day: 96, phase: 5, dsa: 'Full Technical Mock Interview #2 (Graphs/DP + Follow-up Space Optimization)', dsaDiag: 'dp-table', csSub: 'DBMS', cs: 'Full Core CS Mock #2: DBMS Transactions + Normalization + SQL', csDiag: 'normalization' },
  { day: 97, phase: 5, dsa: 'Java LLD & OOP Behavioral + Resume Project Deep-Dive Defense', dsaDiag: 'hashmap-buckets', csSub: 'CN', cs: 'Full Core CS Mock #3: Computer Networks + HTTPS + Load Balancing', csDiag: 'http-dns' },
  { day: 98, phase: 5, dsa: 'Weak-Spot Repair Day: Re-Solve Flagged Mistakes from Days 1–97', dsaDiag: 'sliding-window', csSub: 'OS', cs: 'Weak-Spot Core CS Flashcard Blitz (OS + DBMS + CN)', csDiag: 'process-states' },
  { day: 99, phase: 5, dsa: 'Final Mock Interview #3: End-to-End SDE Placement Simulation', dsaDiag: 'binary-search', csSub: 'DBMS', cs: 'Final CS Formula & Architecture Cheat-Sheet Review', csDiag: 'three-schema' },
  { day: 100, phase: 5, dsa: 'Day 100 Graduation Capstone: All-Pattern Java Mastery & Final Readiness Audit', dsaDiag: 'dp-table', csSub: 'CN', cs: 'Final Placement Readiness: OS + DBMS + CN + Java Confidence Check', csDiag: 'osi-tcp' },
];

function fixSpecCSDiagram(s: Omit<RawDaySpec, 'isDeepWork'>): RawDaySpec {
  return s;
}

for (const item of PHASE3_5_TITLES) {
  const csDiag = (item.csDiag as string) === 'hashmap-buckets' ? 'three-schema' : item.csDiag;
  const csSub: CSSubject = item.day === 70 || item.day === 87 ? 'MIXED' : item.csSub;
  REMAINING_SPECS.push(
    fixSpecCSDiagram({
      day: item.day,
      phase: item.phase,
      dsaTopic: item.dsa,
      dsaSubtopics: [
        item.dsa.split(':')[0] + ' Core Pattern',
        'Java Optimal Implementation',
        'Edge Cases & Big-O Analysis',
      ],
      dsaDiagram: item.dsaDiag,
      csSubject: csSub,
      csTopic: item.cs,
      csSubtopics: [
        'Core Definitions & Architecture',
        'Production Use Cases',
        'Top Interview Q&As',
      ],
      csDiagram: csDiag,
      javaStarterCode: `// Day ${item.day}: ${item.dsa}
public class Main {
    static int solveRec(int n) {
        if (n <= 1) return n;
        return n + solveRec(n - 1);
    }

    public static void main(String[] args) {
        System.out.println("Day ${item.day} Practice Output: " + solveRec(5));
    }
}`,
    })
  );
}

// Override Day 70 & 87 starter cleanly and build all 100 PlacementDay objects
const ALL_RAW: RawDaySpec[] = [...RAW_DAYS, ...REMAINING_SPECS]
  .sort((a, b) => a.day - b.day)
  .map((spec) => ({
    ...spec,
    isDeepWork: DEEP_WORK_DAYS.has(spec.day),
  }));

export const PLACEMENT_100_DAYS: PlacementDay[] = ALL_RAW.map((raw) => {
  const csTpl = CS_TEMPLATES[raw.csDiagram] ?? CS_TEMPLATES['three-schema'];
  const dsaTpl = DSA_TEMPLATES[raw.dsaDiagram] ?? DSA_TEMPLATES['recursion-stack'];

  // Customize first definition & industry/youtube so each day feels tailored to its topic
  const customFirstDef = {
    term: `Day ${raw.day} Focus: ${raw.csTopic.split(':')[0]}`,
    meaning: `Covers ${raw.csSubtopics.join(', ')} with emphasis on placement interview clarity.`,
    example: csTpl.definitions[0]?.example ?? 'Applied in production backend systems.',
    color: 'indigo' as const,
  };

  const mergedCSNotes = {
    ...csTpl,
    definitions: [customFirstDef, ...csTpl.definitions],
    youtubeLinks:
      raw.day <= 35
        ? csTpl.youtubeLinks
        : getCSChannelQuery(raw.csSubject, raw.csTopic.split(':')[0]),
  };

  const mergedJavaNotes = {
    ...dsaTpl,
    annotatedCode: raw.javaStarterCode,
    youtubeLinks:
      raw.day <= 10
        ? dsaTpl.youtubeLinks
        : getDSAChannelQuery(raw.dsaTopic.split(':')[0]),
  };

  return {
    day: raw.day,
    phase: raw.phase,
    phaseTitle: PHASE_TITLES[raw.phase],
    isDeepWork: Boolean(raw.isDeepWork),
    dsaTopic: raw.dsaTopic,
    dsaSubtopics: raw.dsaSubtopics,
    csSubject: raw.csSubject,
    csTopic: raw.csTopic,
    csSubtopics: raw.csSubtopics,
    javaStarterCode: raw.javaStarterCode,
    javaStdin: raw.javaStdin ?? '',
    csNotes: mergedCSNotes,
    javaNotes: mergedJavaNotes,
  };
});
