# Trie - Basic Problems

## Problem 1: Implement Trie (LC 208)

```java
class Trie {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }
    private final Node root = new Node();

    public void insert(String word) {
        Node n = root;
        for (char c : word.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
        n.end = true;
    }
    public boolean search(String word) { Node n = find(word); return n != null && n.end; }
    public boolean startsWith(String prefix) { return find(prefix) != null; }

    private Node find(String s) { Node n = root; for (char c : s.toCharArray()) { if (n.ch[c - 'a'] == null) return null; n = n.ch[c - 'a']; } return n; }
}
```

---

## Problem 2: Design Add and Search Words (LC 211)

**Pattern**: Trie + DFS for wildcard '.' matching.

```java
class WordDictionary {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }
    private final Node root = new Node();

    public void addWord(String word) {
        Node n = root;
        for (char c : word.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
        n.end = true;
    }
    public boolean search(String word) { return dfs(root, word, 0); }

    private boolean dfs(Node node, String word, int i) {
        if (i == word.length()) return node.end;
        if (word.charAt(i) == '.') {
            for (int j = 0; j < 26; j++)
                if (node.ch[j] != null && dfs(node.ch[j], word, i + 1)) return true;
            return false;
        }
        if (node.ch[word.charAt(i) - 'a'] == null) return false;
        return dfs(node.ch[word.charAt(i) - 'a'], word, i + 1);
    }
}
```

---

## Problem 3: Search Suggestions System (LC 1268)

**Pattern**: Trie + DFS to collect lexicographically smallest words with given prefix.

```java
class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        Arrays.sort(products);
        List<List<String>> result = new ArrayList<>();
        StringBuilder prefix = new StringBuilder();
        int lo = 0, hi = products.length - 1;

        for (char c : searchWord.toCharArray()) {
            prefix.append(c);
            String p = prefix.toString();
            lo = lowerBound(products, lo, hi + 1, p);
            String upper = p.substring(0, p.length() - 1) + (char) (c + 1);
            hi = lowerBound(products, lo, hi + 1, upper) - 1;

            List<String> suggestions = new ArrayList<>();
            for (int i = lo; i <= Math.min(lo + 2, hi); i++)
                suggestions.add(products[i]);
            result.add(suggestions);
        }
        return result;
    }

    // first index in [from, to) with arr[idx] >= target (like C++ lower_bound)
    private int lowerBound(String[] arr, int from, int to, String target) {
        while (from < to) {
            int mid = from + (to - from) / 2;
            if (arr[mid].compareTo(target) < 0) from = mid + 1;
            else to = mid;
        }
        return from;
    }
}
```

---

## Problem 4: Replace Words (LC 648)

**Pattern**: Build trie of roots, for each word find shortest matching root.

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }

    public String replaceWords(List<String> dictionary, String sentence) {
        Node root = new Node();
        for (String word : dictionary) {
            Node n = root;
            for (char c : word.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
            n.end = true;
        }

        StringBuilder result = new StringBuilder();
        for (String word : sentence.split(" +")) {
            if (word.isEmpty()) continue;
            Node n = root;
            StringBuilder prefix = new StringBuilder();
            boolean found = false;
            for (char c : word.toCharArray()) {
                if (n.ch[c - 'a'] == null) break;
                n = n.ch[c - 'a'];
                prefix.append(c);
                if (n.end) { found = true; break; }
            }
            if (result.length() > 0) result.append(' ');
            result.append(found ? prefix.toString() : word);
        }
        return result.toString();
    }
}
```

---

## Problem 5: Map Sum Pairs (LC 677)

**Pattern**: Trie nodes store cumulative sum for all words with that prefix.

```java
class MapSum {
    private static class Node { Node[] ch = new Node[26]; int val = 0; }
    private final Node root = new Node();
    private final Map<String, Integer> map = new HashMap<>();

    public void insert(String key, int val) {
        int diff = val - map.getOrDefault(key, 0); map.put(key, val);
        Node n = root;
        for (char c : key.toCharArray()) {
            if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node();
            n = n.ch[c - 'a'];
            n.val += diff;
        }
    }
    public int sum(String prefix) {
        Node n = root;
        for (char c : prefix.toCharArray()) { if (n.ch[c - 'a'] == null) return 0; n = n.ch[c - 'a']; }
        return n.val;
    }
}
```

---

## Problem 6: Longest Common Prefix (LC 14) - Trie Approach

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; int count = 0; boolean end = false; }

    public String longestCommonPrefix(String[] strs) {
        if (strs.length == 0) return "";
        Node root = new Node();
        int n = strs.length;

        for (String s : strs) {
            Node node = root;
            for (char c : s.toCharArray()) {
                if (node.ch[c - 'a'] == null) node.ch[c - 'a'] = new Node();
                node = node.ch[c - 'a'];
                node.count++;
            }
            node.end = true;
        }

        StringBuilder result = new StringBuilder();
        Node node = root;
        while (true) {
            int next = -1;
            for (int i = 0; i < 26; i++)
                if (node.ch[i] != null && node.ch[i].count == n) { next = i; break; }
            if (next == -1) break;
            result.append((char) ('a' + next));
            node = node.ch[next];
        }
        return result.toString();
    }
}
```

---

## Problem 7: Implement Magic Dictionary (LC 676)

**Pattern**: For search with exactly one change, try all single-char modifications or use trie with one-mismatch DFS.

```java
class MagicDictionary {
    private static class Node { Node[] ch = new Node[26]; boolean end = false; }
    private final Node root = new Node();

    public void buildDict(String[] dictionary) {
        for (String w : dictionary) {
            Node n = root;
            for (char c : w.toCharArray()) { if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node(); n = n.ch[c - 'a']; }
            n.end = true;
        }
    }
    public boolean search(String searchWord) { return dfs(root, searchWord, 0, false); }

    private boolean dfs(Node node, String w, int i, boolean changed) {
        if (i == w.length()) return node.end && changed;
        for (int j = 0; j < 26; j++) {
            if (node.ch[j] == null) continue;
            boolean newChanged = changed || (j != w.charAt(i) - 'a');
            if (newChanged && changed && j != w.charAt(i) - 'a') continue; // already used change
            if (dfs(node.ch[j], w, i + 1, newChanged)) return true;
        }
        return false;
    }
}
```

---

## Problem 8: Sum of Prefix Scores of Strings (LC 2416)

**Pattern**: Build trie, count how many words pass through each node.

```java
class Solution {
    private static class Node { Node[] ch = new Node[26]; int count = 0; }

    public int[] sumPrefixScores(String[] words) {
        Node root = new Node();

        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.ch[c - 'a'] == null) n.ch[c - 'a'] = new Node();
                n = n.ch[c - 'a'];
                n.count++;
            }
        }

        int[] result = new int[words.length];
        for (int k = 0; k < words.length; k++) {
            Node n = root;
            int score = 0;
            for (char c : words[k].toCharArray()) { n = n.ch[c - 'a']; score += n.count; }
            result[k] = score;
        }
        return result;
    }
}
```
