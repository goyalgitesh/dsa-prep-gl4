# Trie - Basic Problems

## Problem 1: Implement Trie (LC 208)

```python
class Trie:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.end = False

    def __init__(self):
        self.root = Trie.Node()

    def insert(self, word: str) -> None:
        n = self.root
        for c in word:
            i = ord(c) - ord('a')
            if not n.ch[i]: n.ch[i] = Trie.Node()
            n = n.ch[i]
        n.end = True

    def search(self, word: str) -> bool:
        n = self._find(word)
        return n is not None and n.end

    def startsWith(self, prefix: str) -> bool:
        return self._find(prefix) is not None

    def _find(self, s: str):
        n = self.root
        for c in s:
            i = ord(c) - ord('a')
            if not n.ch[i]: return None
            n = n.ch[i]
        return n
```

---

## Problem 2: Design Add and Search Words (LC 211)

**Pattern**: Trie + DFS for wildcard '.' matching.

```python
class WordDictionary:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.end = False

    def __init__(self):
        self.root = WordDictionary.Node()

    def addWord(self, word: str) -> None:
        n = self.root
        for c in word:
            i = ord(c) - ord('a')
            if not n.ch[i]: n.ch[i] = WordDictionary.Node()
            n = n.ch[i]
        n.end = True

    def search(self, word: str) -> bool:
        return self.dfs(self.root, word, 0)

    def dfs(self, node, word: str, i: int) -> bool:
        if i == len(word): return node.end
        if word[i] == '.':
            for j in range(26):
                if node.ch[j] and self.dfs(node.ch[j], word, i + 1): return True
            return False
        nxt = node.ch[ord(word[i]) - ord('a')]
        if not nxt: return False
        return self.dfs(nxt, word, i + 1)
```

---

## Problem 3: Search Suggestions System (LC 1268)

**Pattern**: Trie + DFS to collect lexicographically smallest words with given prefix.

```python
from bisect import bisect_left

class Solution:
    def suggestedProducts(self, products: list[str], searchWord: str) -> list[list[str]]:
        products.sort()
        result = []
        prefix = ""
        lo, hi = 0, len(products) - 1

        for c in searchWord:
            prefix += c
            lo = bisect_left(products, prefix, lo, hi + 1)
            upper = prefix[:-1] + chr(ord(prefix[-1]) + 1)
            hi = bisect_left(products, upper, lo, hi + 1) - 1

            suggestions = []
            for i in range(lo, min(lo + 2, hi) + 1):
                suggestions.append(products[i])
            result.append(suggestions)
        return result
```

---

## Problem 4: Replace Words (LC 648)

**Pattern**: Build trie of roots, for each word find shortest matching root.

```python
class Solution:
    def replaceWords(self, dictionary: list[str], sentence: str) -> str:
        class Node:
            def __init__(self):
                self.ch = [None] * 26
                self.end = False
        root = Node()
        for word in dictionary:
            n = root
            for c in word:
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = Node()
                n = n.ch[i]
            n.end = True

        result = []
        for word in sentence.split():
            n = root
            prefix = []
            found = False
            for c in word:
                i = ord(c) - ord('a')
                if not n.ch[i]: break
                n = n.ch[i]
                prefix.append(c)
                if n.end:
                    found = True; break
            result.append("".join(prefix) if found else word)
        return " ".join(result)
```

---

## Problem 5: Map Sum Pairs (LC 677)

**Pattern**: Trie nodes store cumulative sum for all words with that prefix.

```python
class MapSum:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.val = 0

    def __init__(self):
        self.root = MapSum.Node()
        self.map = {}

    def insert(self, key: str, val: int) -> None:
        diff = val - self.map.get(key, 0)
        self.map[key] = val
        n = self.root
        for c in key:
            i = ord(c) - ord('a')
            if not n.ch[i]: n.ch[i] = MapSum.Node()
            n = n.ch[i]
            n.val += diff

    def sum(self, prefix: str) -> int:
        n = self.root
        for c in prefix:
            i = ord(c) - ord('a')
            if not n.ch[i]: return 0
            n = n.ch[i]
        return n.val
```

---

## Problem 6: Longest Common Prefix (LC 14) - Trie Approach

```python
class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        if not strs: return ""
        class Node:
            def __init__(self):
                self.ch = [None] * 26
                self.count = 0
                self.end = False
        root = Node()
        n = len(strs)

        for s in strs:
            node = root
            for c in s:
                i = ord(c) - ord('a')
                if not node.ch[i]: node.ch[i] = Node()
                node = node.ch[i]
                node.count += 1
            node.end = True

        result = []
        node = root
        while True:
            nxt = -1
            for i in range(26):
                if node.ch[i] and node.ch[i].count == n:
                    nxt = i; break
            if nxt == -1: break
            result.append(chr(ord('a') + nxt))
            node = node.ch[nxt]
        return "".join(result)
```

---

## Problem 7: Implement Magic Dictionary (LC 676)

**Pattern**: For search with exactly one change, try all single-char modifications or use trie with one-mismatch DFS.

```python
class MagicDictionary:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.end = False

    def __init__(self):
        self.root = MagicDictionary.Node()

    def buildDict(self, dictionary: list[str]) -> None:
        for w in dictionary:
            n = self.root
            for c in w:
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = MagicDictionary.Node()
                n = n.ch[i]
            n.end = True

    def search(self, searchWord: str) -> bool:
        return self.dfs(self.root, searchWord, 0, False)

    def dfs(self, node, w: str, i: int, changed: bool) -> bool:
        if i == len(w): return node.end and changed
        for j in range(26):
            if not node.ch[j]: continue
            newChanged = changed or (j != ord(w[i]) - ord('a'))
            if newChanged and changed and j != ord(w[i]) - ord('a'): continue  # already used change
            if self.dfs(node.ch[j], w, i + 1, newChanged): return True
        return False
```

---

## Problem 8: Sum of Prefix Scores of Strings (LC 2416)

**Pattern**: Build trie, count how many words pass through each node.

```python
class Solution:
    def sumPrefixScores(self, words: list[str]) -> list[int]:
        class Node:
            def __init__(self):
                self.ch = [None] * 26
                self.count = 0
        root = Node()

        for w in words:
            n = root
            for c in w:
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = Node()
                n = n.ch[i]
                n.count += 1

        result = []
        for w in words:
            n = root
            score = 0
            for c in w:
                n = n.ch[ord(c) - ord('a')]
                score += n.count
            result.append(score)
        return result
```
