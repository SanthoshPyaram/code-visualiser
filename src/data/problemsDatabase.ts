import type { RecursionProblem } from '../types/visualizer';
import { module1Problems } from './module1Basics';
import { module2Problems } from './module2Patterns';
import { module3Problems } from './module3DivideConquer';
import { module4Problems } from './module4Strings';
import { module5Problems } from './module5Subsets';
import { module6Problems } from './module6Permutations';
import { module7Problems } from './module7Grids';
import { module8Problems } from './module8Backtracking';
import { module9Problems } from './module9TreesLists';
import { module10Problems } from './module10MemoDP';
import { module11Problems } from './module11Oops';
import { module12Problems } from './module12StringsJava';

export interface ModuleMetadata {
  id: number;
  title: string;
  subtitle: string;
  count: number;
}

export const MODULE_LIST: ModuleMetadata[] = [
  { id: 1, title: 'Absolute Basics & Call Stack Intuition', subtitle: 'Winding, unwinding, digits, math & Fibonacci', count: module1Problems.length },
  { id: 2, title: 'Loop vs. Recursion & Pattern Printing', subtitle: 'Triangles, recursive sorts & array scans', count: module2Problems.length },
  { id: 3, title: 'Binary Search & Divide and Conquer', subtitle: 'Merge Sort, Quick Sort, Hanoi & Josephus', count: module3Problems.length },
  { id: 4, title: 'Strings & Character Recursion', subtitle: 'Filtering, decoding, substrings & pattern match', count: module4Problems.length },
  { id: 5, title: 'Subsets, Subsequences & Pick / Not-Pick', subtitle: 'Power set, Combination Sum & Target Sum', count: module5Problems.length },
  { id: 6, title: 'Permutations & Combinatorics', subtitle: 'String/array perms, Catalan, Gray code & dice', count: module6Problems.length },
  { id: 7, title: 'Grid, Maze & 2D Matrix Backtracking', subtitle: 'Rat in a Maze, Flood Fill, Islands & Knights', count: module7Problems.length },
  { id: 8, title: 'Classic Hard Backtracking & CSP', subtitle: 'N-Queens, Sudoku, M-Coloring & Word Break', count: module8Problems.length },
  { id: 9, title: 'Linked Lists, Stacks & Trees via Recursion', subtitle: 'List reversal, stack sort & tree traversals', count: module9Problems.length },
  { id: 10, title: 'Recursion -> Memoization (DP Transition)', subtitle: 'DP tables, LCS, Knapsack & Edit Distance', count: module10Problems.length },
  { id: 11, title: 'Java OOPs, Inheritance & Polymorphism', subtitle: 'Classes, Heap Objects, super(), Interfaces & instanceof', count: module11Problems.length },
  { id: 12, title: 'Strings, StringBuilder & Java Collections', subtitle: 'String Pool vs Heap, StringBuilder buffers, Deque, Heap & Maps', count: module12Problems.length },
];

export const PROBLEMS_DATABASE: RecursionProblem[] = [
  ...module1Problems,
  ...module2Problems,
  ...module3Problems,
  ...module4Problems,
  ...module5Problems,
  ...module6Problems,
  ...module7Problems,
  ...module8Problems,
  ...module9Problems,
  ...module10Problems,
  ...module11Problems,
  ...module12Problems,
];
