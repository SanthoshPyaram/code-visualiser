import type { RecursionProblem } from '../types/visualizer';

export const module2Problems: RecursionProblem[] = [
  {
    id: 'm2-p1',
    number: 21,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'For Loop vs Recursion Demo',
    difficulty: 'Beginner',
    category: 'Loop vs Recursion',
    description: 'Compares printing 1..N with a traditional for-loop against a recursive method.',
    code: `public class Main {
    static void printLoop(int n) {
        for (int i = 1; i <= n; i++) {
            System.out.print(i + " ");
        }
        System.out.println();
    }

    static void printRec(int i, int n) {
        if (i > n) {
            System.out.println();
            return;
        }
        System.out.print(i + " ");
        printRec(i + 1, n);
    }

    public static void main(String[] args) {
        printLoop(4);
        printRec(1, 4);
    }
}`,
  },
  {
    id: 'm2-p2',
    number: 22,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Right Triangle Star Pattern (*)',
    difficulty: 'Beginner',
    category: 'Patterns',
    description: 'Prints a growing right-angled star triangle using row and col parameters.',
    code: `public class Main {
    static void triangle(int r, int c) {
        if (r == 0) return;
        if (c < r) {
            triangle(r, c + 1);
            System.out.print("* ");
        } else {
            triangle(r - 1, 0);
            System.out.println();
        }
    }

    public static void main(String[] args) {
        triangle(4, 0);
    }
}`,
  },
  {
    id: 'm2-p3',
    number: 23,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Inverted Triangle Star Pattern',
    difficulty: 'Beginner',
    category: 'Patterns',
    description: 'Prints an inverted star triangle from N stars down to 1 star.',
    code: `public class Main {
    static void invertedTriangle(int r, int c) {
        if (r == 0) return;
        if (c < r) {
            System.out.print("* ");
            invertedTriangle(r, c + 1);
        } else {
            System.out.println();
            invertedTriangle(r - 1, 0);
        }
    }

    public static void main(String[] args) {
        invertedTriangle(4, 0);
    }
}`,
  },
  {
    id: 'm2-p4',
    number: 24,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Number Pyramid Pattern',
    difficulty: 'Beginner',
    category: 'Patterns',
    description: 'Prints a centered pyramid of numbers recursively.',
    code: `public class Main {
    static void printSpaces(int count) {
        if (count <= 0) return;
        System.out.print(" ");
        printSpaces(count - 1);
    }

    static void printNums(int cur, int limit) {
        if (cur > limit) return;
        System.out.print(cur + " ");
        printNums(cur + 1, limit);
    }

    static void pyramid(int row, int total) {
        if (row > total) return;
        printSpaces(total - row);
        printNums(1, row);
        System.out.println();
        pyramid(row + 1, total);
    }

    public static void main(String[] args) {
        pyramid(1, 4);
    }
}`,
  },
  {
    id: 'm2-p5',
    number: 25,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Recursive Bubble Sort',
    difficulty: 'Beginner',
    category: 'Array Sorting',
    description: 'Performs Bubble Sort recursively and animates adjacent element swaps.',
    code: `import java.util.Arrays;

public class Main {
    static void bubbleSort(int[] arr, int r, int c) {
        if (r == 0) return;
        if (c < r) {
            if (arr[c] > arr[c + 1]) {
                int temp = arr[c];
                arr[c] = arr[c + 1];
                arr[c + 1] = temp;
            }
            bubbleSort(arr, r, c + 1);
        } else {
            bubbleSort(arr, r - 1, 0);
        }
    }

    public static void main(String[] args) {
        int[] arr = {4, 3, 2, 1};
        bubbleSort(arr, arr.length - 1, 0);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'm2-p6',
    number: 26,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Recursive Selection Sort',
    difficulty: 'Beginner',
    category: 'Array Sorting',
    description: 'Finds the maximum element in prefix [0..r] and swaps it to the end.',
    code: `import java.util.Arrays;

public class Main {
    static void selectionSort(int[] arr, int r, int c, int maxIdx) {
        if (r == 0) return;
        if (c < r) {
            if (arr[c] > arr[maxIdx]) {
                selectionSort(arr, r, c + 1, c);
            } else {
                selectionSort(arr, r, c + 1, maxIdx);
            }
        } else {
            int temp = arr[maxIdx];
            arr[maxIdx] = arr[r - 1];
            arr[r - 1] = temp;
            selectionSort(arr, r - 1, 0, 0);
        }
    }

    public static void main(String[] args) {
        int[] arr = {5, 1, 4, 2, 8};
        selectionSort(arr, arr.length, 0, 0);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'm2-p7',
    number: 27,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Recursive Insertion Sort',
    difficulty: 'Beginner',
    category: 'Array Sorting',
    description: 'Sorts prefix of size n-1 recursively, then inserts arr[n-1] into its sorted spot.',
    code: `import java.util.Arrays;

public class Main {
    static void insertionSort(int[] arr, int n) {
        if (n <= 1) return;
        insertionSort(arr, n - 1);
        int last = arr[n - 1];
        int j = n - 2;
        while (j >= 0 && arr[j] > last) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = last;
    }

    public static void main(String[] args) {
        int[] arr = {9, 3, 7, 1, 5};
        insertionSort(arr, arr.length);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'm2-p8',
    number: 28,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Print Array Forward & Backward',
    difficulty: 'Beginner',
    category: 'Array Traversal',
    description: 'Prints array elements left-to-right before recursion and right-to-left on unwind.',
    code: `public class Main {
    static void printBothWays(int[] arr, int idx) {
        if (idx == arr.length) {
            System.out.println();
            return;
        }
        System.out.print(arr[idx] + " ");
        printBothWays(arr, idx + 1);
        System.out.print(arr[idx] + " ");
    }

    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40};
        printBothWays(arr, 0);
    }
}`,
  },
  {
    id: 'm2-p9',
    number: 29,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Find Max and Min in Array',
    difficulty: 'Beginner',
    category: 'Array Traversal',
    description: 'Recursively finds both the maximum and minimum element in an integer array.',
    code: `public class Main {
    static int findMax(int[] arr, int idx) {
        if (idx == arr.length - 1) return arr[idx];
        return Math.max(arr[idx], findMax(arr, idx + 1));
    }

    static int findMin(int[] arr, int idx) {
        if (idx == arr.length - 1) return arr[idx];
        return Math.min(arr[idx], findMin(arr, idx + 1));
    }

    public static void main(String[] args) {
        int[] arr = {7, 2, 9, 4, 1};
        System.out.println("Max = " + findMax(arr, 0));
        System.out.println("Min = " + findMin(arr, 0));
    }
}`,
  },
  {
    id: 'm2-p10',
    number: 30,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Sum of Array Elements',
    difficulty: 'Beginner',
    category: 'Array Traversal',
    description: 'Computes the total sum of elements in an array recursively.',
    code: `public class Main {
    static int arraySum(int[] arr, int idx) {
        if (idx == arr.length) return 0;
        return arr[idx] + arraySum(arr, idx + 1);
    }

    public static void main(String[] args) {
        int[] arr = {3, 5, 2, 8, 1};
        System.out.println("Sum = " + arraySum(arr, 0));
    }
}`,
  },
  {
    id: 'm2-p11',
    number: 31,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Linear Search (First Index)',
    difficulty: 'Beginner',
    category: 'Array Search',
    description: 'Finds the first index where target appears in the array, or -1 if absent.',
    code: `public class Main {
    static int findFirst(int[] arr, int target, int idx) {
        if (idx == arr.length) return -1;
        if (arr[idx] == target) return idx;
        return findFirst(arr, target, idx + 1);
    }

    public static void main(String[] args) {
        int[] arr = {4, 8, 3, 8, 9};
        System.out.println("First index of 8: " + findFirst(arr, 8, 0));
    }
}`,
  },
  {
    id: 'm2-p12',
    number: 32,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Linear Search (Last Index)',
    difficulty: 'Beginner',
    category: 'Array Search',
    description: 'Searches from the end of the array backwards to find the last occurrence.',
    code: `public class Main {
    static int findLast(int[] arr, int target, int idx) {
        if (idx < 0) return -1;
        if (arr[idx] == target) return idx;
        return findLast(arr, target, idx - 1);
    }

    public static void main(String[] args) {
        int[] arr = {4, 8, 3, 8, 9};
        System.out.println("Last index of 8: " + findLast(arr, 8, arr.length - 1));
    }
}`,
  },
  {
    id: 'm2-p13',
    number: 33,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Find All Indices in ArrayList',
    difficulty: 'Beginner',
    category: 'Array Search',
    description: 'Collects all matching indices of target into an ArrayList passed through recursion.',
    code: `import java.util.ArrayList;

public class Main {
    static ArrayList<Integer> findAll(int[] arr, int target, int idx, ArrayList<Integer> list) {
        if (idx == arr.length) return list;
        if (arr[idx] == target) {
            list.add(idx);
        }
        return findAll(arr, target, idx + 1, list);
    }

    public static void main(String[] args) {
        int[] arr = {2, 5, 2, 7, 2};
        ArrayList<Integer> ans = findAll(arr, 2, 0, new ArrayList<>());
        System.out.println("Indices: " + ans);
    }
}`,
  },
  {
    id: 'm2-p14',
    number: 34,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Check If Array Is Sorted',
    difficulty: 'Beginner',
    category: 'Array Verification',
    description: 'Checks whether an array is sorted in non-decreasing order recursively.',
    code: `public class Main {
    static boolean isSorted(int[] arr, int idx) {
        if (idx >= arr.length - 1) return true;
        return arr[idx] <= arr[idx + 1] && isSorted(arr, idx + 1);
    }

    public static void main(String[] args) {
        int[] arr = {1, 3, 5, 8, 12};
        System.out.println("Sorted? " + isSorted(arr, 0));
    }
}`,
  },
  {
    id: 'm2-p15',
    number: 35,
    moduleId: 2,
    moduleTitle: 'Loop vs. Recursion & Pattern Printing',
    title: 'Sum Triangle from Array',
    difficulty: 'Beginner',
    category: 'Patterns',
    description: 'Builds Pascal-like adjacent sum levels recursively and prints bottom-to-top.',
    code: `import java.util.Arrays;

public class Main {
    static void printTriangle(int[] arr) {
        if (arr.length < 1) return;
        if (arr.length > 1) {
            int[] next = new int[arr.length - 1];
            for (int i = 0; i < arr.length - 1; i++) {
                next[i] = arr[i] + arr[i + 1];
            }
            printTriangle(next);
        }
        System.out.println(Arrays.toString(arr));
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4};
        printTriangle(arr);
    }
}`,
  },
];
