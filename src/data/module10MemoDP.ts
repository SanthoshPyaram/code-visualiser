import type { RecursionProblem } from '../types/visualizer';

export const module10Problems: RecursionProblem[] = [
  {
    id: 'm10-p1',
    number: 186,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Climbing Stairs (Pure Recursion vs Memoized Cache)',
    difficulty: 'Beginner',
    category: '1D Memoization',
    description: 'Uses a dp[] cache array to avoid recomputing overlapping subproblems.',
    code: `import java.util.Arrays;

public class Main {
    static int climb(int n, int[] dp) {
        if (n <= 1) return 1;
        if (dp[n] != -1) return dp[n]; // Cache hit!
        dp[n] = climb(n - 1, dp) + climb(n - 2, dp);
        return dp[n];
    }

    public static void main(String[] args) {
        int n = 5;
        int[] dp = new int[n + 1];
        Arrays.fill(dp, -1);
        System.out.println("Ways to climb 5 stairs: " + climb(n, dp));
    }
}`,
  },
  {
    id: 'm10-p2',
    number: 187,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'House Robber (Pick / Skip with Cache)',
    difficulty: 'Intermediate',
    category: '1D Memoization',
    description: 'Maximizes loot without robbing adjacent houses using a memo array.',
    code: `import java.util.Arrays;

public class Main {
    static int rob(int[] nums, int idx, int[] dp) {
        if (idx >= nums.length) return 0;
        if (dp[idx] != -1) return dp[idx];
        int pick = nums[idx] + rob(nums, idx + 2, dp);
        int skip = rob(nums, idx + 1, dp);
        dp[idx] = Math.max(pick, skip);
        return dp[idx];
    }

    public static void main(String[] args) {
        int[] houses = {2, 7, 9, 3, 1};
        int[] dp = new int[houses.length];
        Arrays.fill(dp, -1);
        System.out.println("Max loot: " + rob(houses, 0, dp));
    }
}`,
  },
  {
    id: 'm10-p3',
    number: 188,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Frog Jump (1 or 2 Steps)',
    difficulty: 'Beginner',
    category: '1D Memoization',
    description: 'Finds minimum energy cost for a frog jumping 1 or 2 stones with memoization.',
    code: `import java.util.Arrays;

public class Main {
    static int minCost(int[] h, int i, int[] dp) {
        if (i == 0) return 0;
        if (dp[i] != -1) return dp[i];
        int one = minCost(h, i - 1, dp) + Math.abs(h[i] - h[i - 1]);
        int two = Integer.MAX_VALUE;
        if (i > 1) {
            two = minCost(h, i - 2, dp) + Math.abs(h[i] - h[i - 2]);
        }
        dp[i] = Math.min(one, two);
        return dp[i];
    }

    public static void main(String[] args) {
        int[] heights = {10, 20, 30, 10};
        int[] dp = new int[heights.length];
        Arrays.fill(dp, -1);
        System.out.println("Min energy: " + minCost(heights, heights.length - 1, dp));
    }
}`,
  },
  {
    id: 'm10-p4',
    number: 189,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Coin Change (Minimum Coins)',
    difficulty: 'Intermediate',
    category: 'Memoization',
    description: 'Finds fewest coins needed to make amount using top-down memoization.',
    code: `import java.util.Arrays;

public class Main {
    static int minCoins(int[] coins, int rem, int[] dp) {
        if (rem == 0) return 0;
        if (rem < 0) return 9999;
        if (dp[rem] != -1) return dp[rem];
        int best = 9999;
        for (int c : coins) {
            best = Math.min(best, 1 + minCoins(coins, rem - c, dp));
        }
        dp[rem] = best;
        return dp[rem];
    }

    public static void main(String[] args) {
        int[] coins = {1, 2, 5};
        int amount = 6;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, -1);
        int ans = minCoins(coins, amount, dp);
        System.out.println("Min coins for 6: " + (ans >= 9999 ? -1 : ans));
    }
}`,
  },
  {
    id: 'm10-p5',
    number: 190,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Coin Change II (Total Ways)',
    difficulty: 'Intermediate',
    category: '2D Memoization',
    description: 'Counts combinations of coins that sum to amount using a 2D memo table.',
    code: `public class Main {
    static int ways(int[] coins, int idx, int rem, int[][] dp) {
        if (rem == 0) return 1;
        if (rem < 0 || idx == coins.length) return 0;
        if (dp[idx][rem] != -1) return dp[idx][rem];
        int pick = ways(coins, idx, rem - coins[idx], dp);
        int skip = ways(coins, idx + 1, rem, dp);
        dp[idx][rem] = pick + skip;
        return dp[idx][rem];
    }

    public static void main(String[] args) {
        int[] coins = {1, 2, 5};
        int amt = 5;
        int[][] dp = new int[coins.length][amt + 1];
        for (int i = 0; i < coins.length; i++)
            for (int j = 0; j <= amt; j++) dp[i][j] = -1;
        System.out.println("Total ways: " + ways(coins, 0, amt, dp));
    }
}`,
  },
  {
    id: 'm10-p6',
    number: 191,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: '0/1 Knapsack (Live DP Table Fill)',
    difficulty: 'Intermediate',
    category: '2D Memoization',
    description: 'Maximizes item value within capacity W while filling a 2D memoization grid.',
    code: `public class Main {
    static int knap(int[] wt, int[] val, int idx, int cap, int[][] dp) {
        if (idx == wt.length || cap == 0) return 0;
        if (dp[idx][cap] != -1) return dp[idx][cap];
        int skip = knap(wt, val, idx + 1, cap, dp);
        int pick = 0;
        if (wt[idx] <= cap) {
            pick = val[idx] + knap(wt, val, idx + 1, cap - wt[idx], dp);
        }
        dp[idx][cap] = Math.max(pick, skip);
        return dp[idx][cap];
    }

    public static void main(String[] args) {
        int[] wt = {1, 3, 4};
        int[] val = {15, 20, 30};
        int W = 4;
        int[][] dp = new int[wt.length][W + 1];
        for (int i = 0; i < wt.length; i++)
            for (int j = 0; j <= W; j++) dp[i][j] = -1;
        System.out.println("Max value: " + knap(wt, val, 0, W, dp));
    }
}`,
  },
  {
    id: 'm10-p7',
    number: 192,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Longest Common Subsequence (LCS)',
    difficulty: 'Intermediate',
    category: 'String Memoization',
    description: 'Finds length of longest subsequence common to two strings using memoization.',
    code: `public class Main {
    static int lcs(String a, String b, int i, int j, int[][] dp) {
        if (i == a.length() || j == b.length()) return 0;
        if (dp[i][j] != -1) return dp[i][j];
        if (a.charAt(i) == b.charAt(j)) {
            dp[i][j] = 1 + lcs(a, b, i + 1, j + 1, dp);
        } else {
            dp[i][j] = Math.max(lcs(a, b, i + 1, j, dp), lcs(a, b, i, j + 1, dp));
        }
        return dp[i][j];
    }

    public static void main(String[] args) {
        String a = "abcde", b = "ace";
        int[][] dp = new int[a.length()][b.length()];
        for (int i = 0; i < a.length(); i++)
            for (int j = 0; j < b.length(); j++) dp[i][j] = -1;
        System.out.println("LCS length: " + lcs(a, b, 0, 0, dp));
    }
}`,
  },
  {
    id: 'm10-p8',
    number: 193,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Edit Distance (Levenshtein)',
    difficulty: 'Advanced',
    category: 'String Memoization',
    description: 'Computes minimum insert, delete, or replace operations to convert s1 into s2.',
    code: `public class Main {
    static int editDist(String a, String b, int i, int j, int[][] dp) {
        if (i == a.length()) return b.length() - j;
        if (j == b.length()) return a.length() - i;
        if (dp[i][j] != -1) return dp[i][j];
        if (a.charAt(i) == b.charAt(j)) {
            dp[i][j] = editDist(a, b, i + 1, j + 1, dp);
        } else {
            int ins = editDist(a, b, i, j + 1, dp);
            int del = editDist(a, b, i + 1, j, dp);
            int rep = editDist(a, b, i + 1, j + 1, dp);
            dp[i][j] = 1 + Math.min(ins, Math.min(del, rep));
        }
        return dp[i][j];
    }

    public static void main(String[] args) {
        String a = "horse", b = "ros";
        int[][] dp = new int[a.length()][b.length()];
        for (int i = 0; i < a.length(); i++)
            for (int j = 0; j < b.length(); j++) dp[i][j] = -1;
        System.out.println("Edit distance: " + editDist(a, b, 0, 0, dp));
    }
}`,
  },
  {
    id: 'm10-p9',
    number: 194,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Rod Cutting Problem',
    difficulty: 'Intermediate',
    category: 'Memoization',
    description: 'Finds max revenue obtainable by cutting a rod of length n and selling pieces.',
    code: `import java.util.Arrays;

public class Main {
    static int cutRod(int[] price, int len, int[] dp) {
        if (len == 0) return 0;
        if (dp[len] != -1) return dp[len];
        int maxVal = 0;
        for (int cut = 1; cut <= len; cut++) {
            maxVal = Math.max(maxVal, price[cut - 1] + cutRod(price, len - cut, dp));
        }
        dp[len] = maxVal;
        return dp[len];
    }

    public static void main(String[] args) {
        int[] price = {2, 5, 7, 8};
        int[] dp = new int[price.length + 1];
        Arrays.fill(dp, -1);
        System.out.println("Max revenue: " + cutRod(price, price.length, dp));
    }
}`,
  },
  {
    id: 'm10-p10',
    number: 195,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Matrix Chain Multiplication (MCM)',
    difficulty: 'Advanced',
    category: 'Interval Memoization',
    description: 'Finds the optimal parenthesization minimizing scalar multiplications.',
    code: `public class Main {
    static int mcm(int[] dims, int i, int j, int[][] dp) {
        if (i == j) return 0;
        if (dp[i][j] != -1) return dp[i][j];
        int minOps = Integer.MAX_VALUE;
        for (int k = i; k < j; k++) {
            int ops = mcm(dims, i, k, dp) + mcm(dims, k + 1, j, dp)
                    + dims[i - 1] * dims[k] * dims[j];
            minOps = Math.min(minOps, ops);
        }
        dp[i][j] = minOps;
        return dp[i][j];
    }

    public static void main(String[] args) {
        int[] dims = {10, 20, 30, 40};
        int n = dims.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) dp[i][j] = -1;
        System.out.println("Min scalar mults: " + mcm(dims, 1, n - 1, dp));
    }
}`,
  },
  {
    id: 'm10-p11',
    number: 196,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Burst Balloons',
    difficulty: 'Advanced',
    category: 'Interval Memoization',
    description: 'Chooses which balloon to burst LAST in interval (i..j) using memoization.',
    code: `public class Main {
    static int burst(int[] nums, int i, int j, int[][] dp) {
        if (i > j) return 0;
        if (dp[i][j] != -1) return dp[i][j];
        int best = 0;
        for (int k = i; k <= j; k++) {
            int coins = nums[i - 1] * nums[k] * nums[j + 1]
                      + burst(nums, i, k - 1, dp)
                      + burst(nums, k + 1, j, dp);
            best = Math.max(best, coins);
        }
        dp[i][j] = best;
        return dp[i][j];
    }

    public static void main(String[] args) {
        int[] nums = {1, 3, 1, 5, 8, 1};
        int n = nums.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) dp[i][j] = -1;
        System.out.println("Max coins: " + burst(nums, 1, n - 2, dp));
    }
}`,
  },
  {
    id: 'm10-p12',
    number: 197,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Scramble String',
    difficulty: 'Advanced',
    category: 'String Memoization',
    description: 'Determines if s2 is a scrambled binary-tree representation of s1.',
    code: `import java.util.HashMap;

public class Main {
    static HashMap<String, Boolean> memo = new HashMap<>();

    static boolean isScramble(String s1, String s2) {
        if (s1.equals(s2)) return true;
        if (s1.length() != s2.length()) return false;
        String key = s1 + "#" + s2;
        if (memo.containsKey(key)) return memo.get(key);
        int n = s1.length();
        for (int i = 1; i < n; i++) {
            if (isScramble(s1.substring(0, i), s2.substring(0, i)) &&
                isScramble(s1.substring(i), s2.substring(i))) {
                memo.put(key, true);
                return true;
            }
            if (isScramble(s1.substring(0, i), s2.substring(n - i)) &&
                isScramble(s1.substring(i), s2.substring(0, n - i))) {
                memo.put(key, true);
                return true;
            }
        }
        memo.put(key, false);
        return false;
    }

    public static void main(String[] args) {
        System.out.println("Scramble('great','rgeat')? " + isScramble("great", "rgeat"));
    }
}`,
  },
  {
    id: 'm10-p13',
    number: 198,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Egg Dropping Puzzle',
    difficulty: 'Advanced',
    category: '2D Memoization',
    description: 'Finds minimum worst-case trials with e eggs and f floors using memoization.',
    code: `public class Main {
    static int eggDrop(int e, int f, int[][] dp) {
        if (f <= 1 || e == 1) return f;
        if (dp[e][f] != -1) return dp[e][f];
        int minTrials = Integer.MAX_VALUE;
        for (int k = 1; k <= f; k++) {
            int worst = 1 + Math.max(eggDrop(e - 1, k - 1, dp), eggDrop(e, f - k, dp));
            minTrials = Math.min(minTrials, worst);
        }
        dp[e][f] = minTrials;
        return dp[e][f];
    }

    public static void main(String[] args) {
        int eggs = 2, floors = 6;
        int[][] dp = new int[eggs + 1][floors + 1];
        for (int i = 0; i <= eggs; i++)
            for (int j = 0; j <= floors; j++) dp[i][j] = -1;
        System.out.println("Min trials: " + eggDrop(eggs, floors, dp));
    }
}`,
  },
  {
    id: 'm10-p14',
    number: 199,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Wildcard Matching Memoized',
    difficulty: 'Advanced',
    category: 'String Memoization',
    description: 'Wildcard matching (? and *) accelerated with a HashMap memoization cache.',
    code: `import java.util.HashMap;

public class Main {
    static HashMap<String, Boolean> memo = new HashMap<>();

    static boolean match(String s, String p, int i, int j) {
        String key = i + "," + j;
        if (memo.containsKey(key)) return memo.get(key);
        boolean res;
        if (i == s.length() && j == p.length()) res = true;
        else if (j == p.length()) res = false;
        else if (i == s.length()) res = p.charAt(j) == '*' && match(s, p, i, j + 1);
        else if (p.charAt(j) == '?' || s.charAt(i) == p.charAt(j)) res = match(s, p, i + 1, j + 1);
        else if (p.charAt(j) == '*') res = match(s, p, i, j + 1) || match(s, p, i + 1, j);
        else res = false;
        memo.put(key, res);
        return res;
    }

    public static void main(String[] args) {
        System.out.println("Match: " + match("adceb", "*a*b", 0, 0));
    }
}`,
  },
  {
    id: 'm10-p15',
    number: 200,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Boolean Parenthesization',
    difficulty: 'Advanced',
    category: 'Interval Memoization',
    description: 'Counts ways to parenthesize a boolean expression (&, |, ^) to evaluate to true.',
    code: `import java.util.HashMap;

public class Main {
    static HashMap<String, Integer> memo = new HashMap<>();

    static int ways(String expr, int i, int j, boolean isTrue) {
        if (i > j) return 0;
        if (i == j) {
            if (isTrue) return expr.charAt(i) == 'T' ? 1 : 0;
            return expr.charAt(i) == 'F' ? 1 : 0;
        }
        String key = i + "," + j + "," + isTrue;
        if (memo.containsKey(key)) return memo.get(key);
        int ans = 0;
        for (int k = i + 1; k <= j - 1; k += 2) {
            int lT = ways(expr, i, k - 1, true);
            int lF = ways(expr, i, k - 1, false);
            int rT = ways(expr, k + 1, j, true);
            int rF = ways(expr, k + 1, j, false);
            char op = expr.charAt(k);
            if (op == '&') ans += isTrue ? (lT * rT) : (lT * rF + lF * rT + lF * rF);
            else if (op == '|') ans += isTrue ? (lT * rT + lT * rF + lF * rT) : (lF * rF);
            else if (op == '^') ans += isTrue ? (lT * rF + lF * rT) : (lT * rT + lF * rF);
        }
        memo.put(key, ans);
        return ans;
    }

    public static void main(String[] args) {
        String expr = "T|F&T";
        System.out.println("Ways for true: " + ways(expr, 0, expr.length() - 1, true));
    }
}`,
  },
  {
    id: 'm10-p16',
    number: 201,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Fibonacci Memoized vs Pure Tree',
    difficulty: 'Beginner',
    category: '1D Memoization',
    description: 'Demonstrates pruning the Fibonacci tree from exponential to O(n) using a HashMap cache.',
    code: `import java.util.HashMap;

public class Main {
    static HashMap<Integer, Integer> cache = new HashMap<>();

    static int fibMemo(int n) {
        if (n <= 1) return n;
        if (cache.containsKey(n)) return cache.get(n);
        int ans = fibMemo(n - 1) + fibMemo(n - 2);
        cache.put(n, ans);
        return ans;
    }

    public static void main(String[] args) {
        System.out.println("FibMemo(7) = " + fibMemo(7));
    }
}`,
  },
  {
    id: 'm10-p17',
    number: 202,
    moduleId: 10,
    moduleTitle: 'Recursion -> Memoization (DP Transition)',
    title: 'Minimum Path Sum in Grid (Memoized)',
    difficulty: 'Intermediate',
    category: '2D Memoization',
    description: 'Finds the path from top-left to bottom-right with minimum sum using a 2D memo table.',
    code: `public class Main {
    static int minPath(int[][] g, int r, int c, int[][] dp) {
        if (r == 0 && c == 0) return g[0][0];
        if (r < 0 || c < 0) return 99999;
        if (dp[r][c] != -1) return dp[r][c];
        dp[r][c] = g[r][c] + Math.min(minPath(g, r - 1, c, dp), minPath(g, r, c - 1, dp));
        return dp[r][c];
    }

    public static void main(String[] args) {
        int[][] grid = {{1, 3, 1}, {1, 5, 1}, {4, 2, 1}};
        int R = grid.length, C = grid[0].length;
        int[][] dp = new int[R][C];
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++) dp[i][j] = -1;
        System.out.println("Min path sum: " + minPath(grid, R - 1, C - 1, dp));
    }
}`,
  },
];
