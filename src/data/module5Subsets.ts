import type { RecursionProblem } from '../types/visualizer';

export const module5Problems: RecursionProblem[] = [
  {
    id: 'm5-p1',
    number: 76,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Print All Subsequences of a String',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Uses the classic Pick vs Not-Pick recursion tree to print every subsequence.',
    code: `public class Main {
    static void subseq(String p, String up) {
        if (up.isEmpty()) {
            System.out.print("[" + p + "] ");
            return;
        }
        char ch = up.charAt(0);
        subseq(p + ch, up.substring(1)); // Pick
        subseq(p, up.substring(1));      // Not-Pick
    }

    public static void main(String[] args) {
        subseq("", "abc");
    }
}`,
  },
  {
    id: 'm5-p2',
    number: 77,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Return ArrayList of Subsequences',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Builds and returns an ArrayList containing all subsequences from recursive branches.',
    code: `import java.util.ArrayList;

public class Main {
    static ArrayList<String> subseqList(String p, String up) {
        if (up.isEmpty()) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        char ch = up.charAt(0);
        ArrayList<String> left = subseqList(p + ch, up.substring(1));
        ArrayList<String> right = subseqList(p, up.substring(1));
        left.addAll(right);
        return left;
    }

    public static void main(String[] args) {
        System.out.println(subseqList("", "ab"));
    }
}`,
  },
  {
    id: 'm5-p3',
    number: 78,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Subsequences with ASCII Values',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Branches 3 ways per character: pick char, skip char, or pick ASCII code.',
    code: `public class Main {
    static void subseqAscii(String p, String up) {
        if (up.isEmpty()) {
            System.out.print(p + " ");
            return;
        }
        char ch = up.charAt(0);
        subseqAscii(p + ch, up.substring(1));
        subseqAscii(p, up.substring(1));
        subseqAscii(p + (int) ch, up.substring(1));
    }

    public static void main(String[] args) {
        subseqAscii("", "ab");
    }
}`,
  },
  {
    id: 'm5-p4',
    number: 79,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Power Set / Subsets of Integer Array',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Generates all subsets using choose -> explore -> unchoose backtracking.',
    code: `import java.util.ArrayList;

public class Main {
    static void subsets(int[] nums, int idx, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (idx == nums.length) {
            res.add(new ArrayList<>(curr));
            return;
        }
        curr.add(nums[idx]);
        subsets(nums, idx + 1, curr, res);
        curr.remove(curr.size() - 1); // Backtrack
        subsets(nums, idx + 1, curr, res);
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        subsets(nums, 0, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p5',
    number: 80,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Subsets II with Duplicates',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Generates unique subsets from an array with duplicates by skipping equal neighbors.',
    code: `import java.util.ArrayList;
import java.util.Arrays;

public class Main {
    static void subsetsWithDup(int[] nums, int start, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        res.add(new ArrayList<>(curr));
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            curr.add(nums[i]);
            subsetsWithDup(nums, i + 1, curr, res);
            curr.remove(curr.size() - 1);
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 2};
        Arrays.sort(nums);
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        subsetsWithDup(nums, 0, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p6',
    number: 81,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Print Subsequences with Sum K',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Prints all subsequences whose elements sum up to target K.',
    code: `import java.util.ArrayList;

public class Main {
    static void printSumK(int[] arr, int idx, int sum, int k, ArrayList<Integer> list) {
        if (idx == arr.length) {
            if (sum == k) System.out.println(list);
            return;
        }
        list.add(arr[idx]);
        printSumK(arr, idx + 1, sum + arr[idx], k, list);
        list.remove(list.size() - 1);
        printSumK(arr, idx + 1, sum, k, list);
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 1};
        printSumK(arr, 0, 0, 2, new ArrayList<>());
    }
}`,
  },
  {
    id: 'm5-p7',
    number: 82,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Count Subsequences with Sum K',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Returns the total count of subsequences whose elements sum to K.',
    code: `public class Main {
    static int countSumK(int[] arr, int idx, int sum, int k) {
        if (idx == arr.length) {
            return sum == k ? 1 : 0;
        }
        int pick = countSumK(arr, idx + 1, sum + arr[idx], k);
        int skip = countSumK(arr, idx + 1, sum, k);
        return pick + skip;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 1};
        System.out.println("Count: " + countSumK(arr, 0, 0, 2));
    }
}`,
  },
  {
    id: 'm5-p8',
    number: 83,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Print Any One Subsequence with Sum K',
    difficulty: 'Intermediate',
    category: 'Early Exit Pattern',
    description: 'Stops exploring as soon as one valid subsequence summing to K is found.',
    code: `import java.util.ArrayList;

public class Main {
    static boolean findOne(int[] arr, int idx, int sum, int k, ArrayList<Integer> list) {
        if (idx == arr.length) {
            if (sum == k) {
                System.out.println("Found: " + list);
                return true;
            }
            return false;
        }
        list.add(arr[idx]);
        if (findOne(arr, idx + 1, sum + arr[idx], k, list)) return true;
        list.remove(list.size() - 1);
        return findOne(arr, idx + 1, sum, k, list);
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 1};
        findOne(arr, 0, 0, 2, new ArrayList<>());
    }
}`,
  },
  {
    id: 'm5-p9',
    number: 84,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Subset Sum I (All Subset Sums)',
    difficulty: 'Beginner',
    category: 'Pick / Not-Pick',
    description: 'Computes and prints sums of every possible subset in sorted order.',
    code: `import java.util.ArrayList;
import java.util.Collections;

public class Main {
    static void subsetSums(int[] arr, int idx, int sum, ArrayList<Integer> res) {
        if (idx == arr.length) {
            res.add(sum);
            return;
        }
        subsetSums(arr, idx + 1, sum + arr[idx], res);
        subsetSums(arr, idx + 1, sum, res);
    }

    public static void main(String[] args) {
        int[] arr = {3, 1, 2};
        ArrayList<Integer> res = new ArrayList<>();
        subsetSums(arr, 0, 0, res);
        Collections.sort(res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p10',
    number: 85,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Partition Equal Subset Sum',
    difficulty: 'Intermediate',
    category: 'Pick / Not-Pick',
    description: 'Determines if the array can be partitioned into two subsets with equal sums.',
    code: `public class Main {
    static boolean canPartition(int[] nums, int idx, int target) {
        if (target == 0) return true;
        if (idx == nums.length || target < 0) return false;
        return canPartition(nums, idx + 1, target - nums[idx]) ||
               canPartition(nums, idx + 1, target);
    }

    public static void main(String[] args) {
        int[] nums = {1, 5, 11, 5};
        int sum = 0;
        for (int x : nums) sum += x;
        boolean ok = (sum % 2 == 0) && canPartition(nums, 0, sum / 2);
        System.out.println("Can partition? " + ok);
    }
}`,
  },
  {
    id: 'm5-p11',
    number: 86,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Target Sum (+/- Signs)',
    difficulty: 'Intermediate',
    category: 'Pick / Not-Pick',
    description: 'Counts ways to assign + or - before each number to reach target.',
    code: `public class Main {
    static int findWays(int[] nums, int idx, int sum, int target) {
        if (idx == nums.length) return sum == target ? 1 : 0;
        int add = findWays(nums, idx + 1, sum + nums[idx], target);
        int sub = findWays(nums, idx + 1, sum - nums[idx], target);
        return add + sub;
    }

    public static void main(String[] args) {
        int[] nums = {1, 1, 1, 1};
        System.out.println("Ways for target 2: " + findWays(nums, 0, 0, 2));
    }
}`,
  },
  {
    id: 'm5-p12',
    number: 87,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Combination Sum I (Unlimited Reuse)',
    difficulty: 'Intermediate',
    category: 'Combinations',
    description: 'Finds all unique combinations summing to target where each element can be reused.',
    code: `import java.util.ArrayList;

public class Main {
    static void combSum(int[] arr, int idx, int target, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (target == 0) {
            res.add(new ArrayList<>(curr));
            return;
        }
        if (idx == arr.length || target < 0) return;
        curr.add(arr[idx]);
        combSum(arr, idx, target - arr[idx], curr, res); // Reuse same index
        curr.remove(curr.size() - 1);
        combSum(arr, idx + 1, target, curr, res);
    }

    public static void main(String[] args) {
        int[] arr = {2, 3, 6};
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        combSum(arr, 0, 6, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p13',
    number: 88,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Combination Sum II (Unique Combinations)',
    difficulty: 'Intermediate',
    category: 'Combinations',
    description: 'Finds unique combinations summing to target where each element is used at most once.',
    code: `import java.util.ArrayList;
import java.util.Arrays;

public class Main {
    static void combSum2(int[] arr, int start, int target, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (target == 0) {
            res.add(new ArrayList<>(curr));
            return;
        }
        for (int i = start; i < arr.length; i++) {
            if (i > start && arr[i] == arr[i - 1]) continue;
            if (arr[i] > target) break;
            curr.add(arr[i]);
            combSum2(arr, i + 1, target - arr[i], curr, res);
            curr.remove(curr.size() - 1);
        }
    }

    public static void main(String[] args) {
        int[] arr = {1, 1, 2, 5};
        Arrays.sort(arr);
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        combSum2(arr, 0, 7, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p14',
    number: 89,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Combination Sum III (k Numbers Summing to n)',
    difficulty: 'Intermediate',
    category: 'Combinations',
    description: 'Finds all valid combinations of k numbers from 1..9 that add up to n.',
    code: `import java.util.ArrayList;

public class Main {
    static void comb3(int start, int k, int n, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (curr.size() == k && n == 0) {
            res.add(new ArrayList<>(curr));
            return;
        }
        if (curr.size() >= k || n <= 0) return;
        for (int num = start; num <= 9; num++) {
            curr.add(num);
            comb3(num + 1, k, n - num, curr, res);
            curr.remove(curr.size() - 1);
        }
    }

    public static void main(String[] args) {
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        comb3(1, 3, 7, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p15',
    number: 90,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Letter Combinations of a Phone Number',
    difficulty: 'Intermediate',
    category: 'Combinations',
    description: 'Maps digits 2-9 to keypad letters and generates all possible letter strings.',
    code: `import java.util.ArrayList;

public class Main {
    static String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static void phonePad(String digits, int idx, String curr, ArrayList<String> res) {
        if (idx == digits.length()) {
            res.add(curr);
            return;
        }
        String letters = KEYS[digits.charAt(idx) - '0'];
        for (int i = 0; i < letters.length(); i++) {
            phonePad(digits, idx + 1, curr + letters.charAt(i), res);
        }
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        phonePad("23", 0, "", res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p16',
    number: 91,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Generate Parentheses (n Pairs)',
    difficulty: 'Intermediate',
    category: 'Balanced Strings',
    description: 'Generates all well-formed parentheses combinations using open and close counts.',
    code: `import java.util.ArrayList;

public class Main {
    static void genParens(int n, int open, int close, String curr, ArrayList<String> res) {
        if (curr.length() == 2 * n) {
            res.add(curr);
            return;
        }
        if (open < n) genParens(n, open + 1, close, curr + "(", res);
        if (close < open) genParens(n, open, close + 1, curr + ")", res);
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        genParens(3, 0, 0, "", res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p17',
    number: 92,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Binary Strings Without Consecutive 1s',
    difficulty: 'Beginner',
    category: 'String Generation',
    description: 'Generates all binary strings of length N that have no two adjacent 1s.',
    code: `public class Main {
    static void generate(int n, String curr, char last) {
        if (n == 0) {
            System.out.print(curr + " ");
            return;
        }
        generate(n - 1, curr + "0", '0');
        if (last != '1') {
            generate(n - 1, curr + "1", '1');
        }
    }

    public static void main(String[] args) {
        generate(3, "", '0');
    }
}`,
  },
  {
    id: 'm5-p18',
    number: 93,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'K-Length Strings from Character Set',
    difficulty: 'Beginner',
    category: 'String Generation',
    description: 'Prints all strings of length k formed from a given character set (with repetition).',
    code: `public class Main {
    static void printKLength(char[] set, int k, String curr) {
        if (k == 0) {
            System.out.print(curr + " ");
            return;
        }
        for (int i = 0; i < set.length; i++) {
            printKLength(set, k - 1, curr + set[i]);
        }
    }

    public static void main(String[] args) {
        char[] set = {'a', 'b'};
        printKLength(set, 3, "");
    }
}`,
  },
  {
    id: 'm5-p19',
    number: 94,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Letter Case Permutation',
    difficulty: 'Intermediate',
    category: 'Pick / Not-Pick',
    description: 'Branches on lowercase and uppercase for each letter while keeping digits fixed.',
    code: `import java.util.ArrayList;

public class Main {
    static void letterCase(String s, int idx, String curr, ArrayList<String> res) {
        if (idx == s.length()) {
            res.add(curr);
            return;
        }
        char c = s.charAt(idx);
        if (Character.isLetter(c)) {
            letterCase(s, idx + 1, curr + Character.toLowerCase(c), res);
            letterCase(s, idx + 1, curr + Character.toUpperCase(c), res);
        } else {
            letterCase(s, idx + 1, curr + c, res);
        }
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        letterCase("a1b2", 0, "", res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm5-p20',
    number: 95,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Beautiful Subsets',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Counts non-empty subsets where no two elements differ by k.',
    code: `import java.util.ArrayList;

public class Main {
    static int countBeautiful(int[] nums, int idx, int k, ArrayList<Integer> chosen) {
        if (idx == nums.length) {
            return chosen.isEmpty() ? 0 : 1;
        }
        int skip = countBeautiful(nums, idx + 1, k, chosen);
        boolean ok = true;
        for (int x : chosen) {
            if (Math.abs(x - nums[idx]) == k) {
                ok = false;
                break;
            }
        }
        int pick = 0;
        if (ok) {
            chosen.add(nums[idx]);
            pick = countBeautiful(nums, idx + 1, k, chosen);
            chosen.remove(chosen.size() - 1);
        }
        return skip + pick;
    }

    public static void main(String[] args) {
        int[] nums = {2, 4, 6};
        System.out.println("Beautiful subsets: " + countBeautiful(nums, 0, 2, new ArrayList<>()));
    }
}`,
  },
  {
    id: 'm5-p21',
    number: 96,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Max Length of Concatenated String with Unique Chars',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Picks subsets of strings whose concatenation has all unique characters.',
    code: `public class Main {
    static boolean hasUnique(String s) {
        boolean[] seen = new boolean[26];
        for (int i = 0; i < s.length(); i++) {
            int idx = s.charAt(i) - 'a';
            if (seen[idx]) return false;
            seen[idx] = true;
        }
        return true;
    }

    static int maxLen(String[] arr, int idx, String curr) {
        if (!hasUnique(curr)) return 0;
        if (idx == arr.length) return curr.length();
        int pick = maxLen(arr, idx + 1, curr + arr[idx]);
        int skip = maxLen(arr, idx + 1, curr);
        return Math.max(pick, skip);
    }

    public static void main(String[] args) {
        String[] arr = {"un", "iq", "ue"};
        System.out.println("Max length: " + maxLen(arr, 0, ""));
    }
}`,
  },
  {
    id: 'm5-p22',
    number: 97,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Fair Distribution of Cookies',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Distributes cookie bags among k children minimizing the maximum cookies any child gets.',
    code: `public class Main {
    static int best = Integer.MAX_VALUE;

    static void distribute(int[] cookies, int idx, int[] kids) {
        if (idx == cookies.length) {
            int max = 0;
            for (int v : kids) max = Math.max(max, v);
            best = Math.min(best, max);
            return;
        }
        for (int i = 0; i < kids.length; i++) {
            kids[i] += cookies[idx];
            if (kids[i] < best) {
                distribute(cookies, idx + 1, kids);
            }
            kids[i] -= cookies[idx];
        }
    }

    public static void main(String[] args) {
        int[] cookies = {8, 15, 10, 20};
        distribute(cookies, 0, new int[2]);
        System.out.println("Min unfairness: " + best);
    }
}`,
  },
  {
    id: 'm5-p23',
    number: 98,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Partition to K Equal Sum Subsets',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Checks if array can be divided into k non-empty subsets with identical sums.',
    code: `public class Main {
    static boolean canPartitionK(int[] nums, int k, int idx, int currSum, int target, boolean[] used) {
        if (k == 1) return true;
        if (currSum == target) return canPartitionK(nums, k - 1, 0, 0, target, used);
        for (int i = idx; i < nums.length; i++) {
            if (!used[i] && currSum + nums[i] <= target) {
                used[i] = true;
                if (canPartitionK(nums, k, i + 1, currSum + nums[i], target, used)) return true;
                used[i] = false;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] nums = {4, 3, 2, 3, 5, 2, 1};
        int sum = 0;
        for (int x : nums) sum += x;
        int k = 4;
        System.out.println("Can partition 4 ways? " + (sum % k == 0 && canPartitionK(nums, k, 0, 0, sum / k, new boolean[nums.length])));
    }
}`,
  },
  {
    id: 'm5-p24',
    number: 99,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Split Array Largest Sum',
    difficulty: 'Advanced',
    category: 'Partition Recursion',
    description: 'Splits array into m contiguous subarrays minimizing the largest subarray sum.',
    code: `public class Main {
    static int splitArray(int[] nums, int idx, int m) {
        if (m == 1) {
            int sum = 0;
            for (int i = idx; i < nums.length; i++) sum += nums[i];
            return sum;
        }
        int best = Integer.MAX_VALUE;
        int curSum = 0;
        for (int i = idx; i <= nums.length - m; i++) {
            curSum += nums[i];
            int rightMax = splitArray(nums, i + 1, m - 1);
            best = Math.min(best, Math.max(curSum, rightMax));
        }
        return best;
    }

    public static void main(String[] args) {
        int[] nums = {7, 2, 5, 10, 8};
        System.out.println("Minimized largest sum: " + splitArray(nums, 0, 2));
    }
}`,
  },
  {
    id: 'm5-p25',
    number: 100,
    moduleId: 5,
    moduleTitle: 'Subsets, Subsequences & Pick / Not-Pick Pattern',
    title: 'Stickers to Spell Word',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Finds minimum number of stickers needed to spell out a target string.',
    code: `public class Main {
    static int minStickers(String[] stickers, String target) {
        if (target.isEmpty()) return 0;
        int ans = 1000;
        for (String st : stickers) {
            String next = subtract(target, st);
            if (next.length() < target.length()) {
                ans = Math.min(ans, 1 + minStickers(stickers, next));
            }
        }
        return ans;
    }

    static String subtract(String target, String sticker) {
        int[] count = new int[26];
        for (int i = 0; i < sticker.length(); i++) count[sticker.charAt(i) - 'a']++;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < target.length(); i++) {
            char c = target.charAt(i);
            if (count[c - 'a'] > 0) count[c - 'a']--;
            else sb.append(c);
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        String[] stickers = {"with", "example", "science"};
        int res = minStickers(stickers, "thehat");
        System.out.println("Min stickers: " + (res >= 1000 ? -1 : res));
    }
}`,
  },
];
