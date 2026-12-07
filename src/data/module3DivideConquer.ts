import type { RecursionProblem } from '../types/visualizer';

export const module3Problems: RecursionProblem[] = [
  {
    id: 'm3-p1',
    number: 36,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Classic Binary Search',
    difficulty: 'Beginner',
    category: 'Binary Search',
    description: 'Searches a sorted array by halving the search space with low, mid, and high pointers.',
    code: `public class Main {
    static int binarySearch(int[] arr, int target, int low, int high) {
        if (low > high) return -1;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (target < arr[mid]) {
            return binarySearch(arr, target, low, mid - 1);
        }
        return binarySearch(arr, target, mid + 1, high);
    }

    public static void main(String[] args) {
        int[] arr = {2, 5, 8, 12, 16, 23, 38};
        System.out.println("Index of 23: " + binarySearch(arr, 23, 0, arr.length - 1));
    }
}`,
  },
  {
    id: 'm3-p2',
    number: 37,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'First & Last Occurrence in Sorted Array',
    difficulty: 'Intermediate',
    category: 'Binary Search',
    description: 'Finds leftmost and rightmost index of target in a sorted array with duplicates.',
    code: `public class Main {
    static int firstOcc(int[] arr, int target, int low, int high, int ans) {
        if (low > high) return ans;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return firstOcc(arr, target, low, mid - 1, mid);
        if (target < arr[mid]) return firstOcc(arr, target, low, mid - 1, ans);
        return firstOcc(arr, target, mid + 1, high, ans);
    }

    static int lastOcc(int[] arr, int target, int low, int high, int ans) {
        if (low > high) return ans;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return lastOcc(arr, target, mid + 1, high, mid);
        if (target < arr[mid]) return lastOcc(arr, target, low, mid - 1, ans);
        return lastOcc(arr, target, mid + 1, high, ans);
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 4, 4, 4, 7, 9};
        System.out.println("First: " + firstOcc(arr, 4, 0, arr.length - 1, -1));
        System.out.println("Last: " + lastOcc(arr, 4, 0, arr.length - 1, -1));
    }
}`,
  },
  {
    id: 'm3-p3',
    number: 38,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Count Occurrences in Sorted Array',
    difficulty: 'Intermediate',
    category: 'Binary Search',
    description: 'Counts target frequency in O(log n) using recursive first and last occurrence.',
    code: `public class Main {
    static int bound(int[] arr, int target, int low, int high, boolean findFirst, int ans) {
        if (low > high) return ans;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            return findFirst
                ? bound(arr, target, low, mid - 1, true, mid)
                : bound(arr, target, mid + 1, high, false, mid);
        }
        if (target < arr[mid]) return bound(arr, target, low, mid - 1, findFirst, ans);
        return bound(arr, target, mid + 1, high, findFirst, ans);
    }

    public static void main(String[] args) {
        int[] arr = {2, 3, 3, 3, 3, 5, 8};
        int first = bound(arr, 3, 0, arr.length - 1, true, -1);
        int last = bound(arr, 3, 0, arr.length - 1, false, -1);
        System.out.println("Count of 3: " + (first == -1 ? 0 : last - first + 1));
    }
}`,
  },
  {
    id: 'm3-p4',
    number: 39,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Intermediate',
    category: 'Binary Search',
    description: 'Identifies which half is sorted at each step to search rotated arrays recursively.',
    code: `public class Main {
    static int searchRotated(int[] arr, int target, int low, int high) {
        if (low > high) return -1;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[low] <= arr[mid]) {
            if (target >= arr[low] && target <= arr[mid]) {
                return searchRotated(arr, target, low, mid - 1);
            }
            return searchRotated(arr, target, mid + 1, high);
        }
        if (target >= arr[mid] && target <= arr[high]) {
            return searchRotated(arr, target, mid + 1, high);
        }
        return searchRotated(arr, target, low, mid - 1);
    }

    public static void main(String[] args) {
        int[] arr = {5, 6, 7, 1, 2, 3, 4};
        System.out.println("Index of 2: " + searchRotated(arr, 2, 0, arr.length - 1));
    }
}`,
  },
  {
    id: 'm3-p5',
    number: 40,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Find Peak Element',
    difficulty: 'Intermediate',
    category: 'Binary Search',
    description: 'Finds an index where arr[i] is greater than its neighbors using binary search.',
    code: `public class Main {
    static int findPeak(int[] arr, int low, int high) {
        if (low == high) return low;
        int mid = low + (high - low) / 2;
        if (arr[mid] > arr[mid + 1]) {
            return findPeak(arr, low, mid);
        }
        return findPeak(arr, mid + 1, high);
    }

    public static void main(String[] args) {
        int[] arr = {1, 3, 7, 9, 6, 4};
        int idx = findPeak(arr, 0, arr.length - 1);
        System.out.println("Peak at index " + idx + " value=" + arr[idx]);
    }
}`,
  },
  {
    id: 'm3-p6',
    number: 41,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Square Root Using Binary Search',
    difficulty: 'Beginner',
    category: 'Binary Search',
    description: 'Finds floor(sqrt(n)) recursively using binary search on answer.',
    code: `public class Main {
    static int sqrtBS(int n, int low, int high, int ans) {
        if (low > high) return ans;
        int mid = low + (high - low) / 2;
        if (mid * mid == n) return mid;
        if (mid * mid < n) {
            return sqrtBS(n, mid + 1, high, mid);
        }
        return sqrtBS(n, low, mid - 1, ans);
    }

    public static void main(String[] args) {
        System.out.println("sqrt(38) = " + sqrtBS(38, 1, 38, 0));
    }
}`,
  },
  {
    id: 'm3-p7',
    number: 42,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Merge Sort (Split & Merge Animation)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Divides array into halves, sorts recursively, and merges sorted blocks in place.',
    code: `import java.util.Arrays;

public class Main {
    static void mergeSort(int[] arr, int left, int right) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }

    static void merge(int[] arr, int left, int mid, int right) {
        int[] temp = new int[right - left + 1];
        int i = left, j = mid + 1, k = 0;
        while (i <= mid && j <= right) {
            if (arr[i] <= arr[j]) temp[k++] = arr[i++];
            else temp[k++] = arr[j++];
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        for (int p = 0; p < temp.length; p++) {
            arr[left + p] = temp[p];
        }
    }

    public static void main(String[] args) {
        int[] arr = {5, 2, 8, 1, 4};
        mergeSort(arr, 0, arr.length - 1);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'm3-p8',
    number: 43,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Quick Sort (Pivot & Partition Animation)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Partitions around a pivot element and recursively sorts left and right subarrays.',
    code: `import java.util.Arrays;

public class Main {
    static void quickSort(int[] arr, int low, int high) {
        if (low >= high) return;
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);
        quickSort(arr, p + 1, high);
    }

    static int partition(int[] arr, int low, int high) {
        int pivot = arr[high];
        int i = low - 1;
        for (int j = low; j < high; j++) {
            if (arr[j] < pivot) {
                i++;
                int t = arr[i];
                arr[i] = arr[j];
                arr[j] = t;
            }
        }
        int t = arr[i + 1];
        arr[i + 1] = arr[high];
        arr[high] = t;
        return i + 1;
    }

    public static void main(String[] args) {
        int[] arr = {6, 3, 9, 2, 5};
        quickSort(arr, 0, arr.length - 1);
        System.out.println(Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'm3-p9',
    number: 44,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Inversion Count (Merge Sort)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Counts pairs (i < j) where arr[i] > arr[j] using modified Merge Sort.',
    code: `public class Main {
    static int countInversions(int[] arr, int left, int right) {
        if (left >= right) return 0;
        int mid = left + (right - left) / 2;
        int count = countInversions(arr, left, mid);
        count += countInversions(arr, mid + 1, right);
        count += mergeAndCount(arr, left, mid, right);
        return count;
    }

    static int mergeAndCount(int[] arr, int left, int mid, int right) {
        int[] temp = new int[right - left + 1];
        int i = left, j = mid + 1, k = 0, inv = 0;
        while (i <= mid && j <= right) {
            if (arr[i] <= arr[j]) {
                temp[k++] = arr[i++];
            } else {
                inv += (mid - i + 1);
                temp[k++] = arr[j++];
            }
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        for (int p = 0; p < temp.length; p++) arr[left + p] = temp[p];
        return inv;
    }

    public static void main(String[] args) {
        int[] arr = {2, 4, 1, 3, 5};
        System.out.println("Inversions: " + countInversions(arr, 0, arr.length - 1));
    }
}`,
  },
  {
    id: 'm3-p10',
    number: 45,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Kth Largest Element (QuickSelect)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Uses QuickSort partitioning to find the kth largest element in O(n) average time.',
    code: `public class Main {
    static int quickSelect(int[] arr, int low, int high, int targetIdx) {
        int p = partition(arr, low, high);
        if (p == targetIdx) return arr[p];
        if (p < targetIdx) return quickSelect(arr, p + 1, high, targetIdx);
        return quickSelect(arr, low, p - 1, targetIdx);
    }

    static int partition(int[] arr, int low, int high) {
        int pivot = arr[high], i = low;
        for (int j = low; j < high; j++) {
            if (arr[j] <= pivot) {
                int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
                i++;
            }
        }
        int t = arr[i]; arr[i] = arr[high]; arr[high] = t;
        return i;
    }

    public static void main(String[] args) {
        int[] arr = {3, 2, 1, 5, 6, 4};
        int k = 2;
        System.out.println("2nd largest: " + quickSelect(arr, 0, arr.length - 1, arr.length - k));
    }
}`,
  },
  {
    id: 'm3-p11',
    number: 46,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Majority Element (Divide & Conquer)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Splits the array in half and reconciles left/right majority candidates.',
    code: `public class Main {
    static int countInRange(int[] nums, int target, int lo, int hi) {
        int c = 0;
        for (int i = lo; i <= hi; i++) if (nums[i] == target) c++;
        return c;
    }

    static int majority(int[] nums, int lo, int hi) {
        if (lo == hi) return nums[lo];
        int mid = lo + (hi - lo) / 2;
        int left = majority(nums, lo, mid);
        int right = majority(nums, mid + 1, hi);
        if (left == right) return left;
        return countInRange(nums, left, lo, hi) > countInRange(nums, right, lo, hi) ? left : right;
    }

    public static void main(String[] args) {
        int[] nums = {2, 2, 1, 1, 1, 2, 2};
        System.out.println("Majority: " + majority(nums, 0, nums.length - 1));
    }
}`,
  },
  {
    id: 'm3-p12',
    number: 47,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Maximum Subarray Sum (Divide & Conquer)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Computes max of left subarray, right subarray, and crossing midpoint sum.',
    code: `public class Main {
    static int maxCrossing(int[] arr, int lo, int mid, int hi) {
        int leftMax = Integer.MIN_VALUE, sum = 0;
        for (int i = mid; i >= lo; i--) {
            sum += arr[i];
            leftMax = Math.max(leftMax, sum);
        }
        int rightMax = Integer.MIN_VALUE;
        sum = 0;
        for (int i = mid + 1; i <= hi; i++) {
            sum += arr[i];
            rightMax = Math.max(rightMax, sum);
        }
        return leftMax + rightMax;
    }

    static int maxSubarray(int[] arr, int lo, int hi) {
        if (lo == hi) return arr[lo];
        int mid = lo + (hi - lo) / 2;
        int left = maxSubarray(arr, lo, mid);
        int right = maxSubarray(arr, mid + 1, hi);
        int cross = maxCrossing(arr, lo, mid, hi);
        return Math.max(cross, Math.max(left, right));
    }

    public static void main(String[] args) {
        int[] arr = {-2, 1, -3, 4, -1, 2, 1};
        System.out.println("Max Subarray Sum: " + maxSubarray(arr, 0, arr.length - 1));
    }
}`,
  },
  {
    id: 'm3-p13',
    number: 48,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Closest Pair of Points (1D)',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Finds the minimum distance between any two sorted 1D coordinates recursively.',
    code: `import java.util.Arrays;

public class Main {
    static int closest1D(int[] pts, int lo, int hi) {
        if (hi - lo <= 0) return Integer.MAX_VALUE;
        if (hi - lo == 1) return Math.abs(pts[hi] - pts[lo]);
        int mid = lo + (hi - lo) / 2;
        int dLeft = closest1D(pts, lo, mid);
        int dRight = closest1D(pts, mid + 1, hi);
        int dCross = Math.abs(pts[mid + 1] - pts[mid]);
        return Math.min(dCross, Math.min(dLeft, dRight));
    }

    public static void main(String[] args) {
        int[] pts = {10, 3, 25, 12, 7};
        Arrays.sort(pts);
        System.out.println("Min distance: " + closest1D(pts, 0, pts.length - 1));
    }
}`,
  },
  {
    id: 'm3-p14',
    number: 49,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Advanced',
    category: 'Binary Search',
    description: 'Finds the kth element across two sorted arrays by halving k recursively.',
    code: `public class Main {
    static int findKth(int[] a, int s1, int[] b, int s2, int k) {
        if (s1 >= a.length) return b[s2 + k - 1];
        if (s2 >= b.length) return a[s1 + k - 1];
        if (k == 1) return Math.min(a[s1], b[s2]);
        int half = k / 2;
        int aMid = (s1 + half - 1 < a.length) ? a[s1 + half - 1] : Integer.MAX_VALUE;
        int bMid = (s2 + half - 1 < b.length) ? b[s2 + half - 1] : Integer.MAX_VALUE;
        if (aMid < bMid) return findKth(a, s1 + half, b, s2, k - half);
        return findKth(a, s1, b, s2 + half, k - half);
    }

    public static void main(String[] args) {
        int[] a = {1, 3, 8};
        int[] b = {2, 7, 9, 11};
        int total = a.length + b.length;
        System.out.println("Median: " + findKth(a, 0, b, 0, (total + 1) / 2));
    }
}`,
  },
  {
    id: 'm3-p15',
    number: 50,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Karatsuba Fast Multiplication',
    difficulty: 'Advanced',
    category: 'Divide & Conquer',
    description: 'Multiplies two numbers using 3 recursive sub-multiplications instead of 4.',
    code: `public class Main {
    static int karatsuba(int x, int y) {
        if (x < 10 || y < 10) return x * y;
        int n = Math.max(String.valueOf(x).length(), String.valueOf(y).length());
        int half = n / 2;
        int pow10 = (int) Math.pow(10, half);
        int a = x / pow10, b = x % pow10;
        int c = y / pow10, d = y % pow10;
        int ac = karatsuba(a, c);
        int bd = karatsuba(b, d);
        int abcd = karatsuba(a + b, c + d);
        return ac * pow10 * pow10 + (abcd - ac - bd) * pow10 + bd;
    }

    public static void main(String[] args) {
        System.out.println("1234 * 5678 = " + karatsuba(1234, 5678));
    }
}`,
  },
  {
    id: 'm3-p16',
    number: 51,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Strassen-Style 2x2 Matrix Block Breakdown',
    difficulty: 'Advanced',
    category: 'Divide & Conquer',
    description: 'Recursively multiplies square matrices using 4 quadrant block calls.',
    code: `public class Main {
    static int[][] multiply(int[][] A, int[][] B) {
        int n = A.length;
        int[][] C = new int[n][n];
        if (n == 1) {
            C[0][0] = A[0][0] * B[0][0];
            return C;
        }
        int half = n / 2;
        int[][] A11 = new int[half][half], A12 = new int[half][half];
        int[][] A21 = new int[half][half], A22 = new int[half][half];
        int[][] B11 = new int[half][half], B12 = new int[half][half];
        int[][] B21 = new int[half][half], B22 = new int[half][half];
        for (int i = 0; i < half; i++) {
            for (int j = 0; j < half; j++) {
                A11[i][j] = A[i][j]; A12[i][j] = A[i][j + half];
                A21[i][j] = A[i + half][j]; A22[i][j] = A[i + half][j + half];
                B11[i][j] = B[i][j]; B12[i][j] = B[i][j + half];
                B21[i][j] = B[i + half][j]; B22[i][j] = B[i + half][j + half];
            }
        }
        int[][] C11 = add(multiply(A11, B11), multiply(A12, B21));
        int[][] C12 = add(multiply(A11, B12), multiply(A12, B22));
        int[][] C21 = add(multiply(A21, B11), multiply(A22, B21));
        int[][] C22 = add(multiply(A21, B12), multiply(A22, B22));
        for (int i = 0; i < half; i++) {
            for (int j = 0; j < half; j++) {
                C[i][j] = C11[i][j]; C[i][j + half] = C12[i][j];
                C[i + half][j] = C21[i][j]; C[i + half][j + half] = C22[i][j];
            }
        }
        return C;
    }

    static int[][] add(int[][] X, int[][] Y) {
        int n = X.length;
        int[][] Z = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) Z[i][j] = X[i][j] + Y[i][j];
        return Z;
    }

    public static void main(String[] args) {
        int[][] A = {{1, 2}, {3, 4}};
        int[][] B = {{5, 6}, {7, 8}};
        int[][] C = multiply(A, B);
        System.out.println("C[0][0]=" + C[0][0] + " C[1][1]=" + C[1][1]);
    }
}`,
  },
  {
    id: 'm3-p17',
    number: 52,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Skyline Problem Intro (Divide & Conquer)',
    difficulty: 'Advanced',
    category: 'Divide & Conquer',
    description: 'Merges building height silhouettes recursively via Divide & Conquer.',
    code: `import java.util.ArrayList;

public class Main {
    static ArrayList<String> solveSkyline(int[][] b, int lo, int hi) {
        ArrayList<String> res = new ArrayList<>();
        if (lo == hi) {
            res.add("(" + b[lo][0] + "," + b[lo][2] + ")");
            res.add("(" + b[lo][1] + ",0)");
            return res;
        }
        int mid = lo + (hi - lo) / 2;
        ArrayList<String> left = solveSkyline(b, lo, mid);
        ArrayList<String> right = solveSkyline(b, mid + 1, hi);
        res.addAll(left);
        res.addAll(right);
        return res;
    }

    public static void main(String[] args) {
        int[][] buildings = {{2, 9, 10}, {3, 7, 15}, {5, 12, 12}};
        System.out.println("Key points: " + solveSkyline(buildings, 0, buildings.length - 1));
    }
}`,
  },
  {
    id: 'm3-p18',
    number: 53,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Tower of Hanoi (3 Disks & N Disks)',
    difficulty: 'Intermediate',
    category: 'Classic Recursion',
    description: 'Moves N disks from source peg A to destination peg C using helper peg B.',
    code: `public class Main {
    static void hanoi(int n, char src, char helper, char dest) {
        if (n == 0) return;
        hanoi(n - 1, src, dest, helper);
        System.out.println("Move disk " + n + " from " + src + " -> " + dest);
        hanoi(n - 1, helper, src, dest);
    }

    public static void main(String[] args) {
        hanoi(3, 'A', 'B', 'C');
    }
}`,
  },
  {
    id: 'm3-p19',
    number: 54,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'Josephus Problem (Circular Game)',
    difficulty: 'Intermediate',
    category: 'Classic Recursion',
    description: 'Finds the winning survivor position when every kth friend in a circle is eliminated.',
    code: `public class Main {
    static int josephus(int n, int k) {
        if (n == 1) return 0;
        return (josephus(n - 1, k) + k) % n;
    }

    public static void main(String[] args) {
        int winner = josephus(5, 2) + 1; // 1-indexed
        System.out.println("Winner position: " + winner);
    }
}`,
  },
  {
    id: 'm3-p20',
    number: 55,
    moduleId: 3,
    moduleTitle: 'Binary Search & Divide and Conquer',
    title: 'K-th Symbol in Grammar',
    difficulty: 'Intermediate',
    category: 'Divide & Conquer',
    description: 'Determines the kth symbol in row n where 0->01 and 1->10 without building rows.',
    code: `public class Main {
    static int kthGrammar(int n, int k) {
        if (n == 1 && k == 1) return 0;
        int mid = (int) Math.pow(2, n - 1) / 2;
        if (k <= mid) {
            return kthGrammar(n - 1, k);
        }
        return 1 - kthGrammar(n - 1, k - mid);
    }

    public static void main(String[] args) {
        System.out.println("Row 4, Col 5: " + kthGrammar(4, 5));
    }
}`,
  },
];
