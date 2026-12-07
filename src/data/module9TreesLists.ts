import type { RecursionProblem } from '../types/visualizer';

export const module9Problems: RecursionProblem[] = [
  {
    id: 'm9-p1',
    number: 166,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Print Linked List Forward & Reverse',
    difficulty: 'Beginner',
    category: 'Linked List Recursion',
    description: 'Prints linked list values forward before recursion and backward on unwinding.',
    code: `public class Main {
    static class Node {
        int val;
        Node next;
        Node(int v) { val = v; }
    }

    static void printBoth(Node head) {
        if (head == null) {
            System.out.println();
            return;
        }
        System.out.print(head.val + " ");
        printBoth(head.next);
        System.out.print(head.val + " ");
    }

    public static void main(String[] args) {
        Node head = new Node(1);
        head.next = new Node(2);
        head.next.next = new Node(3);
        head.next.next.next = new Node(4);
        printBoth(head);
    }
}`,
  },
  {
    id: 'm9-p2',
    number: 167,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Reverse a Linked List Recursively',
    difficulty: 'Intermediate',
    category: 'Linked List Recursion',
    description: 'Reverses next pointers bottom-up as recursive calls unwind.',
    code: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode reverse(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverse(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        ListNode rev = reverse(head);
        while (rev != null) {
            System.out.print(rev.val + " ");
            rev = rev.next;
        }
    }
}`,
  },
  {
    id: 'm9-p3',
    number: 168,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Merge Two Sorted Linked Lists',
    difficulty: 'Beginner',
    category: 'Linked List Recursion',
    description: 'Merges two sorted lists by picking the smaller head and recursing on the tail.',
    code: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode merge(ListNode a, ListNode b) {
        if (a == null) return b;
        if (b == null) return a;
        if (a.val <= b.val) {
            a.next = merge(a.next, b);
            return a;
        }
        b.next = merge(a, b.next);
        return b;
    }

    public static void main(String[] args) {
        ListNode a = new ListNode(1); a.next = new ListNode(4);
        ListNode b = new ListNode(2); b.next = new ListNode(3);
        ListNode m = merge(a, b);
        while (m != null) {
            System.out.print(m.val + " ");
            m = m.next;
        }
    }
}`,
  },
  {
    id: 'm9-p4',
    number: 169,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Palindrome Linked List Check',
    difficulty: 'Intermediate',
    category: 'Linked List Recursion',
    description: 'Compares front pointer moving forward with back pointer unwinding from the tail.',
    code: `public class Main {
    static class Node {
        int val;
        Node next;
        Node(int v) { val = v; }
    }

    static Node front;

    static boolean check(Node curr) {
        if (curr == null) return true;
        if (!check(curr.next)) return false;
        boolean ok = (front.val == curr.val);
        front = front.next;
        return ok;
    }

    public static void main(String[] args) {
        Node head = new Node(1);
        head.next = new Node(2);
        head.next.next = new Node(2);
        head.next.next.next = new Node(1);
        front = head;
        System.out.println("Palindrome? " + check(head));
    }
}`,
  },
  {
    id: 'm9-p5',
    number: 170,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Swap Nodes in Pairs',
    difficulty: 'Intermediate',
    category: 'Linked List Recursion',
    description: 'Swaps every two adjacent nodes recursively.',
    code: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode swapPairs(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode second = head.next;
        head.next = swapPairs(second.next);
        second.next = head;
        return second;
    }

    public static void main(String[] args) {
        ListNode h = new ListNode(1);
        h.next = new ListNode(2);
        h.next.next = new ListNode(3);
        h.next.next.next = new ListNode(4);
        ListNode res = swapPairs(h);
        while (res != null) {
            System.out.print(res.val + " ");
            res = res.next;
        }
    }
}`,
  },
  {
    id: 'm9-p6',
    number: 171,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Reverse Nodes in k-Group',
    difficulty: 'Advanced',
    category: 'Linked List Recursion',
    description: 'Reverses groups of k nodes and links them to the recursively reversed remainder.',
    code: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode reverseK(ListNode head, int k) {
        ListNode cur = head;
        int count = 0;
        while (cur != null && count < k) { cur = cur.next; count++; }
        if (count < k) return head;
        ListNode prev = reverseK(cur, k);
        while (count-- > 0) {
            ListNode next = head.next;
            head.next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }

    public static void main(String[] args) {
        ListNode h = new ListNode(1);
        h.next = new ListNode(2);
        h.next.next = new ListNode(3);
        h.next.next.next = new ListNode(4);
        ListNode res = reverseK(h, 2);
        while (res != null) {
            System.out.print(res.val + " ");
            res = res.next;
        }
    }
}`,
  },
  {
    id: 'm9-p7',
    number: 172,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Flatten a Multilevel Linked List',
    difficulty: 'Intermediate',
    category: 'Linked List Recursion',
    description: 'Flattens nested child lists into a single sorted/sequential chain recursively.',
    code: `public class Main {
    static class Node {
        int val;
        Node next;
        Node child;
        Node(int v) { val = v; }
    }

    static Node flatten(Node head) {
        if (head == null) return null;
        Node next = head.next;
        if (head.child != null) {
            Node flatChild = flatten(head.child);
            head.next = flatChild;
            head.child = null;
            Node tail = flatChild;
            while (tail.next != null) tail = tail.next;
            tail.next = flatten(next);
        } else {
            head.next = flatten(next);
        }
        return head;
    }

    public static void main(String[] args) {
        Node n1 = new Node(1);
        Node n2 = new Node(2);
        Node n3 = new Node(3);
        n1.next = n3;
        n1.child = n2;
        Node res = flatten(n1);
        while (res != null) {
            System.out.print(res.val + " ");
            res = res.next;
        }
    }
}`,
  },
  {
    id: 'm9-p8',
    number: 173,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Sort a Stack Using Recursion',
    difficulty: 'Intermediate',
    category: 'Stack Recursion',
    description: 'Sorts a Stack without extra loops using recursive pop and sortedInsert.',
    code: `import java.util.Stack;

public class Main {
    static void insertSorted(Stack<Integer> st, int val) {
        if (st.isEmpty() || st.peek() <= val) {
            st.push(val);
            return;
        }
        int top = st.pop();
        insertSorted(st, val);
        st.push(top);
    }

    static void sortStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int top = st.pop();
        sortStack(st);
        insertSorted(st, top);
    }

    public static void main(String[] args) {
        Stack<Integer> st = new Stack<>();
        st.push(3); st.push(1); st.push(4); st.push(2);
        sortStack(st);
        System.out.println("Sorted stack: " + st);
    }
}`,
  },
  {
    id: 'm9-p9',
    number: 174,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Reverse a Stack Using Recursion',
    difficulty: 'Intermediate',
    category: 'Stack Recursion',
    description: 'Reverses a Stack in-place using recursive insertAtBottom.',
    code: `import java.util.Stack;

public class Main {
    static void insertBottom(Stack<Integer> st, int val) {
        if (st.isEmpty()) {
            st.push(val);
            return;
        }
        int top = st.pop();
        insertBottom(st, val);
        st.push(top);
    }

    static void reverseStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int top = st.pop();
        reverseStack(st);
        insertBottom(st, top);
    }

    public static void main(String[] args) {
        Stack<Integer> st = new Stack<>();
        st.push(1); st.push(2); st.push(3); st.push(4);
        reverseStack(st);
        System.out.println("Reversed stack: " + st);
    }
}`,
  },
  {
    id: 'm9-p10',
    number: 175,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Delete Middle Element of Stack',
    difficulty: 'Beginner',
    category: 'Stack Recursion',
    description: 'Pops elements until reaching the middle index, skips it, and pushes others back.',
    code: `import java.util.Stack;

public class Main {
    static void deleteMid(Stack<Integer> st, int k) {
        if (k == 1) {
            st.pop();
            return;
        }
        int top = st.pop();
        deleteMid(st, k - 1);
        st.push(top);
    }

    public static void main(String[] args) {
        Stack<Integer> st = new Stack<>();
        st.push(1); st.push(2); st.push(3); st.push(4); st.push(5);
        deleteMid(st, st.size() / 2 + 1);
        System.out.println("After deleting middle: " + st);
    }
}`,
  },
  {
    id: 'm9-p11',
    number: 176,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Binary Tree Inorder / Preorder / Postorder Traversals',
    difficulty: 'Beginner',
    category: 'Tree Traversals',
    description: 'Performs Preorder, Inorder, and Postorder recursive DFS on a Binary Tree.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static void inorder(TreeNode root) {
        if (root == null) return;
        inorder(root.left);
        System.out.print(root.val + " ");
        inorder(root.right);
    }

    static void preorder(TreeNode root) {
        if (root == null) return;
        System.out.print(root.val + " ");
        preorder(root.left);
        preorder(root.right);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(3);
        root.left.left = new TreeNode(4);
        root.left.right = new TreeNode(5);
        System.out.print("Inorder: "); inorder(root); System.out.println();
        System.out.print("Preorder: "); preorder(root); System.out.println();
    }
}`,
  },
  {
    id: 'm9-p12',
    number: 177,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Height / Max Depth of Binary Tree',
    difficulty: 'Beginner',
    category: 'Tree Properties',
    description: 'Computes max depth as 1 + max(depth(left), depth(right)).',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(3);
        root.left = new TreeNode(9);
        root.right = new TreeNode(20);
        root.right.left = new TreeNode(15);
        root.right.right = new TreeNode(7);
        System.out.println("Max depth: " + maxDepth(root));
    }
}`,
  },
  {
    id: 'm9-p13',
    number: 178,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Diameter of Binary Tree',
    difficulty: 'Intermediate',
    category: 'Tree Properties',
    description: 'Finds the longest path between any two nodes in a binary tree.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int diameter = 0;

    static int height(TreeNode root) {
        if (root == null) return 0;
        int lh = height(root.left);
        int rh = height(root.right);
        diameter = Math.max(diameter, lh + rh);
        return 1 + Math.max(lh, rh);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(3);
        root.left.left = new TreeNode(4);
        root.left.right = new TreeNode(5);
        height(root);
        System.out.println("Diameter: " + diameter);
    }
}`,
  },
  {
    id: 'm9-p14',
    number: 179,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Check Balanced Binary Tree',
    difficulty: 'Intermediate',
    category: 'Tree Properties',
    description: 'Returns -1 early if any subtree height difference exceeds 1.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int checkHeight(TreeNode root) {
        if (root == null) return 0;
        int lh = checkHeight(root.left);
        if (lh == -1) return -1;
        int rh = checkHeight(root.right);
        if (rh == -1) return -1;
        if (Math.abs(lh - rh) > 1) return -1;
        return 1 + Math.max(lh, rh);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(3);
        System.out.println("Balanced? " + (checkHeight(root) != -1));
    }
}`,
  },
  {
    id: 'm9-p15',
    number: 180,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Invert / Mirror Binary Tree',
    difficulty: 'Beginner',
    category: 'Tree Transformation',
    description: 'Swaps left and right children recursively across every node in the tree.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static TreeNode invert(TreeNode root) {
        if (root == null) return null;
        TreeNode left = invert(root.left);
        TreeNode right = invert(root.right);
        root.left = right;
        root.right = left;
        return root;
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(4);
        root.left = new TreeNode(2);
        root.right = new TreeNode(7);
        invert(root);
        System.out.println("New left: " + root.left.val + ", right: " + root.right.val);
    }
}`,
  },
  {
    id: 'm9-p16',
    number: 181,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Symmetric Tree Check',
    difficulty: 'Beginner',
    category: 'Tree Properties',
    description: 'Checks if left and right subtrees are mirror images of each other.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static boolean isMirror(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null || a.val != b.val) return false;
        return isMirror(a.left, b.right) && isMirror(a.right, b.left);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(2);
        root.left.left = new TreeNode(3);
        root.right.right = new TreeNode(3);
        System.out.println("Symmetric? " + isMirror(root.left, root.right));
    }
}`,
  },
  {
    id: 'm9-p17',
    number: 182,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Lowest Common Ancestor (LCA)',
    difficulty: 'Intermediate',
    category: 'Tree Search',
    description: 'Finds the lowest node that has both p and q as descendants.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static TreeNode lca(TreeNode root, int p, int q) {
        if (root == null || root.val == p || root.val == q) return root;
        TreeNode left = lca(root.left, p, q);
        TreeNode right = lca(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(3);
        root.left = new TreeNode(5);
        root.right = new TreeNode(1);
        root.left.left = new TreeNode(6);
        root.left.right = new TreeNode(2);
        TreeNode ans = lca(root, 6, 2);
        System.out.println("LCA(6, 2) = " + ans.val);
    }
}`,
  },
  {
    id: 'm9-p18',
    number: 183,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Path Sum I & II',
    difficulty: 'Intermediate',
    category: 'Tree Backtracking',
    description: 'Collects all root-to-leaf paths whose node values sum to targetSum.',
    code: `import java.util.ArrayList;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static void pathSum(TreeNode root, int remain, ArrayList<Integer> path, ArrayList<ArrayList<Integer>> res) {
        if (root == null) return;
        path.add(root.val);
        if (root.left == null && root.right == null && remain == root.val) {
            res.add(new ArrayList<>(path));
        } else {
            pathSum(root.left, remain - root.val, path, res);
            pathSum(root.right, remain - root.val, path, res);
        }
        path.remove(path.size() - 1);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(5);
        root.left = new TreeNode(4);
        root.right = new TreeNode(8);
        root.left.left = new TreeNode(11);
        ArrayList<ArrayList<Integer>> res = new ArrayList<>();
        pathSum(root, 20, new ArrayList<>(), res);
        System.out.println("Paths summing to 20: " + res);
    }
}`,
  },
  {
    id: 'm9-p19',
    number: 184,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Serialize and Deserialize Binary Tree',
    difficulty: 'Advanced',
    category: 'Tree Design',
    description: 'Encodes a binary tree to a preorder string with # nulls and rebuilds it recursively.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static String serialize(TreeNode root) {
        if (root == null) return "#";
        return root.val + "," + serialize(root.left) + "," + serialize(root.right);
    }

    static int idx = 0;

    static TreeNode deserialize(String[] tokens) {
        if (tokens[idx].equals("#")) {
            idx++;
            return null;
        }
        TreeNode node = new TreeNode(Integer.parseInt(tokens[idx++]));
        node.left = deserialize(tokens);
        node.right = deserialize(tokens);
        return node;
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(3);
        String encoded = serialize(root);
        System.out.println("Serialized: " + encoded);
        TreeNode rebuilt = deserialize(encoded.split(","));
        System.out.println("Rebuilt root: " + rebuilt.val);
    }
}`,
  },
  {
    id: 'm9-p20',
    number: 185,
    moduleId: 9,
    moduleTitle: 'Linked Lists, Stacks & Trees via Recursion',
    title: 'Construct Binary Tree from Preorder & Inorder',
    difficulty: 'Intermediate',
    category: 'Tree Construction',
    description: 'Reconstructs a binary tree recursively by finding each root in the inorder array.',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int preIdx = 0;

    static TreeNode build(int[] pre, int[] in, int inStart, int inEnd) {
        if (inStart > inEnd) return null;
        int rootVal = pre[preIdx++];
        TreeNode root = new TreeNode(rootVal);
        int mid = inStart;
        while (in[mid] != rootVal) mid++;
        root.left = build(pre, in, inStart, mid - 1);
        root.right = build(pre, in, mid + 1, inEnd);
        return root;
    }

    public static void main(String[] args) {
        int[] pre = {3, 9, 20, 15, 7};
        int[] in = {9, 3, 15, 20, 7};
        TreeNode root = build(pre, in, 0, in.length - 1);
        System.out.println("Root=" + root.val + " Left=" + root.left.val + " Right=" + root.right.val);
    }
}`,
  },
];
