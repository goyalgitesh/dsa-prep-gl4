# Trie - Fundamentals

## What is a Trie?

A trie (prefix tree) is a tree data structure where each node represents a character. Paths from root to nodes represent prefixes, and paths to marked nodes represent complete words. It enables O(L) insert/search/prefix operations where L = word length.

## Node Structure

### Array-Based (faster, fixed charset)
```python
class TrieNode:
    def __init__(self):
        self.children = [None] * 26
        self.isEnd = False
```

### Map-Based (flexible charset)
```python
class TrieNode:
    def __init__(self):
        self.children = {}   # dict: char -> TrieNode
        self.isEnd = False
```

## Template: Basic Trie

```python
class TrieNode:
    def __init__(self):
        self.children = [None] * 26
        self.isEnd = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for c in word:
            idx = ord(c) - ord('a')
            if not node.children[idx]: node.children[idx] = TrieNode()
            node = node.children[idx]
        node.isEnd = True

    def search(self, word: str) -> bool:
        node = self._find(word)
        return node is not None and node.isEnd

    def startsWith(self, prefix: str) -> bool:
        return self._find(prefix) is not None

    def _find(self, s: str):
        node = self.root
        for c in s:
            idx = ord(c) - ord('a')
            if not node.children[idx]: return None
            node = node.children[idx]
        return node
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
```python
class XORTrieTree:
    def __init__(self):
        # each node is [child0, child1]: indices into the node pool, -1 = absent
        self.nodes = [[-1, -1]]

    def insert(self, num: int) -> None:
        curr = 0
        for i in range(30, -1, -1):
            bit = (num >> i) & 1
            if self.nodes[curr][bit] == -1:
                self.nodes[curr][bit] = len(self.nodes)
                self.nodes.append([-1, -1])
            curr = self.nodes[curr][bit]

    def maxXOR(self, num: int) -> int:
        curr = 0; result = 0
        for i in range(30, -1, -1):
            bit = (num >> i) & 1
            want = 1 - bit  # want opposite bit for max XOR
            if self.nodes[curr][want] != -1:
                result |= (1 << i)
                curr = self.nodes[curr][want]
            else:
                curr = self.nodes[curr][bit]
        return result
```
