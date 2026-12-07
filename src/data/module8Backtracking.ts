import type { RecursionProblem } from '../types/visualizer';

export const module8Problems: RecursionProblem[] = [
  {
    id: 'm8-p1',
    number: 146,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'N-Queens (Chessboard Animation)',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Places N queens on an N x N chessboard so no two queens attack each other.',
    code: `public class Main {
    static boolean isSafe(char[][] board, int row, int col) {
        for (int i = 0; i < row; i++)
            if (board[i][col] == 'Q') return false;
        for (int i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--)
            if (board[i][j] == 'Q') return false;
        for (int i = row - 1, j = col + 1; i >= 0 && j < board.length; i--, j++)
            if (board[i][j] == 'Q') return false;
        return true;
    }

    static boolean solveNQueens(char[][] board, int row) {
        if (row == board.length) {
            return true;
        }
        for (int col = 0; col < board.length; col++) {
            if (isSafe(board, row, col)) {
                board[row][col] = 'Q';
                if (solveNQueens(board, row + 1)) return true;
                board[row][col] = '.'; // Backtrack
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int n = 4;
        char[][] board = new char[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) board[i][j] = '.';
        System.out.println("Solved 4-Queens? " + solveNQueens(board, 0));
    }
}`,
  },
  {
    id: 'm8-p2',
    number: 147,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'N-Queens II (Count Solutions)',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Counts all distinct valid placements of N queens on an N x N board.',
    code: `public class Main {
    static boolean safe(char[][] b, int r, int c) {
        for (int i = 0; i < r; i++) if (b[i][c] == 'Q') return false;
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) if (b[i][j] == 'Q') return false;
        for (int i = r - 1, j = c + 1; i >= 0 && j < b.length; i--, j++) if (b[i][j] == 'Q') return false;
        return true;
    }

    static int countQueens(char[][] b, int r) {
        if (r == b.length) return 1;
        int total = 0;
        for (int c = 0; c < b.length; c++) {
            if (safe(b, r, c)) {
                b[r][c] = 'Q';
                total += countQueens(b, r + 1);
                b[r][c] = '.';
            }
        }
        return total;
    }

    public static void main(String[] args) {
        int n = 4;
        char[][] b = new char[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) b[i][j] = '.';
        System.out.println("Total 4-Queens solutions: " + countQueens(b, 0));
    }
}`,
  },
  {
    id: 'm8-p3',
    number: 148,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Sudoku Solver (9x9 Grid Filling)',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Solves a 9x9 Sudoku puzzle step-by-step by trying digits 1..9 and backtracking.',
    code: `public class Main {
    static boolean isValid(int[][] board, int r, int c, int num) {
        for (int i = 0; i < 9; i++) {
            if (board[r][i] == num || board[i][c] == num) return false;
        }
        int sr = (r / 3) * 3, sc = (c / 3) * 3;
        for (int i = 0; i < 3; i++)
            for (int j = 0; j < 3; j++)
                if (board[sr + i][sc + j] == num) return false;
        return true;
    }

    static boolean solveSudoku(int[][] board) {
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == 0) {
                    for (int d = 1; d <= 9; d++) {
                        if (isValid(board, r, c, d)) {
                            board[r][c] = d;
                            if (solveSudoku(board)) return true;
                            board[r][c] = 0; // Backtrack
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] board = {
            {5,3,4,6,7,8,9,1,2},
            {6,7,2,1,9,5,3,4,8},
            {1,9,8,3,4,2,5,6,7},
            {8,5,9,7,6,1,4,2,3},
            {4,2,6,8,5,3,7,9,1},
            {7,1,3,9,2,4,8,5,6},
            {9,6,1,5,3,7,2,0,4},
            {2,8,7,4,1,9,0,3,0},
            {3,4,5,2,8,6,0,7,0}
        };
        System.out.println("Sudoku solved? " + solveSudoku(board));
    }
}`,
  },
  {
    id: 'm8-p4',
    number: 149,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'M-Coloring Problem (Graph Node Coloring)',
    difficulty: 'Advanced',
    category: 'Graph Backtracking',
    description: 'Assigns up to M colors to graph vertices so no adjacent vertices share a color.',
    code: `public class Main {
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
        int[][] graph = {
            {0, 1, 1, 1},
            {1, 0, 1, 0},
            {1, 1, 0, 1},
            {1, 0, 1, 0}
        };
        int[] colors = new int[4];
        System.out.println("3-colorable? " + colorGraph(0, graph, colors, 3));
    }
}`,
  },
  {
    id: 'm8-p5',
    number: 150,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Hamiltonian Path & Cycle',
    difficulty: 'Advanced',
    category: 'Graph Backtracking',
    description: 'Finds a cycle visiting every vertex in an undirected graph exactly once.',
    code: `public class Main {
    static boolean hamCycle(int[][] g, int[] path, boolean[] vis, int pos) {
        if (pos == g.length) {
            return g[path[pos - 1]][path[0]] == 1;
        }
        for (int v = 1; v < g.length; v++) {
            if (!vis[v] && g[path[pos - 1]][v] == 1) {
                vis[v] = true;
                path[pos] = v;
                if (hamCycle(g, path, vis, pos + 1)) return true;
                vis[v] = false;
                path[pos] = -1;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] g = {
            {0, 1, 0, 1},
            {1, 0, 1, 0},
            {0, 1, 0, 1},
            {1, 0, 1, 0}
        };
        int[] path = new int[4];
        boolean[] vis = new boolean[4];
        vis[0] = true;
        System.out.println("Hamiltonian cycle exists? " + hamCycle(g, path, vis, 1));
    }
}`,
  },
  {
    id: 'm8-p6',
    number: 151,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Palindrome Partitioning',
    difficulty: 'Intermediate',
    category: 'String Partitioning',
    description: 'Partitions a string such that every substring in the partition is a palindrome.',
    code: `import java.util.ArrayList;

public class Main {
    static boolean isPal(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l++) != s.charAt(r--)) return false;
        }
        return true;
    }

    static void partition(String s, int start, ArrayList<String> curr, ArrayList<ArrayList<String>> res) {
        if (start == s.length()) {
            res.add(new ArrayList<>(curr));
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (isPal(s, start, end)) {
                curr.add(s.substring(start, end + 1));
                partition(s, end + 1, curr, res);
                curr.remove(curr.size() - 1);
            }
        }
    }

    public static void main(String[] args) {
        ArrayList<ArrayList<String>> res = new ArrayList<>();
        partition("aab", 0, new ArrayList<>(), res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm8-p7',
    number: 152,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Restore IP Addresses',
    difficulty: 'Intermediate',
    category: 'String Partitioning',
    description: 'Inserts 3 dots into a digit string to generate all valid IPv4 addresses.',
    code: `import java.util.ArrayList;

public class Main {
    static void restore(String s, int idx, int parts, String curr, ArrayList<String> res) {
        if (parts == 4 && idx == s.length()) {
            res.add(curr.substring(0, curr.length() - 1));
            return;
        }
        if (parts >= 4 || idx >= s.length()) return;
        for (int len = 1; len <= 3 && idx + len <= s.length(); len++) {
            String seg = s.substring(idx, idx + len);
            if ((seg.length() > 1 && seg.charAt(0) == '0') || Integer.parseInt(seg) > 255) continue;
            restore(s, idx + len, parts + 1, curr + seg + ".", res);
        }
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        restore("25525511135", 0, 0, "", res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm8-p8',
    number: 153,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Word Break I & II',
    difficulty: 'Advanced',
    category: 'String Partitioning',
    description: 'Segments a string into space-separated dictionary words using backtracking.',
    code: `import java.util.ArrayList;
import java.util.HashSet;

public class Main {
    static void wordBreak(String s, int idx, HashSet<String> dict, String curr, ArrayList<String> res) {
        if (idx == s.length()) {
            res.add(curr.trim());
            return;
        }
        for (int end = idx + 1; end <= s.length(); end++) {
            String sub = s.substring(idx, end);
            if (dict.contains(sub)) {
                wordBreak(s, end, dict, curr + sub + " ", res);
            }
        }
    }

    public static void main(String[] args) {
        HashSet<String> dict = new HashSet<>();
        dict.add("cat"); dict.add("cats"); dict.add("and"); dict.add("sand"); dict.add("dog");
        ArrayList<String> res = new ArrayList<>();
        wordBreak("catsanddog", 0, dict, "", res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm8-p9',
    number: 154,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Expression Add Operators (+, -, *)',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Inserts +, -, * between digits so the evaluated expression equals target.',
    code: `import java.util.ArrayList;

public class Main {
    static void addOps(String num, int target, int idx, String path, int eval, int mult, ArrayList<String> res) {
        if (idx == num.length()) {
            if (eval == target) res.add(path);
            return;
        }
        for (int i = idx; i < num.length(); i++) {
            if (i != idx && num.charAt(idx) == '0') break;
            int cur = Integer.parseInt(num.substring(idx, i + 1));
            if (idx == 0) {
                addOps(num, target, i + 1, "" + cur, cur, cur, res);
            } else {
                addOps(num, target, i + 1, path + "+" + cur, eval + cur, cur, res);
                addOps(num, target, i + 1, path + "-" + cur, eval - cur, -cur, res);
                addOps(num, target, i + 1, path + "*" + cur, eval - mult + mult * cur, mult * cur, res);
            }
        }
    }

    public static void main(String[] args) {
        ArrayList<String> res = new ArrayList<>();
        addOps("123", 6, 0, "", 0, 0, res);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm8-p10',
    number: 155,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Remove Invalid Parentheses',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Removes minimum invalid parentheses to make the expression valid.',
    code: `import java.util.HashSet;

public class Main {
    static void removeInv(String s, int idx, int lRem, int rRem, int open, String curr, HashSet<String> res) {
        if (idx == s.length()) {
            if (lRem == 0 && rRem == 0 && open == 0) res.add(curr);
            return;
        }
        char c = s.charAt(idx);
        if (c == '(' && lRem > 0) removeInv(s, idx + 1, lRem - 1, rRem, open, curr, res);
        if (c == ')' && rRem > 0) removeInv(s, idx + 1, lRem, rRem - 1, open, curr, res);
        if (c != '(' && c != ')') removeInv(s, idx + 1, lRem, rRem, open, curr + c, res);
        else if (c == '(') removeInv(s, idx + 1, lRem, rRem, open + 1, curr + c, res);
        else if (open > 0) removeInv(s, idx + 1, lRem, rRem, open - 1, curr + c, res);
    }

    public static void main(String[] args) {
        HashSet<String> res = new HashSet<>();
        removeInv("()())()", 0, 0, 1, 0, "", res);
        System.out.println("Valid: " + res);
    }
}`,
  },
  {
    id: 'm8-p11',
    number: 156,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Cryptarithmetic Puzzle Solver',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Solves A + B = C digit assignment where each unique letter maps to a distinct digit.',
    code: `public class Main {
    static boolean solve(String letters, int idx, int[] map, boolean[] used) {
        if (idx == letters.length()) {
            int ab = map[0] * 10 + map[1];
            int ad = map[0] * 10 + map[3];
            return ab + map[2] == ad;
        }
        for (int d = 0; d <= 9; d++) {
            if (idx == 0 && d == 0) continue;
            if (!used[d]) {
                used[d] = true;
                map[idx] = d;
                if (solve(letters, idx + 1, map, used)) return true;
                used[d] = false;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] map = new int[4]; // AB + C = AD
        if (solve("ABCD", 0, map, new boolean[10])) {
            System.out.println("Solution: " + map[0] + "" + map[1] + " + " + map[2] + " = " + map[0] + "" + map[3]);
        }
    }
}`,
  },
  {
    id: 'm8-p12',
    number: 157,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Matchsticks to Square',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Checks if matchsticks can be partitioned into 4 equal-length sides of a square.',
    code: `public class Main {
    static boolean canForm(int[] m, int idx, int[] sides, int target) {
        if (idx == m.length) {
            return sides[0] == target && sides[1] == target && sides[2] == target && sides[3] == target;
        }
        for (int s = 0; s < 4; s++) {
            if (sides[s] + m[idx] <= target) {
                sides[s] += m[idx];
                if (canForm(m, idx + 1, sides, target)) return true;
                sides[s] -= m[idx];
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] sticks = {1, 1, 2, 2, 2};
        int sum = 0;
        for (int x : sticks) sum += x;
        System.out.println("Square possible? " + (sum % 4 == 0 && canForm(sticks, 0, new int[4], sum / 4)));
    }
}`,
  },
  {
    id: 'm8-p13',
    number: 158,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Tug of War (Minimum Subset Sum Difference)',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Splits n elements into two balanced teams minimizing absolute sum difference.',
    code: `public class Main {
    static int minDiff = Integer.MAX_VALUE;

    static void tugOfWar(int[] arr, int idx, int countA, int sumA, int totalSum) {
        if (countA == arr.length / 2) {
            int sumB = totalSum - sumA;
            minDiff = Math.min(minDiff, Math.abs(sumA - sumB));
            return;
        }
        if (idx == arr.length) return;
        tugOfWar(arr, idx + 1, countA + 1, sumA + arr[idx], totalSum);
        tugOfWar(arr, idx + 1, countA, sumA, totalSum);
    }

    public static void main(String[] args) {
        int[] arr = {3, 4, 5, -3, 100, 1};
        int total = 0;
        for (int x : arr) total += x;
        tugOfWar(arr, 0, 0, 0, total);
        System.out.println("Min team diff: " + minDiff);
    }
}`,
  },
  {
    id: 'm8-p14',
    number: 159,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Maximum Number Possible by At-Most K Swaps',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Finds the largest number achievable by swapping digits at most K times.',
    code: `public class Main {
    static String maxNum = "";

    static void findMax(char[] digits, int k, int idx) {
        String cur = new String(digits);
        if (cur.compareTo(maxNum) > 0) maxNum = cur;
        if (k == 0 || idx == digits.length) return;
        char maxD = digits[idx];
        for (int j = idx + 1; j < digits.length; j++) {
            if (digits[j] > maxD) maxD = digits[j];
        }
        if (maxD != digits[idx]) k--;
        for (int j = digits.length - 1; j >= idx; j--) {
            if (digits[j] == maxD) {
                char t = digits[idx]; digits[idx] = digits[j]; digits[j] = t;
                findMax(digits, k, idx + 1);
                t = digits[idx]; digits[idx] = digits[j]; digits[j] = t;
            }
        }
    }

    public static void main(String[] args) {
        String s = "129814";
        maxNum = s;
        findMax(s.toCharArray(), 2, 0);
        System.out.println("Max after 2 swaps: " + maxNum);
    }
}`,
  },
  {
    id: 'm8-p15',
    number: 160,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Crossword Puzzle Solver',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Places words horizontally or vertically into blank slots of a crossword grid.',
    code: `public class Main {
    static boolean canPlaceH(char[][] g, String w, int r, int c) {
        if (c + w.length() > g[0].length) return false;
        for (int i = 0; i < w.length(); i++) {
            if (g[r][c + i] != '-' && g[r][c + i] != w.charAt(i)) return false;
        }
        return true;
    }

    static boolean solve(char[][] g, String[] words, int idx) {
        if (idx == words.length) return true;
        String w = words[idx];
        for (int r = 0; r < g.length; r++) {
            for (int c = 0; c < g[0].length; c++) {
                if (canPlaceH(g, w, r, c)) {
                    char[] saved = new char[w.length()];
                    for (int i = 0; i < w.length(); i++) { saved[i] = g[r][c + i]; g[r][c + i] = w.charAt(i); }
                    if (solve(g, words, idx + 1)) return true;
                    for (int i = 0; i < w.length(); i++) g[r][c + i] = saved[i];
                }
            }
        }
        return false;
    }

    public static void main(String[] args) {
        char[][] grid = {
            {'+', '-', '-', '-', '+'},
            {'+', '+', '+', '+', '+'},
            {'+', '-', '-', '+', '+'}
        };
        String[] words = {"CAT", "HI"};
        System.out.println("Crossword solved? " + solve(grid, words, 0));
    }
}`,
  },
  {
    id: 'm8-p16',
    number: 161,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Gray Code Backtracking',
    difficulty: 'Intermediate',
    category: 'Backtracking',
    description: 'Finds an n-bit Gray code sequence using bit-flipping backtracking.',
    code: `import java.util.ArrayList;
import java.util.HashSet;

public class Main {
    static boolean backtrack(int n, ArrayList<Integer> res, HashSet<Integer> seen) {
        if (res.size() == (1 << n)) return true;
        int cur = res.get(res.size() - 1);
        for (int i = 0; i < n; i++) {
            int next = cur ^ (1 << i);
            if (!seen.contains(next)) {
                seen.add(next);
                res.add(next);
                if (backtrack(n, res, seen)) return true;
                res.remove(res.size() - 1);
                seen.remove(next);
            }
        }
        return false;
    }

    public static void main(String[] args) {
        ArrayList<Integer> res = new ArrayList<>();
        HashSet<Integer> seen = new HashSet<>();
        res.add(0); seen.add(0);
        backtrack(3, res, seen);
        System.out.println(res);
    }
}`,
  },
  {
    id: 'm8-p17',
    number: 162,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Android Unlock Patterns',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Counts valid Android lock patterns of length m..n respecting intermediate key jumps.',
    code: `public class Main {
    static int dfs(boolean[] vis, int[][] skip, int cur, int remain) {
        if (remain == 0) return 1;
        vis[cur] = true;
        int ways = 0;
        for (int next = 1; next <= 9; next++) {
            int mid = skip[cur][next];
            if (!vis[next] && (mid == 0 || vis[mid])) {
                ways += dfs(vis, skip, next, remain - 1);
            }
        }
        vis[cur] = false;
        return ways;
    }

    public static void main(String[] args) {
        int[][] skip = new int[10][10];
        skip[1][3] = skip[3][1] = 2;
        skip[1][7] = skip[7][1] = 4;
        skip[3][9] = skip[9][3] = 6;
        skip[7][9] = skip[9][7] = 8;
        skip[1][9] = skip[9][1] = skip[3][7] = skip[7][3] = skip[2][8] = skip[8][2] = skip[4][6] = skip[6][4] = 5;
        boolean[] vis = new boolean[10];
        int total = dfs(vis, skip, 1, 1) * 4 + dfs(vis, skip, 2, 1) * 4 + dfs(vis, skip, 5, 1);
        System.out.println("Length-2 patterns: " + total);
    }
}`,
  },
  {
    id: 'm8-p18',
    number: 163,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Zuma Game (Group Collapse)',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Recursively collapses groups of 3+ matching balls and tries hand insertions.',
    code: `public class Main {
    static String shrink(String b) {
        int i = 0;
        while (i < b.length()) {
            int j = i;
            while (j < b.length() && b.charAt(j) == b.charAt(i)) j++;
            if (j - i >= 3) return shrink(b.substring(0, i) + b.substring(j));
            i = j;
        }
        return b;
    }

    static int minBalls(String board, String hand) {
        board = shrink(board);
        if (board.isEmpty()) return 0;
        int ans = 100;
        for (int i = 0; i < board.length(); i++) {
            for (int h = 0; h < hand.length(); h++) {
                if (board.charAt(i) == hand.charAt(h)) {
                    String nextB = board.substring(0, i) + hand.charAt(h) + board.substring(i);
                    String nextH = hand.substring(0, h) + hand.substring(h + 1);
                    ans = Math.min(ans, 1 + minBalls(nextB, nextH));
                }
            }
        }
        return ans;
    }

    public static void main(String[] args) {
        int res = minBalls("WRRBBW", "RB");
        System.out.println("Min balls needed: " + (res >= 100 ? -1 : res));
    }
}`,
  },
  {
    id: 'm8-p19',
    number: 164,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Verbal Arithmetic Puzzle',
    difficulty: 'Advanced',
    category: 'Constraint Satisfaction',
    description: 'Checks if a digit assignment satisfies word1 + word2 = result.',
    code: `public class Main {
    static boolean check(String chars, int idx, int[] assign, boolean[] used) {
        if (idx == chars.length()) {
            int ab = assign[0] * 10 + assign[1];
            int c = assign[2];
            int ba = assign[1] * 10 + assign[0];
            return ab + c == ba;
        }
        for (int d = 0; d <= 9; d++) {
            if ((idx == 0 || idx == 1) && d == 0) continue;
            if (!used[d]) {
                used[d] = true;
                assign[idx] = d;
                if (check(chars, idx + 1, assign, used)) return true;
                used[d] = false;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] assign = new int[3];
        System.out.println("AB+C=BA solvable? " + check("ABC", 0, assign, new boolean[10]));
    }
}`,
  },
  {
    id: 'm8-p20',
    number: 165,
    moduleId: 8,
    moduleTitle: 'Classic Hard Backtracking & Constraint Satisfaction',
    title: 'Optimal Account Balancing',
    difficulty: 'Advanced',
    category: 'Backtracking',
    description: 'Finds the minimum number of debt-settling transactions among friends.',
    code: `public class Main {
    static int settle(int[] debt, int idx) {
        while (idx < debt.length && debt[idx] == 0) idx++;
        if (idx == debt.length) return 0;
        int minTx = Integer.MAX_VALUE;
        for (int i = idx + 1; i < debt.length; i++) {
            if (debt[idx] * debt[i] < 0) {
                debt[i] += debt[idx];
                minTx = Math.min(minTx, 1 + settle(debt, idx + 1));
                debt[i] -= debt[idx];
            }
        }
        return minTx;
    }

    public static void main(String[] args) {
        int[] balances = {-5, 2, 3};
        System.out.println("Min transactions: " + settle(balances, 0));
    }
}`,
  },
];
