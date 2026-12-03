# Trie - Advanced Problems

## Problem 1: Maximum XOR With an Element From Array (LC 1707)

**Pattern**: Sort queries and numbers by limit. Insert numbers up to limit before each query.

```java
class Solution {
    private static class Node { Node[] ch = new Node[2]; }

    public int[] maximizeXor(int[] nums, int[][] queries) {
        Arrays.sort(nums);
        int n = queries.length;
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Integer.compare(queries[a][1], queries[b][1]));

        Node root = new Node();
        int[] result = new int[n];
        Arrays.fill(result, -1);
        int j = 0;

        for (int i : idx) {
            int xi = queries[i][0], mi = queries[i][1];
            while (j < nums.length && nums[j] <= mi) {
                Node node = root;
                for (int b = 30; b >= 0; b--) {
                    int bit = (nums[j] >> b) & 1;
                    if (node.ch[bit] == null) node.ch[bit] = new Node();
                    node = node.ch[bit];
                }
                j++;
            }
            if (j == 0) continue;

            Node node = root;
            int xorVal = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (xi >> b) & 1, want = 1 - bit;
                if (node.ch[want] != null) { xorVal |= (1 << b); node = node.ch[want]; }
                else node = node.ch[bit];
            }
            result[i] = xorVal;
        }
        return result;
    }
}
```

---

## Problem 2: Concatenated Words (LC 472)

**Pattern**: Sort by length. For each word, check if it can be formed by concatenating shorter words (DFS/DP on trie).

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }
    private final Node root = new Node();

    public List<String> findAllConcatenatedWordsInADict(String[] words) {
        Arrays.sort(words, (a, b) -> Integer.compare(a.length(), b.length()));
        List<String> result = new ArrayList<>();
        for (String w : words) {
            if (w.isEmpty()) continue;
            if (canForm(w, 0)) result.add(w);
            else insert(w);
        }
        return result;
    }

    private void insert(String w) {
        Node n = root;
        for (char c : w.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
        n.end = true;
    }

    private boolean canForm(String w, int start) {
        if (start == w.length()) return true;
        Node n = root;
        for (int i = start; i < w.length(); i++) {
            if (n.ch[w.charAt(i) - 'a'] == null) return false;
            n = n.ch[w.charAt(i) - 'a'];
            if (n.end && canForm(w, i + 1)) return true;
        }
        return false;
    }
}
```

---

## Problem 3: Prefix and Suffix Search (LC 745)

**Pattern**: Insert "{suffix}#{word}" for all suffixes. Query with "{suffix}#{prefix}".

```java
class WordFilter {
    private static class Node { Node[] ch = new Node[27]; int idx = -1; }
    private final Node root = new Node();

    public WordFilter(String[] words) {
        for (int k = 0; k < words.length; k++) {
            String w = words[k];
            for (int i = w.length(); i >= 0; i--) {
                String key = w.substring(i) + "#" + w;
                Node n = root;
                for (char c : key.toCharArray()) {
                    int ci = (c == '#') ? 26 : c - 'a';
                    if (n.ch[ci] == null) n.ch[ci] = new Node();
                    n = n.ch[ci];
                    n.idx = k;
                }
            }
        }
    }
    public int f(String pref, String suff) {
        String key = suff + "#" + pref;
        Node n = root;
        for (char c : key.toCharArray()) {
            int ci = (c == '#') ? 26 : c - 'a';
            if (n.ch[ci] == null) return -1;
            n = n.ch[ci];
        }
        return n.idx;
    }
}
```

---

## Problem 4: Count Pairs With XOR in a Range (LC 1803)

**Pattern**: XOR Trie with subtree counts. For each number, count how many previous numbers give XOR < high+1 minus XOR < low.

```java
class Solution {
    private static class Node { int[] ch = {-1, -1}; int count = 0; }
    private final List<Node> nodes = new ArrayList<>();

    private void insert(int num) {
        int curr = 0;
        for (int i = 14; i >= 0; i--) {
            int bit = (num >> i) & 1;
            if (nodes.get(curr).ch[bit] == -1) { nodes.get(curr).ch[bit] = nodes.size(); nodes.add(new Node()); }
            curr = nodes.get(curr).ch[bit];
            nodes.get(curr).count++;
        }
    }

    private int countLess(int num, int limit) {
        int curr = 0, count = 0;
        for (int i = 14; i >= 0; i--) {
            int numBit = (num >> i) & 1;
            int limBit = (limit >> i) & 1;
            if (limBit == 1) {
                if (nodes.get(curr).ch[numBit] != -1) count += nodes.get(nodes.get(curr).ch[numBit]).count;
                curr = nodes.get(curr).ch[1 - numBit];
            } else {
                curr = nodes.get(curr).ch[numBit];
            }
            if (curr == -1) break;
        }
        return count;
    }

    public int countPairs(int[] nums, int low, int high) {
        nodes.add(new Node());
        int result = 0;
        for (int num : nums) {
            result += countLess(num, high + 1) - countLess(num, low);
            insert(num);
        }
        return result;
    }
}
```

---

## Problem 5: Word Squares (LC 425)

**Pattern**: Trie + backtracking. For each row, use prefix from columns above to find candidates.

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; List<Integer> wordsWithPrefix = new ArrayList<>(); }

    public List<List<String>> wordSquares(String[] words) {
        int n = words[0].length();
        Node root = new Node();
        for (int i = 0; i < words.length; i++) {
            Node node = root;
            node.wordsWithPrefix.add(i);
            for (char c : words[i].toCharArray()) {
                if (node.ch[c - 'a'] == null) node.ch[c - 'a'] = new Node();
                node = node.ch[c - 'a'];
                node.wordsWithPrefix.add(i);
            }
        }

        List<List<String>> result = new ArrayList<>();
        List<String> square = new ArrayList<>();
        for (String w : words) { square.add(w); backtrack(words, root, square, n, result); square.remove(square.size() - 1); }
        return result;
    }

    private void backtrack(String[] words, Node root, List<String> square, int n, List<List<String>> result) {
        if (square.size() == n) { result.add(new ArrayList<>(square)); return; }
        int row = square.size();
        StringBuilder prefix = new StringBuilder();
        for (int i = 0; i < row; i++) prefix.append(square.get(i).charAt(row));

        Node node = root;
        for (char c : prefix.toString().toCharArray()) { if (node.ch[c - 'a'] == null) return; node = node.ch[c - 'a']; }

        for (int idx : node.wordsWithPrefix) {
            square.add(words[idx]);
            backtrack(words, root, square, n, result);
            square.remove(square.size() - 1);
        }
    }
}
```
