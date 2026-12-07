import type { RecursionProblem } from '../types/visualizer';

export const module6Problems: RecursionProblem[] = [
  {
    id: 'm6-p1',
    number: 101,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Permutations of a String',
    difficulty: 'Beginner',
    category: 'Permutations',
    description: 'Inserts each character into every possible slot of the processed string.',
    code: `public class Main {
    static void permutations(String p, String up) {
        if (up.isEmpty()) {
            System.out.print(p + " ");
            return;
        }
        char ch = up.charAt(0);
        for (int i = 0; i <= p.length(); i++) {
            String first = p.substring(0, i);
            String second = p.substring(i);
            permutations(first + ch + second, up.substring(1));
        }
    }

    public static void main(String[] args) {
        permutations("", "abc");
    }
}`,
  },
  {
    id: 'm6-p2',
    number: 102,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Permutations of an Array',
    difficulty: 'Intermediate',
    category: 'Permutations',
    description: 'Generates all permutations of an integer array using a visited boolean array.',
    code: `import java.util.ArrayList;

public class Main {
    static void permute(int[] nums, boolean[] used, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (curr.size() == nums.length) {
            res.add(new ArrayList<>(curr));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            curr.add(nums[i]);
            permute(nums, used, curr, res);
            curr.remove(curr.size() - 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        permute(nums, new boolean[nums.length], new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm6-p3',
    number: 103,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Permutations II with Duplicates',
    difficulty: 'Intermediate',
    category: 'Permutations',
    description: 'Generates unique permutations when the input contains duplicate numbers.',
    code: `import java.util.ArrayList;
import java.util.Arrays;

public class Main {
    static void permuteUnique(int[] nums, boolean[] used, ArrayList<Integer> curr, ArrayList<ArrayList<Integer>> res) {
        if (curr.size() == nums.length) {
            res.add(new ArrayList<>(curr));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            curr.add(nums[i]);
            permuteUnique(nums, used, curr, res);
            curr.remove(curr.size() - 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 1, 2};
        Arrays.sort(nums);
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        permuteUnique(nums, new boolean[nums.length], new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm6-p4',
    number: 104,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Next Permutation Logic',
    difficulty: 'Intermediate',
    category: 'Permutations',
    description: 'Finds the pivot, swaps with next greater element, and reverses the suffix recursively.',
    code: `import java.util.Arrays;

public class Main {
    static void reverseRec(int[] arr, int l, int r) {
        if (l >= r) return;
        int t = arr[l]; arr[l] = arr[r]; arr[r] = t;
        reverseRec(arr, l + 1, r - 1);
    }

    static void nextPermutation(int[] nums) {
        int i = nums.length - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) i--;
        if (i >= 0) {
            int j = nums.length - 1;
            while (nums[j] <= nums[i]) j--;
            int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
        }
        reverseRec(nums, i + 1, nums.length - 1);
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        nextPermutation(nums);
        System.out.println(Arrays.toString(nums));
    }
}`,
  },
  {
    id: 'm6-p5',
    number: 105,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'K-th Permutation Sequence',
    difficulty: 'Advanced',
    category: 'Combinatorics',
    description: 'Computes the kth lexicographical permutation directly using factorial block sizes.',
    code: `import java.util.ArrayList;

public class Main {
    static String getPerm(ArrayList<Integer> nums, int k, int fact) {
        if (nums.isEmpty()) return "";
        int blockSize = fact / nums.size();
        int idx = k / blockSize;
        int chosen = nums.remove(idx);
        return chosen + getPerm(nums, k % blockSize, blockSize);
    }

    public static void main(String[] args) {
        int n = 4, k = 9;
        ArrayList<Integer> nums = new ArrayList<>();
        int fact = 1;
        for (int i = 1; i <= n; i++) {
            nums.add(i);
            fact *= i;
        }
        System.out.println("9th permutation: " + getPerm(nums, k - 1, fact));
    }
}`,
  },
  {
    id: 'm6-p6',
    number: 106,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Letter Tile Possibilities',
    difficulty: 'Intermediate',
    category: 'Permutations',
    description: 'Counts all distinct non-empty sequences of tiles using frequency counts.',
    code: `public class Main {
    static int countTiles(int[] freq) {
        int sum = 0;
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) {
                sum++;
                freq[i]--;
                sum += countTiles(freq);
                freq[i]++;
            }
        }
        return sum;
    }

    public static void main(String[] args) {
        String tiles = "AAB";
        int[] freq = new int[26];
        for (int i = 0; i < tiles.length(); i++) freq[tiles.charAt(i) - 'A']++;
        System.out.println("Possibilities: " + countTiles(freq));
    }
}`,
  },
  {
    id: 'm6-p7',
    number: 107,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Dice Throw Combinations to Reach Target Sum',
    difficulty: 'Beginner',
    category: 'Combinatorics',
    description: 'Prints all sequences of die faces (1..6) whose values add up to target.',
    code: `public class Main {
    static void dice(String p, int target) {
        if (target == 0) {
            System.out.print(p + " ");
            return;
        }
        for (int face = 1; face <= 6 && face <= target; face++) {
            dice(p + face, target - face);
        }
    }

    public static void main(String[] args) {
        dice("", 4);
    }
}`,
  },
  {
    id: 'm6-p8',
    number: 108,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'N-Digit Numbers with Strictly Increasing Digits',
    difficulty: 'Beginner',
    category: 'Combinatorics',
    description: 'Generates all N-digit numbers where each digit is strictly greater than the previous.',
    code: `public class Main {
    static void increasing(int start, int n, String curr) {
        if (n == 0) {
            System.out.print(curr + " ");
            return;
        }
        for (int d = start; d <= 9; d++) {
            increasing(d + 1, n - 1, curr + d);
        }
    }

    public static void main(String[] args) {
        increasing(1, 2, "");
    }
}`,
  },
  {
    id: 'm6-p9',
    number: 109,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Gray Code Sequence',
    difficulty: 'Intermediate',
    category: 'Combinatorics',
    description: 'Constructs n-bit Gray code sequence where successive values differ by 1 bit.',
    code: `import java.util.ArrayList;

public class Main {
    static ArrayList<Integer> grayCode(int n) {
        if (n == 0) {
            ArrayList<Integer> base = new ArrayList<>();
            base.add(0);
            return base;
        }
        ArrayList<Integer> prev = grayCode(n - 1);
        ArrayList<Integer> res = new ArrayList<>(prev);
        int addBit = 1 << (n - 1);
        for (int i = prev.size() - 1; i >= 0; i--) {
            res.add(prev.get(i) | addBit);
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println(grayCode(3));
    }
}`,
  },
  {
    id: 'm6-p10',
    number: 110,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Count Good Numbers',
    difficulty: 'Intermediate',
    category: 'Combinatorics',
    description: 'Uses recursive fast exponentiation to count valid digit strings of length n.',
    code: `public class Main {
    static int modPow(int base, int exp, int mod) {
        if (exp == 0) return 1;
        int half = modPow(base, exp / 2, mod);
        int res = (half * half) % mod;
        if (exp % 2 == 1) res = (res * base) % mod;
        return res;
    }

    public static void main(String[] args) {
        int n = 4;
        int evenCount = (n + 1) / 2;
        int oddCount = n / 2;
        int mod = 1000000007;
        int ans = (modPow(5, evenCount, mod) * modPow(4, oddCount, mod)) % mod;
        System.out.println("Good numbers of length 4: " + ans);
    }
}`,
  },
  {
    id: 'm6-p11',
    number: 111,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Handshakes Without Crossing',
    difficulty: 'Intermediate',
    category: 'Catalan Pattern',
    description: 'Counts ways N people around a circle can shake hands without crossing lines.',
    code: `public class Main {
    static int handshakes(int n) {
        if (n == 0) return 1;
        int ways = 0;
        for (int i = 0; i <= n - 2; i += 2) {
            ways += handshakes(i) * handshakes(n - 2 - i);
        }
        return ways;
    }

    public static void main(String[] args) {
        System.out.println("Ways for 6 people: " + handshakes(6));
    }
}`,
  },
  {
    id: 'm6-p12',
    number: 112,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Catalan Number Combinations',
    difficulty: 'Intermediate',
    category: 'Catalan Pattern',
    description: 'Computes the nth Catalan number recursively using C(n) = sum C(i)*C(n-1-i).',
    code: `public class Main {
    static int catalan(int n) {
        if (n <= 1) return 1;
        int res = 0;
        for (int i = 0; i < n; i++) {
            res += catalan(i) * catalan(n - 1 - i);
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println("Catalan(4) = " + catalan(4));
    }
}`,
  },
  {
    id: 'm6-p13',
    number: 113,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Unique Binary Search Trees Count',
    difficulty: 'Intermediate',
    category: 'Catalan Pattern',
    description: 'Counts structurally unique BSTs storing values 1..n by trying every root.',
    code: `public class Main {
    static int numTrees(int n) {
        if (n <= 1) return 1;
        int total = 0;
        for (int root = 1; root <= n; root++) {
            total += numTrees(root - 1) * numTrees(n - root);
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println("Unique BSTs for n=4: " + numTrees(4));
    }
}`,
  },
  {
    id: 'm6-p14',
    number: 114,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Combinations nCr Recursively',
    difficulty: 'Beginner',
    category: 'Combinatorics',
    description: 'Uses Pascal identity C(n, r) = C(n-1, r-1) + C(n-1, r).',
    code: `public class Main {
    static int nCr(int n, int r) {
        if (r == 0 || r == n) return 1;
        return nCr(n - 1, r - 1) + nCr(n - 1, r);
    }

    public static void main(String[] args) {
        System.out.println("5C2 = " + nCr(5, 2));
    }
}`,
  },
  {
    id: 'm6-p15',
    number: 115,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Derangements Count',
    difficulty: 'Intermediate',
    category: 'Combinatorics',
    description: 'Counts permutations of n elements where no element appears in its original spot.',
    code: `public class Main {
    static int derangements(int n) {
        if (n == 1) return 0;
        if (n == 2) return 1;
        return (n - 1) * (derangements(n - 1) + derangements(n - 2));
    }

    public static void main(String[] args) {
        System.out.println("Derangements(4) = " + derangements(4));
    }
}`,
  },
  {
    id: 'm6-p16',
    number: 116,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Print All k-Permutations',
    difficulty: 'Intermediate',
    category: 'Permutations',
    description: 'Generates all ordered selections of size k from an array.',
    code: `import java.util.ArrayList;

public class Main {
    static void kPerms(int[] nums, int k, boolean[] used, ArrayList<Integer> curr) {
        if (curr.size() == k) {
            System.out.println(curr);
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            curr.add(nums[i]);
            kPerms(nums, k, used, curr);
            curr.remove(curr.size() - 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        kPerms(nums, 2, new boolean[nums.length], new ArrayList<>());
    }
}`,
  },
  {
    id: 'm6-p17',
    number: 117,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Word Abbreviation Generator',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Generates abbreviations by either keeping a char or counting skipped chars.',
    code: `import java.util.ArrayList;

public class Main {
    static void abbreviate(String word, int idx, String curr, int count, ArrayList<String> res) {
        if (idx == word.length()) {
            if (count > 0) curr += count;
            res.add(curr);
            return;
        }
        abbreviate(word, idx + 1, curr, count + 1, res);
        String next = curr + (count > 0 ? String.valueOf(count) : "") + word.charAt(idx);
        abbreviate(word, idx + 1, next, 0, res);
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        abbreviate("cat", 0, "", 0, res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm6-p18',
    number: 118,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Generalized Abbreviation',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Generates generalized abbreviations for a word using StringBuilder backtracking.',
    code: `import java.util.ArrayList;

public class Main {
    static void genAbbr(String w, int idx, int cnt, StringBuilder sb, ArrayList<String> res) {
        int len = sb.length();
        if (idx == w.length()) {
            if (cnt > 0) sb.append(cnt);
            res.add(sb.toString());
            sb.setLength(len);
            return;
        }
        genAbbr(w, idx + 1, cnt + 1, sb, res);
        if (cnt > 0) sb.append(cnt);
        sb.append(w.charAt(idx));
        genAbbr(w, idx + 1, 0, sb, res);
        sb.setLength(len);
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        genAbbr("hi", 0, 0, new StringBuilder(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm6-p19',
    number: 119,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Additive Number Check',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Checks if a digit string can form an additive sequence (a + b = c).',
    code: `public class Main {
    static boolean isValid(String num, int a, int b, int idx) {
        if (idx == num.length()) return true;
        int sum = a + b;
        String sumStr = String.valueOf(sum);
        if (!num.startsWith(sumStr, idx)) return false;
        return isValid(num, b, sum, idx + sumStr.length());
    }

    static boolean isAdditive(String num) {
        int n = num.length();
        for (int i = 1; i <= n / 2; i++) {
            for (int j = 1; Math.max(i, j) <= n - i - j; j++) {
                String s1 = num.substring(0, i);
                String s2 = num.substring(i, i + j);
                if ((s1.length() > 1 && s1.charAt(0) == '0') || (s2.length() > 1 && s2.charAt(0) == '0')) continue;
                if (isValid(num, Integer.parseInt(s1), Integer.parseInt(s2), i + j)) return true;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        System.out.println("199100199 additive? " + isAdditive("199100199"));
    }
}`,
  },
  {
    id: 'm6-p20',
    number: 120,
    moduleId: 6,
    moduleTitle: 'Permutations & Combinatorics',
    title: 'Split String into Fibonacci Sequence',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Splits a digit string into a valid Fibonacci-like sequence of integers.',
    code: `import java.util.ArrayList;

public class Main {
    static boolean splitFib(String s, int idx, ArrayList<Integer> seq) {
        if (idx == s.length() && seq.size() >= 3) return true;
        for (int i = idx; i < s.length(); i++) {
            if (s.charAt(idx) == '0' && i > idx) break;
            int val = Integer.parseInt(s.substring(idx, i + 1));
            int sz = seq.size();
            if (sz >= 2 && val > seq.get(sz - 1) + seq.get(sz - 2)) break;
            if (sz < 2 || val == seq.get(sz - 1) + seq.get(sz - 2)) {
                seq.add(val);
                if (splitFib(s, i + 1, seq)) return true;
                seq.remove(seq.size() - 1);
            }
        }
        return false;
    }

    public static void main(String[] args) {
        ArrayList<Integer> seq = new ArrayList<>();
        splitFib("112358", 0, seq);
        System.out.println("Fibonacci split: " + seq);
    }
}`,
  },
];
