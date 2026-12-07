import type { RecursionProblem } from '../types/visualizer';

export const module1Problems: RecursionProblem[] = [
  {
    id: 'm1-p1',
    number: 1,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Print N to 1',
    difficulty: 'Beginner',
    category: 'Call Stack Basics',
    description: 'Prints numbers from N down to 1 before making each recursive call (pre-order work).',
    code: `public class Main {
    static void printNto1(int n) {
        if (n == 0) {
            return; // Base case
        }
        System.out.print(n + " ");
        printNto1(n - 1);
    }

    public static void main(String[] args) {
        printNto1(5);
    }
}`,
  },
  {
    id: 'm1-p2',
    number: 2,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Print 1 to N',
    difficulty: 'Beginner',
    category: 'Call Stack Basics',
    description: 'Prints numbers from 1 up to N during the unwinding phase after the recursive call returns.',
    code: `public class Main {
    static void print1toN(int n) {
        if (n == 0) {
            return; // Base case
        }
        print1toN(n - 1);
        System.out.print(n + " ");
    }

    public static void main(String[] args) {
        print1toN(5);
    }
}`,
  },
  {
    id: 'm1-p3',
    number: 3,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Print N to 1 then 1 to N (Winding vs Unwinding)',
    difficulty: 'Beginner',
    category: 'Call Stack Basics',
    description: 'Demonstrates stack winding (before recursive call) and unwinding (after recursive call).',
    code: `public class Main {
    static void printBoth(int n) {
        if (n == 0) {
            return;
        }
        System.out.print(n + " ");
        printBoth(n - 1);
        System.out.print(n + " ");
    }

    public static void main(String[] args) {
        printBoth(4);
    }
}`,
  },
  {
    id: 'm1-p4',
    number: 4,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Factorial (n!)',
    difficulty: 'Beginner',
    category: 'Return Value Flow',
    description: 'Computes n! = n * (n - 1)! and shows return values flowing back down the stack.',
    code: `public class Main {
    static int fact(int n) {
        if (n <= 1) {
            return 1; // Base case
        }
        int sub = fact(n - 1);
        return n * sub;
    }

    public static void main(String[] args) {
        int ans = fact(4);
        System.out.println("4! = " + ans);
    }
}`,
  },
  {
    id: 'm1-p5',
    number: 5,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Sum of First N Numbers',
    difficulty: 'Beginner',
    category: 'Return Value Flow',
    description: 'Calculates 1 + 2 + ... + N recursively.',
    code: `public class Main {
    static int sumN(int n) {
        if (n <= 0) {
            return 0;
        }
        return n + sumN(n - 1);
    }

    public static void main(String[] args) {
        System.out.println("Sum = " + sumN(5));
    }
}`,
  },
  {
    id: 'm1-p6',
    number: 6,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Product of Two Numbers Using Addition',
    difficulty: 'Beginner',
    category: 'Math Recursion',
    description: 'Multiplies a * b using repeated recursive addition without the * operator.',
    code: `public class Main {
    static int multiply(int a, int b) {
        if (b == 0) {
            return 0;
        }
        return a + multiply(a, b - 1);
    }

    public static void main(String[] args) {
        System.out.println("6 * 4 = " + multiply(6, 4));
    }
}`,
  },
  {
    id: 'm1-p7',
    number: 7,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Power x^n (Linear)',
    difficulty: 'Beginner',
    category: 'Math Recursion',
    description: 'Computes x raised to power n in O(n) recursive calls.',
    code: `public class Main {
    static int power(int x, int n) {
        if (n == 0) {
            return 1;
        }
        return x * power(x, n - 1);
    }

    public static void main(String[] args) {
        System.out.println("2^5 = " + power(2, 5));
    }
}`,
  },
  {
    id: 'm1-p8',
    number: 8,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Fast Power x^n (O(log n))',
    difficulty: 'Intermediate',
    category: 'Math Recursion',
    description: 'Uses binary exponentiation to compute x^n in logarithmic depth.',
    code: `public class Main {
    static int fastPow(int x, int n) {
        if (n == 0) {
            return 1;
        }
        int half = fastPow(x, n / 2);
        if (n % 2 == 0) {
            return half * half;
        }
        return x * half * half;
    }

    public static void main(String[] args) {
        System.out.println("3^6 = " + fastPow(3, 6));
    }
}`,
  },
  {
    id: 'm1-p9',
    number: 9,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Count Digits in a Number',
    difficulty: 'Beginner',
    category: 'Digit Recursion',
    description: 'Counts how many digits an integer has by dividing by 10 each call.',
    code: `public class Main {
    static int countDigits(int n) {
        if (n < 10) {
            return 1;
        }
        return 1 + countDigits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println("Digits: " + countDigits(48291));
    }
}`,
  },
  {
    id: 'm1-p10',
    number: 10,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Sum of Digits',
    difficulty: 'Beginner',
    category: 'Digit Recursion',
    description: 'Sums all digits of an integer using n % 10 and n / 10.',
    code: `public class Main {
    static int sumDigits(int n) {
        if (n == 0) {
            return 0;
        }
        return (n % 10) + sumDigits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println("Sum of digits = " + sumDigits(1342));
    }
}`,
  },
  {
    id: 'm1-p11',
    number: 11,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Reverse a Number',
    difficulty: 'Beginner',
    category: 'Digit Recursion',
    description: 'Reverses the digits of an integer using an accumulator parameter.',
    code: `public class Main {
    static int reverse(int n, int rev) {
        if (n == 0) {
            return rev;
        }
        return reverse(n / 10, rev * 10 + (n % 10));
    }

    public static void main(String[] args) {
        System.out.println("Reversed: " + reverse(1234, 0));
    }
}`,
  },
  {
    id: 'm1-p12',
    number: 12,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Check Palindrome Number',
    difficulty: 'Beginner',
    category: 'Digit Recursion',
    description: 'Checks whether a number reads the same forwards and backwards.',
    code: `public class Main {
    static int reverseNum(int n, int acc) {
        if (n == 0) return acc;
        return reverseNum(n / 10, acc * 10 + n % 10);
    }

    static boolean isPalindrome(int n) {
        return n == reverseNum(n, 0);
    }

    public static void main(String[] args) {
        System.out.println("1221 palindrome? " + isPalindrome(1221));
    }
}`,
  },
  {
    id: 'm1-p13',
    number: 13,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Count Zeros in a Number',
    difficulty: 'Beginner',
    category: 'Digit Recursion',
    description: 'Counts the number of 0 digits inside an integer.',
    code: `public class Main {
    static int countZeros(int n, int count) {
        if (n == 0) {
            return count;
        }
        int rem = n % 10;
        if (rem == 0) {
            return countZeros(n / 10, count + 1);
        }
        return countZeros(n / 10, count);
    }

    public static void main(String[] args) {
        System.out.println("Zeros: " + countZeros(30204, 0));
    }
}`,
  },
  {
    id: 'm1-p14',
    number: 14,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Steps to Reduce Number to Zero',
    difficulty: 'Beginner',
    category: 'Digit & Bit Math',
    description: 'If even divide by 2, if odd subtract 1. Count steps until 0.',
    code: `public class Main {
    static int numberOfSteps(int num) {
        if (num == 0) {
            return 0;
        }
        if (num % 2 == 0) {
            return 1 + numberOfSteps(num / 2);
        }
        return 1 + numberOfSteps(num - 1);
    }

    public static void main(String[] args) {
        System.out.println("Steps for 14: " + numberOfSteps(14));
    }
}`,
  },
  {
    id: 'm1-p15',
    number: 15,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Decimal to Binary',
    difficulty: 'Beginner',
    category: 'Number Systems',
    description: 'Converts a decimal integer to its binary string representation.',
    code: `public class Main {
    static String toBinary(int n) {
        if (n == 0) return "0";
        if (n == 1) return "1";
        return toBinary(n / 2) + (n % 2);
    }

    public static void main(String[] args) {
        System.out.println("Binary(13) = " + toBinary(13));
    }
}`,
  },
  {
    id: 'm1-p16',
    number: 16,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Binary to Decimal',
    difficulty: 'Beginner',
    category: 'Number Systems',
    description: 'Converts a binary string recursively into its decimal integer value.',
    code: `public class Main {
    static int toDecimal(String bin, int idx) {
        if (idx == bin.length()) {
            return 0;
        }
        int bit = bin.charAt(idx) - '0';
        int power = bin.length() - 1 - idx;
        return bit * (int) Math.pow(2, power) + toDecimal(bin, idx + 1);
    }

    public static void main(String[] args) {
        System.out.println("Decimal(1101) = " + toDecimal("1101", 0));
    }
}`,
  },
  {
    id: 'm1-p17',
    number: 17,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'GCD (Euclidean Algorithm)',
    difficulty: 'Beginner',
    category: 'Math Recursion',
    description: 'Finds the Greatest Common Divisor of two numbers using gcd(b, a % b).',
    code: `public class Main {
    static int gcd(int a, int b) {
        if (b == 0) {
            return a;
        }
        return gcd(b, a % b);
    }

    public static void main(String[] args) {
        System.out.println("GCD(48, 18) = " + gcd(48, 18));
    }
}`,
  },
  {
    id: 'm1-p18',
    number: 18,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'LCM Using Recursive GCD',
    difficulty: 'Beginner',
    category: 'Math Recursion',
    description: 'Computes Least Common Multiple using (a * b) / gcd(a, b).',
    code: `public class Main {
    static int gcd(int a, int b) {
        if (b == 0) return a;
        return gcd(b, a % b);
    }

    static int lcm(int a, int b) {
        return (a * b) / gcd(a, b);
    }

    public static void main(String[] args) {
        System.out.println("LCM(12, 18) = " + lcm(12, 18));
    }
}`,
  },
  {
    id: 'm1-p19',
    number: 19,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Check Prime Recursively',
    difficulty: 'Beginner',
    category: 'Math Recursion',
    description: 'Tests primality by checking divisors from 2 up to sqrt(n) recursively.',
    code: `public class Main {
    static boolean isPrime(int n, int d) {
        if (n <= 2) return n == 2;
        if (n % d == 0) return false;
        if (d * d > n) return true;
        return isPrime(n, d + 1);
    }

    public static void main(String[] args) {
        System.out.println("Is 29 prime? " + isPrime(29, 2));
    }
}`,
  },
  {
    id: 'm1-p20',
    number: 20,
    moduleId: 1,
    moduleTitle: 'Absolute Basics & Call Stack Intuition',
    title: 'Nth Fibonacci & Tribonacci',
    difficulty: 'Beginner',
    category: 'Branching Recursion',
    description: 'Visualizes classic two-branch Fibonacci recursion tree alongside Tribonacci.',
    code: `public class Main {
    static int fib(int n) {
        if (n <= 1) {
            return n;
        }
        return fib(n - 1) + fib(n - 2);
    }

    static int trib(int n) {
        if (n == 0) return 0;
        if (n <= 2) return 1;
        return trib(n - 1) + trib(n - 2) + trib(n - 3);
    }

    public static void main(String[] args) {
        System.out.println("Fib(5) = " + fib(5));
        System.out.println("Trib(4) = " + trib(4));
    }
}`,
  },
];
