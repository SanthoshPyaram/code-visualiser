import type { RecursionProblem } from '../types/visualizer';

export const module4Problems: RecursionProblem[] = [
  {
    id: 'm4-p1',
    number: 56,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Reverse a String',
    difficulty: 'Beginner',
    category: 'String Basics',
    description: 'Reverses a string recursively by moving the first character to the end.',
    code: `public class Main {
    static String reverse(String s) {
        if (s.length() <= 1) return s;
        return reverse(s.substring(1)) + s.charAt(0);
    }

    public static void main(String[] args) {
        System.out.println(reverse("hello"));
    }
}`,
  },
  {
    id: 'm4-p2',
    number: 57,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Check Palindrome String',
    difficulty: 'Beginner',
    category: 'String Basics',
    description: 'Compares left and right characters moving inward toward the center.',
    code: `public class Main {
    static boolean isPalin(String s, int l, int r) {
        if (l >= r) return true;
        if (s.charAt(l) != s.charAt(r)) return false;
        return isPalin(s, l + 1, r - 1);
    }

    public static void main(String[] args) {
        String s = "racecar";
        System.out.println(s + " -> " + isPalin(s, 0, s.length() - 1));
    }
}`,
  },
  {
    id: 'm4-p3',
    number: 58,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Length of String Recursively',
    difficulty: 'Beginner',
    category: 'String Basics',
    description: 'Computes the length of a string without using s.length() inside the base logic.',
    code: `public class Main {
    static int strLen(String s) {
        if (s.equals("")) return 0;
        return 1 + strLen(s.substring(1));
    }

    public static void main(String[] args) {
        System.out.println("Length: " + strLen("java"));
    }
}`,
  },
  {
    id: 'm4-p4',
    number: 59,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: "Remove All Occurrences of 'a'",
    difficulty: 'Beginner',
    category: 'Filtering',
    description: "Skips every 'a' character while building the filtered result string.",
    code: `public class Main {
    static String removeA(String s, int idx) {
        if (idx == s.length()) return "";
        char ch = s.charAt(idx);
        if (ch == 'a') return removeA(s, idx + 1);
        return ch + removeA(s, idx + 1);
    }

    public static void main(String[] args) {
        System.out.println(removeA("baccad", 0));
    }
}`,
  },
  {
    id: 'm4-p5',
    number: 60,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Skip a Substring ("apple")',
    difficulty: 'Beginner',
    category: 'Filtering',
    description: 'Removes every occurrence of the substring "apple" from a given string.',
    code: `public class Main {
    static String skipApple(String s) {
        if (s.isEmpty()) return "";
        if (s.startsWith("apple")) {
            return skipApple(s.substring(5));
        }
        return s.charAt(0) + skipApple(s.substring(1));
    }

    public static void main(String[] args) {
        System.out.println(skipApple("bacapplecd"));
    }
}`,
  },
  {
    id: 'm4-p6',
    number: 61,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Remove Consecutive Duplicates',
    difficulty: 'Beginner',
    category: 'Filtering',
    description: 'Collapses consecutive identical characters into a single character.',
    code: `public class Main {
    static String dedup(String s) {
        if (s.length() <= 1) return s;
        if (s.charAt(0) == s.charAt(1)) {
            return dedup(s.substring(1));
        }
        return s.charAt(0) + dedup(s.substring(1));
    }

    public static void main(String[] args) {
        System.out.println(dedup("aaabbbccda"));
    }
}`,
  },
  {
    id: 'm4-p7',
    number: 62,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'First Uppercase Letter',
    difficulty: 'Beginner',
    category: 'Character Search',
    description: 'Finds and returns the first uppercase character in a string recursively.',
    code: `public class Main {
    static char firstUpper(String s, int idx) {
        if (idx == s.length()) return '-';
        if (Character.isUpperCase(s.charAt(idx))) {
            return s.charAt(idx);
        }
        return firstUpper(s, idx + 1);
    }

    public static void main(String[] args) {
        System.out.println("First uppercase: " + firstUpper("helloWorld", 0));
    }
}`,
  },
  {
    id: 'm4-p8',
    number: 63,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Count Vowels Recursively',
    difficulty: 'Beginner',
    category: 'Character Search',
    description: 'Counts the number of vowels (a, e, i, o, u) inside a string.',
    code: `public class Main {
    static boolean isVowel(char c) {
        c = Character.toLowerCase(c);
        return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
    }

    static int countVowels(String s, int idx) {
        if (idx == s.length()) return 0;
        int add = isVowel(s.charAt(idx)) ? 1 : 0;
        return add + countVowels(s, idx + 1);
    }

    public static void main(String[] args) {
        System.out.println("Vowels: " + countVowels("Recursion", 0));
    }
}`,
  },
  {
    id: 'm4-p9',
    number: 64,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Replace "pi" with "3.14"',
    difficulty: 'Beginner',
    category: 'String Transformation',
    description: 'Replaces every occurrence of "pi" in a string with "3.14".',
    code: `public class Main {
    static String replacePi(String s) {
        if (s.length() <= 1) return s;
        if (s.startsWith("pi")) {
            return "3.14" + replacePi(s.substring(2));
        }
        return s.charAt(0) + replacePi(s.substring(1));
    }

    public static void main(String[] args) {
        System.out.println(replacePi("xpipix"));
    }
}`,
  },
  {
    id: 'm4-p10',
    number: 65,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'String to Integer (atoi)',
    difficulty: 'Intermediate',
    category: 'String Parsing',
    description: 'Converts a numeric string into an integer recursively using base-10 accumulation.',
    code: `public class Main {
    static int atoiRec(String s, int n) {
        if (n == 1) return s.charAt(0) - '0';
        return 10 * atoiRec(s, n - 1) + (s.charAt(n - 1) - '0');
    }

    public static void main(String[] args) {
        String s = "4512";
        System.out.println("Parsed int: " + atoiRec(s, s.length()));
    }
}`,
  },
  {
    id: 'm4-p11',
    number: 66,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Adjacent Star Pair ("hello" -> "hel*lo")',
    difficulty: 'Beginner',
    category: 'String Transformation',
    description: 'Inserts a "*" between identical adjacent characters in a string.',
    code: `public class Main {
    static String pairStar(String s) {
        if (s.length() <= 1) return s;
        if (s.charAt(0) == s.charAt(1)) {
            return s.charAt(0) + "*" + pairStar(s.substring(1));
        }
        return s.charAt(0) + pairStar(s.substring(1));
    }

    public static void main(String[] args) {
        System.out.println(pairStar("hello"));
    }
}`,
  },
  {
    id: 'm4-p12',
    number: 67,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: "Move All 'x' to End",
    difficulty: 'Beginner',
    category: 'String Transformation',
    description: "Moves all occurrences of 'x' to the end while keeping relative order of others.",
    code: `public class Main {
    static String moveX(String s, int idx, int xCount) {
        if (idx == s.length()) {
            String tail = "";
            for (int i = 0; i < xCount; i++) tail += "x";
            return tail;
        }
        char ch = s.charAt(idx);
        if (ch == 'x') return moveX(s, idx + 1, xCount + 1);
        return ch + moveX(s, idx + 1, xCount);
    }

    public static void main(String[] args) {
        System.out.println(moveX("axbxcxd", 0, 0));
    }
}`,
  },
  {
    id: 'm4-p13',
    number: 68,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Check Balanced Parentheses Without Stack',
    difficulty: 'Intermediate',
    category: 'Validation',
    description: 'Uses recursion depth counter to validate balanced parentheses.',
    code: `public class Main {
    static boolean isBalanced(String s, int idx, int open) {
        if (open < 0) return false;
        if (idx == s.length()) return open == 0;
        char c = s.charAt(idx);
        if (c == '(') return isBalanced(s, idx + 1, open + 1);
        if (c == ')') return isBalanced(s, idx + 1, open - 1);
        return isBalanced(s, idx + 1, open);
    }

    public static void main(String[] args) {
        System.out.println("(a+(b)) balanced? " + isBalanced("(a+(b))", 0, 0));
    }
}`,
  },
  {
    id: 'm4-p14',
    number: 69,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Decode String ("3[a2[c]]")',
    difficulty: 'Intermediate',
    category: 'String Parsing',
    description: 'Recursively decodes nested k[encoded_string] brackets.',
    code: `public class Main {
    static int pos = 0;

    static String decode(String s) {
        StringBuilder sb = new StringBuilder();
        while (pos < s.length() && s.charAt(pos) != ']') {
            char c = s.charAt(pos);
            if (!Character.isDigit(c)) {
                sb.append(c);
                pos++;
            } else {
                int k = 0;
                while (pos < s.length() && Character.isDigit(s.charAt(pos))) {
                    k = k * 10 + (s.charAt(pos) - '0');
                    pos++;
                }
                pos++; // skip '['
                String inner = decode(s);
                pos++; // skip ']'
                for (int i = 0; i < k; i++) sb.append(inner);
            }
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.println(decode("3[a2[c]]"));
    }
}`,
  },
  {
    id: 'm4-p15',
    number: 70,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Count & Say Sequence',
    difficulty: 'Intermediate',
    category: 'String Generation',
    description: 'Generates the nth term of the run-length encoded Count & Say sequence.',
    code: `public class Main {
    static String countAndSay(int n) {
        if (n == 1) return "1";
        String prev = countAndSay(n - 1);
        StringBuilder sb = new StringBuilder();
        int count = 1;
        for (int i = 0; i < prev.length(); i++) {
            if (i + 1 < prev.length() && prev.charAt(i) == prev.charAt(i + 1)) {
                count++;
            } else {
                sb.append(count).append(prev.charAt(i));
                count = 1;
            }
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.println("Term 5: " + countAndSay(5));
    }
}`,
  },
  {
    id: 'm4-p16',
    number: 71,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'All Substrings of a String',
    difficulty: 'Beginner',
    category: 'Substrings',
    description: 'Prints every contiguous substring using start and end indices recursively.',
    code: `public class Main {
    static void printSubstrings(String s, int start, int end) {
        if (start == s.length()) return;
        if (end > s.length()) {
            printSubstrings(s, start + 1, start + 2);
            return;
        }
        System.out.print(s.substring(start, end) + " ");
        printSubstrings(s, start, end + 1);
    }

    public static void main(String[] args) {
        printSubstrings("abc", 0, 1);
    }
}`,
  },
  {
    id: 'm4-p17',
    number: 72,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Palindromic Substrings Count',
    difficulty: 'Intermediate',
    category: 'Substrings',
    description: 'Expands around centers recursively to count all palindromic substrings.',
    code: `public class Main {
    static int expand(String s, int l, int r) {
        if (l < 0 || r >= s.length() || s.charAt(l) != s.charAt(r)) return 0;
        return 1 + expand(s, l - 1, r + 1);
    }

    static int countPalindromes(String s, int idx) {
        if (idx == s.length()) return 0;
        int odd = expand(s, idx, idx);
        int even = expand(s, idx, idx + 1);
        return odd + even + countPalindromes(s, idx + 1);
    }

    public static void main(String[] args) {
        System.out.println("Palindromic substrings in 'aaa': " + countPalindromes("aaa", 0));
    }
}`,
  },
  {
    id: 'm4-p18',
    number: 73,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Wildcard Pattern Matching (? and *)',
    difficulty: 'Advanced',
    category: 'Pattern Matching',
    description: 'Matches text against pattern where ? matches any single char and * matches any sequence.',
    code: `public class Main {
    static boolean isMatch(String s, String p, int i, int j) {
        if (i == s.length() && j == p.length()) return true;
        if (j == p.length()) return false;
        if (i == s.length()) {
            return p.charAt(j) == '*' && isMatch(s, p, i, j + 1);
        }
        if (p.charAt(j) == s.charAt(i) || p.charAt(j) == '?') {
            return isMatch(s, p, i + 1, j + 1);
        }
        if (p.charAt(j) == '*') {
            return isMatch(s, p, i, j + 1) || isMatch(s, p, i + 1, j);
        }
        return false;
    }

    public static void main(String[] args) {
        System.out.println("Match: " + isMatch("abceb", "*a*b", 0, 0));
    }
}`,
  },
  {
    id: 'm4-p19',
    number: 74,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Regular Expression Matching (. and *)',
    difficulty: 'Advanced',
    category: 'Pattern Matching',
    description: 'Implements regex matching with . (any char) and * (zero or more of preceding).',
    code: `public class Main {
    static boolean regexMatch(String s, String p, int i, int j) {
        if (j == p.length()) return i == s.length();
        boolean firstMatch = (i < s.length()) &&
            (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.');
        if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
            return regexMatch(s, p, i, j + 2) ||
                   (firstMatch && regexMatch(s, p, i + 1, j));
        }
        return firstMatch && regexMatch(s, p, i + 1, j + 1);
    }

    public static void main(String[] args) {
        System.out.println("Regex match: " + regexMatch("aab", "c*a*b", 0, 0));
    }
}`,
  },
  {
    id: 'm4-p20',
    number: 75,
    moduleId: 4,
    moduleTitle: 'Strings & Character Recursion',
    title: 'Different Ways to Add Parentheses',
    difficulty: 'Advanced',
    category: 'Divide & Conquer',
    description: 'Splits expression at every operator and combines left and right evaluation results.',
    code: `import java.util.ArrayList;

public class Main {
    static ArrayList<Integer> diffWays(String expr) {
        ArrayList<Integer> res = new ArrayList<>();
        for (int i = 0; i < expr.length(); i++) {
            char c = expr.charAt(i);
            if (c == '+' || c == '-' || c == '*') {
                ArrayList<Integer> left = diffWays(expr.substring(0, i));
                ArrayList<Integer> right = diffWays(expr.substring(i + 1));
                for (int a : left) {
                    for (int b : right) {
                        if (c == '+') res.add(a + b);
                        else if (c == '-') res.add(a - b);
                        else res.add(a * b);
                    }
                }
            }
        }
        if (res.isEmpty()) res.add(Integer.parseInt(expr));
        return res;
    }

    public static void main(String[] args) {
        System.out.println(diffWays("2*3-4*5"));
    }
}`,
  },
];
