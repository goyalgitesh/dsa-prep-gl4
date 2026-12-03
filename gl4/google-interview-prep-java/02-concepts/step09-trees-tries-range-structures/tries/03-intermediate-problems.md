# Trie - Intermediate Problems

## Problem 1: Word Search II (LC 212)

**Pattern**: Trie + DFS backtracking on grid. Build trie from words, then DFS from each cell.

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; String word = null; }

    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
            n.word = w;
        }

        List<String> result = new ArrayList<>();
        int m = board.length, n = board[0].length;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                dfs(board, root, i, j, result);
        return result;
    }

    private void dfs(char[][] board, Node node, int r, int c, List<String> result) {
        if (r < 0 || r >= board.length || c < 0 || c >= board[0].length || board[r][c] == '#') return;
        char ch = board[r][c];
        Node next = node.ch[ch - 'a'];
        if (next == null) return;
        if (next.word != null) { result.add(next.word); next.word = null; }

        board[r][c] = '#';
        int[] dirs = {0, 1, 0, -1, 0};
        for (int d = 0; d < 4; d++) dfs(board, next, r + dirs[d], c + dirs[d + 1], result);
        board[r][c] = ch;
    }
}
```

---

## Problem 2: Stream of Characters (LC 1032)

**Pattern**: Reverse trie — insert words in reverse, search backwards from stream end.

```java
class StreamChecker {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }
    private final Node root = new Node();
    private final StringBuilder stream = new StringBuilder();

    public StreamChecker(String[] words) {
        for (String w : words) {
            Node n = root;
            for (int i = w.length() - 1; i >= 0; i--) {
                if (n.ch[w.charAt(i) - 'a'] == null) n.ch[w.charAt(i) - 'a'] = new Node();
                n = n.ch[w.charAt(i) - 'a'];
            }
            n.end = true;
        }
    }
    public boolean query(char letter) {
        stream.append(letter);
        Node n = root;
        for (int i = stream.length() - 1; i >= 0; i--) {
            if (n.ch[stream.charAt(i) - 'a'] == null) return false;
            n = n.ch[stream.charAt(i) - 'a'];
            if (n.end) return true;
        }
        return false;
    }
}
```

---

## Problem 3: Short Encoding of Words (LC 820)

**Pattern**: Build reverse trie. Count leaf nodes × (depth + 1 for '#').

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; }

    public int minimumLengthEncoding(String[] words) {
        Node root = new Node();
        Map<Node, Integer> leaves = new HashMap<>(); // identity-based hashCode by default, like pointer keys

        for (String w : words) {
            Node n = root;
            for (int i = w.length() - 1; i >= 0; i--) {
                if (n.ch[w.charAt(i) - 'a'] == null) n.ch[w.charAt(i) - 'a'] = new Node();
                n = n.ch[w.charAt(i) - 'a'];
            }
            leaves.put(n, w.length());
        }

        int result = 0;
        for (Map.Entry<Node, Integer> e : leaves.entrySet()) {
            Node node = e.getKey();
            int len = e.getValue();
            boolean isLeaf = true;
            for (int i = 0; i < 26; i++) if (node.ch[i] != null) { isLeaf = false; break; }
            if (isLeaf) result += len + 1;
        }
        return result;
    }
}
```

---

## Problem 4: Maximum XOR of Two Numbers in an Array (LC 421)

**Pattern**: XOR Trie — insert all numbers, for each number find max XOR by choosing opposite bits.

```java
class Solution {
    private static class Node { Node[] ch = new Node[2]; }

    public int findMaximumXOR(int[] nums) {
        Node root = new Node();

        for (int num : nums) {
            Node n = root;
            for (int i = 30; i >= 0; i--) {
                int bit = (num >> i) & 1;
                if (n.ch[bit] == null) n.ch[bit] = new Node();
                n = n.ch[bit];
            }
        }

        int result = 0;
        for (int num : nums) {
            Node n = root;
            int xorVal = 0;
            for (int i = 30; i >= 0; i--) {
                int bit = (num >> i) & 1;
                int want = 1 - bit;
                if (n.ch[want] != null) { xorVal |= (1 << i); n = n.ch[want]; }
                else n = n.ch[bit];
            }
            result = Math.max(result, xorVal);
        }
        return result;
    }
}
```

---

## Problem 5: Longest Word in Dictionary (LC 720)

**Pattern**: Trie — BFS/DFS to find longest word where every prefix is also a valid word.

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }

    public String longestWord(String[] words) {
        Node root = new Node(); root.end = true;

        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
            n.end = true;
        }

        String[] result = {""}; // holder so dfs can update it
        dfs(root, new StringBuilder(), result);
        return result[0];
    }

    private void dfs(Node node, StringBuilder current, String[] result) {
        if (current.length() > result[0].length()) result[0] = current.toString();
        for (int i = 0; i < 26; i++) {
            if (node.ch[i] != null && node.ch[i].end) {
                current.append((char) ('a' + i));
                dfs(node.ch[i], current, result);
                current.deleteCharAt(current.length() - 1);
            }
        }
    }
}
```

---

## Problem 6: Palindrome Pairs (LC 336)

**Pattern**: Trie of reversed words. For each word, find complementary palindrome suffixes/prefixes.

```java
class Solution {
    public List<List<Integer>> palindromePairs(String[] words) {
        Map<String, Integer> map = new HashMap<>();
        for (int i = 0; i < words.length; i++) map.put(words[i], i);

        List<List<Integer>> result = new ArrayList<>();
        for (int i = 0; i < words.length; i++) {
            String w = words[i];
            for (int j = 0; j <= w.length(); j++) {
                String left = w.substring(0, j), right = w.substring(j);

                if (isPalin(right)) {
                    String revLeft = new StringBuilder(left).reverse().toString();
                    if (map.containsKey(revLeft) && map.get(revLeft) != i)
                        result.add(List.of(i, map.get(revLeft)));
                }
                if (j > 0 && isPalin(left)) {
                    String revRight = new StringBuilder(right).reverse().toString();
                    if (map.containsKey(revRight) && map.get(revRight) != i)
                        result.add(List.of(map.get(revRight), i));
                }
            }
        }
        return result;
    }

    private boolean isPalin(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}
```
