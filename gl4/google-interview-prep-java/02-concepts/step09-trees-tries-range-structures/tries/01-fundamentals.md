# Trie - Fundamentals

## What is a Trie?

A trie (prefix tree) is a tree data structure where each node represents a character. Paths from root to nodes represent prefixes, and paths to marked nodes represent complete words. It enables O(L) insert/search/prefix operations where L = word length.

## Node Structure

### Array-Based (faster, fixed charset)
```java
class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean isEnd = false;
}
```

### Map-Based (flexible charset)
```java
class TrieNode {
    Map<Character, TrieNode> children = new HashMap<>();
    boolean isEnd = false;
}
```

## Template: Basic Trie

```java
class Trie {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEnd = false;
    }
    private final TrieNode root = new TrieNode();

    public void insert(String word) {
        TrieNode node = root;
        for (char c : word.toCharArray()) {
            int idx = c - 'a';
            if (node.children[idx] == null) node.children[idx] = new TrieNode();
            node = node.children[idx];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        TrieNode node = find(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return find(prefix) != null;
    }

    private TrieNode find(String s) {
        TrieNode node = root;
        for (char c : s.toCharArray()) {
            int idx = c - 'a';
            if (node.children[idx] == null) return null;
            node = node.children[idx];
        }
        return node;
    }
}
```

## When to Use Trie vs HashMap

| Trie | HashMap |
|------|---------|
| Prefix queries needed | Exact match only |
| Autocomplete/suggestions | Simple word lookup |
| Lexicographic ordering | Order doesn't matter |
| Shared prefixes save space | Short words, no prefix relation |
| XOR optimization | No bit-level operations |
| Word Search II (prune early) | Few words to search |

## Time & Space Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Insert | O(L) | O(L) per word |
| Search | O(L) | - |
| Prefix check | O(L) | - |
| Total space | - | O(N × L × charset_size) worst case |

## XOR Trie Template

For finding maximum XOR of two numbers:
```java
class XORTrie {
    int[] children = {-1, -1}; // indices into node pool
}

class XORTrieTree {
    private final List<XORTrie> nodes = new ArrayList<>();

    public XORTrieTree() { nodes.add(new XORTrie()); }

    public void insert(int num) {
        int curr = 0;
        for (int i = 30; i >= 0; i--) {
            int bit = (num >> i) & 1;
            if (nodes.get(curr).children[bit] == -1) {
                nodes.get(curr).children[bit] = nodes.size();
                nodes.add(new XORTrie());
            }
            curr = nodes.get(curr).children[bit];
        }
    }

    public int maxXOR(int num) {
        int curr = 0, result = 0;
        for (int i = 30; i >= 0; i--) {
            int bit = (num >> i) & 1;
            int want = 1 - bit; // want opposite bit for max XOR
            if (nodes.get(curr).children[want] != -1) {
                result |= (1 << i);
                curr = nodes.get(curr).children[want];
            } else {
                curr = nodes.get(curr).children[bit];
            }
        }
        return result;
    }
}
```
