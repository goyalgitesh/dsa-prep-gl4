# Trie - Expert Problems

## Problem 1: Design Search Autocomplete System (LC 642)

```java
class AutocompleteSystem {
    private static class Node { Node[] ch = new Node[27]; Map<String, Integer> counts = new HashMap<>(); }
    private final Node root = new Node();
    private Node curr;
    private StringBuilder input = new StringBuilder();

    private int charIdx(char c) { return c == ' ' ? 26 : c - 'a'; }

    public AutocompleteSystem(String[] sentences, int[] times) {
        curr = root;
        for (int i = 0; i < sentences.length; i++) insert(sentences[i], times[i]);
    }

    private void insert(String s, int count) {
        Node n = root;
        for (char c : s.toCharArray()) {
            int ci = charIdx(c);
            if (n.ch[ci] == null) n.ch[ci] = new Node();
            n = n.ch[ci];
            n.counts.merge(s, count, Integer::sum);
        }
    }

    public List<String> input(char c) {
        if (c == '#') { insert(input.toString(), 1); input.setLength(0); curr = root; return new ArrayList<>(); }
        input.append(c);
        int ci = charIdx(c);
        if (curr.ch[ci] == null) { curr.ch[ci] = new Node(); curr = curr.ch[ci]; return new ArrayList<>(); }
        curr = curr.ch[ci];

        List<Map.Entry<String, Integer>> candidates = new ArrayList<>(curr.counts.entrySet());
        // higher count first, ties broken lexicographically (same as sorting {-cnt, s})
        candidates.sort((a, b) -> a.getValue().equals(b.getValue())
                ? a.getKey().compareTo(b.getKey())
                : Integer.compare(b.getValue(), a.getValue()));

        List<String> result = new ArrayList<>();
        for (int i = 0; i < Math.min(3, candidates.size()); i++)
            result.add(candidates.get(i).getKey());
        return result;
    }
}
```

---

## Problem 2: Lexicographical Numbers (LC 386)

**Pattern**: Trie-like DFS traversal of numbers 1-9, then append 0-9 recursively.

```java
class Solution {
    public List<Integer> lexicalOrder(int n) {
        List<Integer> result = new ArrayList<>();
        for (int i = 1; i <= 9; i++) dfs(i, n, result);
        return result;
    }
    private void dfs(int curr, int n, List<Integer> result) {
        if (curr > n) return;
        result.add(curr);
        for (int i = 0; i <= 9; i++) dfs(curr * 10 + i, n, result);
    }
}
```

---

## Problem 3: Number of Matching Subsequences (LC 792)

**Pattern**: Group waiting words by their next needed character. Process string s character by character.

```java
class Solution {
    public int numMatchingSubseq(String s, String[] words) {
        List<List<int[]>> waiting = new ArrayList<>(); // {word_idx, char_pos}
        for (int i = 0; i < 26; i++) waiting.add(new ArrayList<>());
        for (int i = 0; i < words.length; i++)
            waiting.get(words[i].charAt(0) - 'a').add(new int[]{i, 0});

        int count = 0;
        for (char c : s.toCharArray()) {
            List<int[]> curr = waiting.get(c - 'a');
            waiting.set(c - 'a', new ArrayList<>());
            for (int[] p : curr) {
                int wi = p[0], ci = p[1];
                if (ci + 1 == words[wi].length()) count++;
                else waiting.get(words[wi].charAt(ci + 1) - 'a').add(new int[]{wi, ci + 1});
            }
        }
        return count;
    }
}
```

---

## Problem 4: Distinct Substrings of a String (using Trie)

**Pattern**: Insert all suffixes into a trie. Number of nodes = number of distinct substrings.

```java
static int countDistinctSubstrings(String s) {
    class Node { Node[] ch = new Node[26]; }
    Node root = new Node();
    int count = 0;

    for (int i = 0; i < s.length(); i++) {
        Node n = root;
        for (int j = i; j < s.length(); j++) {
            int c = s.charAt(j) - 'a';
            if (n.ch[c] == null) { n.ch[c] = new Node(); count++; }
            n = n.ch[c];
        }
    }
    return count; // +1 if counting empty string
}
```

---

## Problem 5: K-th Smallest in Lexicographical Order (LC 440)

**Pattern**: Count nodes in trie subtrees without building the trie.

```java
class Solution {
    public int findKthNumber(int n, int k) {
        int curr = 1; k--;
        while (k > 0) {
            long steps = countSteps(n, curr, curr + 1);
            if (steps <= k) { k -= (int) steps; curr++; }
            else { k--; curr *= 10; }
        }
        return curr;
    }

    private long countSteps(int n, long curr, long next) {
        long steps = 0;
        while (curr <= n) {
            steps += Math.min((long) n + 1, next) - curr;
            curr *= 10; next *= 10;
        }
        return steps;
    }
}
```
