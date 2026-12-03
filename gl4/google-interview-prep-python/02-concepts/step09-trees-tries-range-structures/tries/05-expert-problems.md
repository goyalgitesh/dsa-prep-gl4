# Trie - Expert Problems

## Problem 1: Design Search Autocomplete System (LC 642)

```python
class AutocompleteSystem:
    class Node:
        def __init__(self):
            self.ch = [None] * 27        # 26 letters + space
            self.counts = {}             # sentence -> count

    def __init__(self, sentences: list[str], times: list[int]):
        self.root = AutocompleteSystem.Node()
        self.curr = self.root
        self.buf = ""
        for s, t in zip(sentences, times):
            self.insert(s, t)

    def _charIdx(self, c: str) -> int:
        return 26 if c == ' ' else ord(c) - ord('a')

    def insert(self, s: str, count: int) -> None:
        n = self.root
        for c in s:
            ci = self._charIdx(c)
            if not n.ch[ci]: n.ch[ci] = AutocompleteSystem.Node()
            n = n.ch[ci]
            n.counts[s] = n.counts.get(s, 0) + count

    def input(self, c: str) -> list[str]:
        if c == '#':
            self.insert(self.buf, 1); self.buf = ""; self.curr = self.root
            return []
        self.buf += c
        ci = self._charIdx(c)
        if not self.curr.ch[ci]:
            self.curr.ch[ci] = AutocompleteSystem.Node(); self.curr = self.curr.ch[ci]
            return []
        self.curr = self.curr.ch[ci]

        candidates = sorted((-cnt, s) for s, cnt in self.curr.counts.items())
        return [s for _, s in candidates[:3]]
```

---

## Problem 2: Lexicographical Numbers (LC 386)

**Pattern**: Trie-like DFS traversal of numbers 1-9, then append 0-9 recursively.

```python
class Solution:
    def lexicalOrder(self, n: int) -> list[int]:
        result = []
        def dfs(curr: int) -> None:
            if curr > n: return
            result.append(curr)
            for i in range(10):
                dfs(curr * 10 + i)
        for i in range(1, 10):
            dfs(i)
        return result
```

---

## Problem 3: Number of Matching Subsequences (LC 792)

**Pattern**: Group waiting words by their next needed character. Process string s character by character.

```python
class Solution:
    def numMatchingSubseq(self, s: str, words: list[str]) -> int:
        waiting = [[] for _ in range(26)]   # (word_idx, char_pos)
        for i, w in enumerate(words):
            waiting[ord(w[0]) - ord('a')].append((i, 0))

        count = 0
        for c in s:
            k = ord(c) - ord('a')
            curr = waiting[k]
            waiting[k] = []
            for wi, ci in curr:
                if ci + 1 == len(words[wi]): count += 1
                else: waiting[ord(words[wi][ci + 1]) - ord('a')].append((wi, ci + 1))
        return count
```

---

## Problem 4: Distinct Substrings of a String (using Trie)

**Pattern**: Insert all suffixes into a trie. Number of nodes = number of distinct substrings.

```python
def countDistinctSubstrings(s: str) -> int:
    # each trie node is a dict: char -> child dict
    root = {}
    count = 0

    for i in range(len(s)):
        n = root
        for j in range(i, len(s)):
            c = s[j]
            if c not in n:
                n[c] = {}; count += 1
            n = n[c]
    return count  # +1 if counting empty string
```

---

## Problem 5: K-th Smallest in Lexicographical Order (LC 440)

**Pattern**: Count nodes in trie subtrees without building the trie.

```python
class Solution:
    def findKthNumber(self, n: int, k: int) -> int:
        curr = 1; k -= 1
        while k > 0:
            steps = self.countSteps(n, curr, curr + 1)
            if steps <= k:
                k -= steps; curr += 1
            else:
                k -= 1; curr *= 10
        return curr

    def countSteps(self, n: int, curr: int, nxt: int) -> int:
        steps = 0
        while curr <= n:
            steps += min(n + 1, nxt) - curr
            curr *= 10; nxt *= 10
        return steps
```
