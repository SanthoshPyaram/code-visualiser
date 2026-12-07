import type { RecursionProblem } from '../types/visualizer';

export const module7Problems: RecursionProblem[] = [
  {
    id: 'm7-p1',
    number: 121,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Count Paths in M x N Grid (Right & Down)',
    difficulty: 'Beginner',
    category: 'Grid Paths',
    description: 'Counts unique paths from top-left (0,0) to bottom-right (m-1,n-1) moving Right or Down.',
    code: `public class Main {
    static int countPaths(int r, int c, int m, int n) {
        if (r == m - 1 || c == n - 1) return 1;
        return countPaths(r + 1, c, m, n) + countPaths(r, c + 1, m, n);
    }

    public static void main(String[] args) {
        System.out.println("Paths in 3x3: " + countPaths(0, 0, 3, 3));
    }
}`,
  },
  {
    id: 'm7-p2',
    number: 122,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Print All Grid Paths ("DDRR")',
    difficulty: 'Beginner',
    category: 'Grid Paths',
    description: 'Prints every Down/Right path string from (0,0) to (m-1,n-1).',
    code: `public class Main {
    static void printPaths(String path, int r, int c, int m, int n) {
        if (r == m - 1 && c == n - 1) {
            System.out.print(path + " ");
            return;
        }
        if (r < m - 1) printPaths(path + "D", r + 1, c, m, n);
        if (c < n - 1) printPaths(path + "R", r, c + 1, m, n);
    }

    public static void main(String[] args) {
        printPaths("", 0, 0, 3, 3);
    }
}`,
  },
  {
    id: 'm7-p3',
    number: 123,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Grid Paths with Obstacles',
    difficulty: 'Beginner',
    category: 'Grid Paths',
    description: 'Navigates a grid containing blocked cells (0 = blocked, 1 = open).',
    code: `public class Main {
    static void pathsObstacle(String p, int[][] maze, int r, int c) {
        if (r >= maze.length || c >= maze[0].length || maze[r][c] == 0) return;
        if (r == maze.length - 1 && c == maze[0].length - 1) {
            System.out.print(p + " ");
            return;
        }
        pathsObstacle(p + "D", maze, r + 1, c);
        pathsObstacle(p + "R", maze, r, c + 1);
    }

    public static void main(String[] args) {
        int[][] maze = {
            {1, 1, 1},
            {1, 0, 1},
            {1, 1, 1}
        };
        pathsObstacle("", maze, 0, 0);
    }
}`,
  },
  {
    id: 'm7-p4',
    number: 124,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Maze All 4 Directions (U, D, L, R) + Visited Matrix',
    difficulty: 'Intermediate',
    category: 'Matrix Backtracking',
    description: 'Explores Up, Down, Left, Right with a visited matrix and backtracks cells.',
    code: `public class Main {
    static void allPaths(String p, boolean[][] visited, int r, int c) {
        if (r == visited.length - 1 && c == visited[0].length - 1) {
            System.out.println(p);
            return;
        }
        if (visited[r][c]) return;
        visited[r][c] = true;
        if (r < visited.length - 1) allPaths(p + "D", visited, r + 1, c);
        if (c < visited[0].length - 1) allPaths(p + "R", visited, r, c + 1);
        if (r > 0) allPaths(p + "U", visited, r - 1, c);
        if (c > 0) allPaths(p + "L", visited, r, c - 1);
        visited[r][c] = false; // Backtrack
    }

    public static void main(String[] args) {
        boolean[][] visited = new boolean[3][3];
        allPaths("", visited, 0, 0);
    }
}`,
  },
  {
    id: 'm7-p5',
    number: 125,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Rat in a Maze (All Sorted Paths)',
    difficulty: 'Intermediate',
    category: 'Matrix Backtracking',
    description: 'Finds all lexicographically sorted paths (D, L, R, U) in a maze with obstacles.',
    code: `import java.util.ArrayList;

public class Main {
    static void solveMaze(int[][] m, int r, int c, String path, boolean[][] vis, ArrayList<String> res) {
        int n = m.length;
        if (r < 0 || c < 0 || r >= n || c >= n || m[r][c] == 0 || vis[r][c]) return;
        if (r == n - 1 && c == n - 1) {
            res.add(path);
            return;
        }
        vis[r][c] = true;
        solveMaze(m, r + 1, c, path + "D", vis, res);
        solveMaze(m, r, c - 1, path + "L", vis, res);
        solveMaze(m, r, c + 1, path + "R", vis, res);
        solveMaze(m, r - 1, c, path + "U", vis, res);
        vis[r][c] = false;
    }

    public static void main(String[] args) {
        int[][] m = {
            {1, 0, 0, 0},
            {1, 1, 0, 1},
            {1, 1, 0, 0},
            {0, 1, 1, 1}
        };
        ArrayList<String> res = new ArrayList<>();
        solveMaze(m, 0, 0, "", new boolean[4][4], res);
        System.out.println("Paths: " + res);
    }
}`,
  },
  {
    id: 'm7-p6',
    number: 126,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Flood Fill Algorithm',
    difficulty: 'Beginner',
    category: 'Grid DFS',
    description: 'Colors connected cells matching the starting color with a new color recursively.',
    code: `public class Main {
    static void floodFill(int[][] image, int r, int c, int orig, int newColor) {
        if (r < 0 || c < 0 || r >= image.length || c >= image[0].length) return;
        if (image[r][c] != orig) return;
        image[r][c] = newColor;
        floodFill(image, r + 1, c, orig, newColor);
        floodFill(image, r - 1, c, orig, newColor);
        floodFill(image, r, c + 1, orig, newColor);
        floodFill(image, r, c - 1, orig, newColor);
    }

    public static void main(String[] args) {
        int[][] image = {
            {1, 1, 1},
            {1, 1, 0},
            {1, 0, 1}
        };
        floodFill(image, 1, 1, image[1][1], 2);
        System.out.println("Center after fill: " + image[0][0]);
    }
}`,
  },
  {
    id: 'm7-p7',
    number: 127,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Number of Islands (DFS Grid Coloring)',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Counts connected islands of 1s by sinking visited land cells with DFS.',
    code: `public class Main {
    static void dfs(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] == '0') return;
        grid[r][c] = '0';
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
    }

    public static void main(String[] args) {
        char[][] grid = {
            {'1', '1', '0', '0'},
            {'1', '0', '0', '1'},
            {'0', '0', '1', '1'}
        };
        int islands = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {
                    islands++;
                    dfs(grid, r, c);
                }
            }
        }
        System.out.println("Islands: " + islands);
    }
}`,
  },
  {
    id: 'm7-p8',
    number: 128,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Max Area of Island',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Finds the largest connected component of 1s in a 2D binary grid.',
    code: `public class Main {
    static int area(int[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] == 0) return 0;
        grid[r][c] = 0;
        return 1 + area(grid, r + 1, c) + area(grid, r - 1, c)
                 + area(grid, r, c + 1) + area(grid, r, c - 1);
    }

    public static void main(String[] args) {
        int[][] grid = {
            {1, 1, 0, 0},
            {1, 0, 1, 1},
            {0, 0, 1, 1}
        };
        int maxArea = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) maxArea = Math.max(maxArea, area(grid, r, c));
            }
        }
        System.out.println("Max island area: " + maxArea);
    }
}`,
  },
  {
    id: 'm7-p9',
    number: 129,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Word Search in 2D Board',
    difficulty: 'Intermediate',
    category: 'Matrix Backtracking',
    description: 'Searches for a word in a 2D character grid using 4-directional backtracking.',
    code: `public class Main {
    static boolean exist(char[][] board, String word, int r, int c, int idx) {
        if (idx == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (board[r][c] != word.charAt(idx)) return false;
        char temp = board[r][c];
        board[r][c] = '#'; // Mark visited
        boolean found = exist(board, word, r + 1, c, idx + 1) ||
                        exist(board, word, r - 1, c, idx + 1) ||
                        exist(board, word, r, c + 1, idx + 1) ||
                        exist(board, word, r, c - 1, idx + 1);
        board[r][c] = temp; // Backtrack
        return found;
    }

    public static void main(String[] args) {
        char[][] board = {
            {'A', 'B', 'C', 'E'},
            {'S', 'F', 'C', 'S'},
            {'A', 'D', 'E', 'E'}
        };
        boolean found = false;
        for (int r = 0; r < board.length && !found; r++)
            for (int c = 0; c < board[0].length && !found; c++)
                if (exist(board, "ABCCED", r, c, 0)) found = true;
        System.out.println("Word found? " + found);
    }
}`,
  },
  {
    id: 'm7-p10',
    number: 130,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Word Search II (Multi-Word)',
    difficulty: 'Advanced',
    category: 'Matrix Backtracking',
    description: 'Finds which words from a dictionary list exist on a 2D character board.',
    code: `import java.util.ArrayList;

public class Main {
    static boolean findWord(char[][] b, String w, int r, int c, int idx) {
        if (idx == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(idx)) return false;
        char t = b[r][c];
        b[r][c] = '#';
        boolean ok = findWord(b, w, r + 1, c, idx + 1) || findWord(b, w, r - 1, c, idx + 1)
                  || findWord(b, w, r, c + 1, idx + 1) || findWord(b, w, r, c - 1, idx + 1);
        b[r][c] = t;
        return ok;
    }

    static boolean existsOnBoard(char[][] b, String w) {
        for (int r = 0; r < b.length; r++)
            for (int c = 0; c < b[0].length; c++)
                if (findWord(b, w, r, c, 0)) return true;
        return false;
    }

    public static void main(String[] args) {
        char[][] board = {{'o','a','a'},{'e','t','a'},{'i','h','k'}};
        String[] words = {"oath", "eat", "rain"};
        ArrayList<String> found = new ArrayList<>();
        for (String w : words) if (existsOnBoard(board, w)) found.add(w);
        System.out.println("Found words: " + found);
    }
}`,
  },
  {
    id: 'm7-p11',
    number: 131,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Path with Maximum Gold',
    difficulty: 'Intermediate',
    category: 'Matrix Backtracking',
    description: 'Collects maximum gold along any simple path avoiding zero cells.',
    code: `public class Main {
    static int collectGold(int[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] == 0) return 0;
        int gold = grid[r][c];
        grid[r][c] = 0;
        int best = Math.max(
            Math.max(collectGold(grid, r + 1, c), collectGold(grid, r - 1, c)),
            Math.max(collectGold(grid, r, c + 1), collectGold(grid, r, c - 1))
        );
        grid[r][c] = gold;
        return gold + best;
    }

    public static void main(String[] args) {
        int[][] grid = {{0, 6, 0}, {5, 8, 7}, {0, 9, 0}};
        int maxGold = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                maxGold = Math.max(maxGold, collectGold(grid, r, c));
        System.out.println("Max Gold: " + maxGold);
    }
}`,
  },
  {
    id: 'm7-p12',
    number: 132,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Unique Paths III (Visit Every Empty Square)',
    difficulty: 'Advanced',
    category: 'Matrix Backtracking',
    description: 'Counts Hamiltonian paths from start (1) to end (2) visiting every empty cell (0).',
    code: `public class Main {
    static int dfs(int[][] g, int r, int c, int remain) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] == -1) return 0;
        if (g[r][c] == 2) return remain == 0 ? 1 : 0;
        int prev = g[r][c];
        g[r][c] = -1;
        int paths = dfs(g, r + 1, c, remain - 1) + dfs(g, r - 1, c, remain - 1)
                  + dfs(g, r, c + 1, remain - 1) + dfs(g, r, c - 1, remain - 1);
        g[r][c] = prev;
        return paths;
    }

    public static void main(String[] args) {
        int[][] grid = {{1, 0, 0}, {0, 0, 0}, {0, 0, 2}};
        int empty = 1;
        int sr = 0, sc = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 0) empty++;
                if (grid[r][c] == 1) { sr = r; sc = c; }
            }
        }
        System.out.println("Hamiltonian paths: " + dfs(grid, sr, sc, empty));
    }
}`,
  },
  {
    id: 'm7-p13',
    number: 133,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: "Surrounded Regions ('O' to 'X')",
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: "Marks border-connected 'O' cells as safe, then flips captured regions to 'X'.",
    code: `public class Main {
    static void markSafe(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'O') return;
        b[r][c] = 'S';
        markSafe(b, r + 1, c); markSafe(b, r - 1, c);
        markSafe(b, r, c + 1); markSafe(b, r, c - 1);
    }

    public static void main(String[] args) {
        char[][] board = {
            {'X', 'X', 'X', 'X'},
            {'X', 'O', 'O', 'X'},
            {'X', 'X', 'O', 'X'},
            {'X', 'O', 'X', 'X'}
        };
        int R = board.length, C = board[0].length;
        for (int r = 0; r < R; r++) { markSafe(board, r, 0); markSafe(board, r, C - 1); }
        for (int c = 0; c < C; c++) { markSafe(board, 0, c); markSafe(board, R - 1, c); }
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                board[r][c] = (board[r][c] == 'S') ? 'O' : 'X';
        System.out.println("Captured center (1,1): " + board[1][1]);
    }
}`,
  },
  {
    id: 'm7-p14',
    number: 134,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Pacific Atlantic Water Flow',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Finds cells from which water can flow uphill-backwards from both oceans.',
    code: `public class Main {
    static void dfs(int[][] h, boolean[][] ocean, int r, int c, int prevH) {
        if (r < 0 || c < 0 || r >= h.length || c >= h[0].length || ocean[r][c] || h[r][c] < prevH) return;
        ocean[r][c] = true;
        dfs(h, ocean, r + 1, c, h[r][c]);
        dfs(h, ocean, r - 1, c, h[r][c]);
        dfs(h, ocean, r, c + 1, h[r][c]);
        dfs(h, ocean, r, c - 1, h[r][c]);
    }

    public static void main(String[] args) {
        int[][] heights = {{1, 2, 2}, {3, 2, 3}, {2, 4, 5}};
        int R = heights.length, C = heights[0].length;
        boolean[][] pac = new boolean[R][C], atl = new boolean[R][C];
        for (int r = 0; r < R; r++) { dfs(heights, pac, r, 0, 0); dfs(heights, atl, r, C - 1, 0); }
        for (int c = 0; c < C; c++) { dfs(heights, pac, 0, c, 0); dfs(heights, atl, R - 1, c, 0); }
        int count = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                if (pac[r][c] && atl[r][c]) count++;
        System.out.println("Cells reaching both oceans: " + count);
    }
}`,
  },
  {
    id: 'm7-p15',
    number: 135,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Shortest Path in Binary Matrix (DFS)',
    difficulty: 'Intermediate',
    category: 'Matrix Backtracking',
    description: 'Finds shortest 8-directional clear path from (0,0) to (n-1,n-1) via backtracking.',
    code: `public class Main {
    static int best = Integer.MAX_VALUE;

    static void dfs(int[][] g, int r, int c, int steps) {
        int n = g.length;
        if (r < 0 || c < 0 || r >= n || c >= n || g[r][c] != 0 || steps >= best) return;
        if (r == n - 1 && c == n - 1) {
            best = Math.min(best, steps);
            return;
        }
        g[r][c] = 1;
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr != 0 || dc != 0) dfs(g, r + dr, c + dc, steps + 1);
            }
        }
        g[r][c] = 0;
    }

    public static void main(String[] args) {
        int[][] g = {{0, 0, 0}, {1, 1, 0}, {1, 1, 0}};
        dfs(g, 0, 0, 1);
        System.out.println("Shortest path len: " + (best == Integer.MAX_VALUE ? -1 : best));
    }
}`,
  },
  {
    id: 'm7-p16',
    number: 136,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: "Knight's Tour Problem (Chessboard Animation)",
    difficulty: 'Advanced',
    category: 'Chessboard Backtracking',
    description: 'Moves a chess knight across a 5x5 board visiting every square exactly once.',
    code: `public class Main {
    static int[] dr = {1, 2, 2, 1, -1, -2, -2, -1};
    static int[] dc = {2, 1, -1, -2, -2, -1, 1, 2};

    static boolean tour(int[][] board, int r, int c, int move) {
        int rows = board.length, cols = board[0].length;
        if (move == rows * cols) return true;
        for (int i = 0; i < 8; i++) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && board[nr][nc] == -1) {
                board[nr][nc] = move;
                if (tour(board, nr, nc, move + 1)) return true;
                board[nr][nc] = -1;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int rows = 3, cols = 4;
        int[][] board = new int[rows][cols];
        for (int i = 0; i < rows; i++)
            for (int j = 0; j < cols; j++) board[i][j] = -1;
        board[0][0] = 0;
        System.out.println("Knight Tour found? " + tour(board, 0, 0, 1));
    }
}`,
  },
  {
    id: 'm7-p17',
    number: 137,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Minimum Knight Moves',
    difficulty: 'Intermediate',
    category: 'Chessboard Recursion',
    description: 'Computes minimum knight moves from (0,0) to (x,y) using symmetry reduction.',
    code: `public class Main {
    static int minMoves(int x, int y) {
        x = Math.abs(x);
        y = Math.abs(y);
        if (x + y == 0) return 0;
        if (x + y == 2) return 2;
        return 1 + Math.min(minMoves(x - 2, y - 1), minMoves(x - 1, y - 2));
    }

    public static void main(String[] args) {
        System.out.println("Moves to (5, 5): " + minMoves(5, 5));
    }
}`,
  },
  {
    id: 'm7-p18',
    number: 138,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Count Square Submatrices with All Ones',
    difficulty: 'Intermediate',
    category: 'Grid Recursion',
    description: 'Counts square submatrices of all 1s by finding largest square ending at each (r,c).',
    code: `public class Main {
    static int maxSq(int[][] m, int r, int c) {
        if (r < 0 || c < 0 || m[r][c] == 0) return 0;
        return 1 + Math.min(maxSq(m, r - 1, c - 1), Math.min(maxSq(m, r - 1, c), maxSq(m, r, c - 1)));
    }

    public static void main(String[] args) {
        int[][] m = {{0, 1, 1}, {1, 1, 1}, {0, 1, 1}};
        int total = 0;
        for (int r = 0; r < m.length; r++)
            for (int c = 0; c < m[0].length; c++) total += maxSq(m, r, c);
        System.out.println("Square submatrices: " + total);
    }
}`,
  },
  {
    id: 'm7-p19',
    number: 139,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Longest Increasing Path in a Matrix',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Finds the length of the longest strictly increasing path in a 2D matrix.',
    code: `public class Main {
    static int[][] dirs = {{1,0}, {-1,0}, {0,1}, {0,-1}};

    static int dfs(int[][] m, int r, int c) {
        int best = 1;
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nc >= 0 && nr < m.length && nc < m[0].length && m[nr][nc] > m[r][c]) {
                best = Math.max(best, 1 + dfs(m, nr, nc));
            }
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] m = {{9, 9, 4}, {6, 6, 8}, {2, 1, 1}};
        int ans = 0;
        for (int r = 0; r < m.length; r++)
            for (int c = 0; c < m[0].length; c++) ans = Math.max(ans, dfs(m, r, c));
        System.out.println("Longest path: " + ans);
    }
}`,
  },
  {
    id: 'm7-p20',
    number: 140,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Cherry Pickup Intro',
    difficulty: 'Advanced',
    category: 'Grid Recursion',
    description: 'Simulates two simultaneous paths from (0,0) to (n-1,n-1) maximizing collected cherries.',
    code: `public class Main {
    static int pickup(int[][] g, int r1, int c1, int r2) {
        int n = g.length;
        int c2 = r1 + c1 - r2;
        if (r1 >= n || c1 >= n || r2 >= n || c2 >= n || g[r1][c1] == -1 || g[r2][c2] == -1) return -9999;
        if (r1 == n - 1 && c1 == n - 1) return g[r1][c1];
        int cherries = g[r1][c1] + (r1 != r2 ? g[r2][c2] : 0);
        int best = Math.max(
            Math.max(pickup(g, r1 + 1, c1, r2 + 1), pickup(g, r1, c1 + 1, r2)),
            Math.max(pickup(g, r1 + 1, c1, r2), pickup(g, r1, c1 + 1, r2 + 1))
        );
        return cherries + best;
    }

    public static void main(String[] args) {
        int[][] grid = {{0, 1, -1}, {1, 0, -1}, {1, 1, 1}};
        System.out.println("Max cherries: " + Math.max(0, pickup(grid, 0, 0, 0)));
    }
}`,
  },
  {
    id: 'm7-p21',
    number: 141,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Dungeon Game Recursive',
    difficulty: 'Advanced',
    category: 'Grid Recursion',
    description: 'Finds minimum initial health required to reach bottom-right princess room.',
    code: `public class Main {
    static int minHP(int[][] d, int r, int c) {
        int R = d.length, C = d[0].length;
        if (r >= R || c >= C) return Integer.MAX_VALUE;
        if (r == R - 1 && c == C - 1) return Math.max(1, 1 - d[r][c]);
        int nextNeed = Math.min(minHP(d, r + 1, c), minHP(d, r, c + 1));
        return Math.max(1, nextNeed - d[r][c]);
    }

    public static void main(String[] args) {
        int[][] dungeon = {{-2, -3, 3}, {-5, -10, 1}, {10, 30, -5}};
        System.out.println("Min initial HP: " + minHP(dungeon, 0, 0));
    }
}`,
  },
  {
    id: 'm7-p22',
    number: 142,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Out of Boundary Paths',
    difficulty: 'Intermediate',
    category: 'Grid Recursion',
    description: 'Counts ways to move a ball out of an M x N grid within maxMoves steps.',
    code: `public class Main {
    static int findPaths(int m, int n, int moves, int r, int c) {
        if (r < 0 || c < 0 || r >= m || c >= n) return 1;
        if (moves == 0) return 0;
        return findPaths(m, n, moves - 1, r + 1, c) +
               findPaths(m, n, moves - 1, r - 1, c) +
               findPaths(m, n, moves - 1, r, c + 1) +
               findPaths(m, n, moves - 1, r, c - 1);
    }

    public static void main(String[] args) {
        System.out.println("Out-of-boundary paths: " + findPaths(2, 2, 2, 0, 0));
    }
}`,
  },
  {
    id: 'm7-p23',
    number: 143,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Robot Room Cleaner Simulation',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Simulates a spiral DFS robot cleaning every reachable open cell (1) in a room.',
    code: `public class Main {
    static int[][] dirs = {{-1,0}, {0,1}, {1,0}, {0,-1}};
    static int cleaned = 0;

    static void clean(int[][] room, boolean[][] vis, int r, int c) {
        if (r < 0 || c < 0 || r >= room.length || c >= room[0].length || room[r][c] == 0 || vis[r][c]) return;
        vis[r][c] = true;
        cleaned++;
        for (int[] d : dirs) {
            clean(room, vis, r + d[0], c + d[1]);
        }
    }

    public static void main(String[] args) {
        int[][] room = {{1, 1, 0}, {1, 1, 1}, {0, 1, 1}};
        clean(room, new boolean[3][3], 0, 0);
        System.out.println("Cells cleaned: " + cleaned);
    }
}`,
  },
  {
    id: 'm7-p24',
    number: 144,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Battleships in a Board',
    difficulty: 'Beginner',
    category: 'Grid DFS',
    description: 'Counts distinct battleships on a 2D board by sinking connected X cells.',
    code: `public class Main {
    static void sink(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'X') return;
        b[r][c] = '.';
        sink(b, r + 1, c);
        sink(b, r, c + 1);
    }

    public static void main(String[] args) {
        char[][] board = {
            {'X', '.', '.', 'X'},
            {'.', '.', '.', 'X'},
            {'.', '.', '.', 'X'}
        };
        int ships = 0;
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (board[r][c] == 'X') { ships++; sink(board, r, c); }
        System.out.println("Battleships: " + ships);
    }
}`,
  },
  {
    id: 'm7-p25',
    number: 145,
    moduleId: 7,
    moduleTitle: 'Grid, Maze & 2D Matrix Backtracking',
    title: 'Minesweeper Click Reveal',
    difficulty: 'Intermediate',
    category: 'Grid DFS',
    description: 'Reveals empty cells recursively on a Minesweeper board until numbered borders.',
    code: `public class Main {
    static void reveal(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'E') return;
        int mines = 0;
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nc >= 0 && nr < b.length && nc < b[0].length && b[nr][nc] == 'M') mines++;
            }
        }
        if (mines > 0) {
            b[r][c] = (char) ('0' + mines);
        } else {
            b[r][c] = 'B';
            for (int dr = -1; dr <= 1; dr++)
                for (int dc = -1; dc <= 1; dc++)
                    if (dr != 0 || dc != 0) reveal(b, r + dr, c + dc);
        }
    }

    public static void main(String[] args) {
        char[][] board = {
            {'E', 'E', 'E'},
            {'E', 'M', 'E'},
            {'E', 'E', 'E'}
        };
        reveal(board, 0, 0);
        System.out.println("Revealed (0,0): " + board[0][0]);
    }
}`,
  },
];
