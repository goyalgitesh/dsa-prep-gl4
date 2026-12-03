# Trie - Advanced Problems

## Problem 1: Maximum XOR With an Element From Array (LC 1707)

**Pattern**: Sort queries and numbers by limit. Insert numbers up to limit before each query.

```python
class Solution:
    def maximizeXor(self, nums: list[int], queries: list[list[int]]) -> list[int]:
        nums.sort()
        n = len(queries)
        idx = sorted(range(n), key=lambda a: queries[a][1])   # offline: process queries by increasing mi

        class Node:
            def __init__(self):
                self.ch = [None, None]
        root = Node()
        result = [-1] * n
        j = 0

        for i in idx:
            xi, mi = queries[i]
            while j < len(nums) and nums[j] <= mi:
                node = root
                for b in range(30, -1, -1):
                    bit = (nums[j] >> b) & 1
                    if not node.ch[bit]: node.ch[bit] = Node()
                    node = node.ch[bit]
                j += 1
            if j == 0: continue

            node = root
            xorVal = 0
            for b in range(30, -1, -1):
                bit = (xi >> b) & 1; want = 1 - bit
                if node.ch[want]:
                    xorVal |= (1 << b); node = node.ch[want]
                else:
                    node = node.ch[bit]
            result[i] = xorVal
        return result
```

---

## Problem 2: Concatenated Words (LC 472)

**Pattern**: Sort by length. For each word, check if it can be formed by concatenating shorter words (DFS/DP on trie).

```python
class Solution:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.end = False

    def __init__(self):
        self.root = Solution.Node()

    def findAllConcatenatedWordsInADict(self, words: list[str]) -> list[str]:
        words.sort(key=len)
        result = []
        for w in words:
            if not w: continue
            if self.canForm(w, 0): result.append(w)
            else: self.insert(w)
        return result

    def insert(self, w: str) -> None:
        n = self.root
        for c in w:
            i = ord(c) - ord('a')
            if not n.ch[i]: n.ch[i] = Solution.Node()
            n = n.ch[i]
        n.end = True

    def canForm(self, w: str, start: int) -> bool:
        if start == len(w): return True
        n = self.root
        for i in range(start, len(w)):
            idx = ord(w[i]) - ord('a')
            if not n.ch[idx]: return False
            n = n.ch[idx]
            if n.end and self.canForm(w, i + 1): return True
        return False
```

---

## Problem 3: Prefix and Suffix Search (LC 745)

**Pattern**: Insert "{suffix}#{word}" for all suffixes. Query with "{suffix}#{prefix}".

```python
class WordFilter:
    class Node:
        def __init__(self):
            self.ch = [None] * 27   # 26 letters + '#' separator
            self.idx = -1

    def __init__(self, words: list[str]):
        self.root = WordFilter.Node()
        for k, w in enumerate(words):
            for i in range(len(w), -1, -1):
                key = w[i:] + "#" + w
                n = self.root
                for c in key:
                    ci = 26 if c == '#' else ord(c) - ord('a')
                    if not n.ch[ci]: n.ch[ci] = WordFilter.Node()
                    n = n.ch[ci]
                    n.idx = k

    def f(self, pref: str, suff: str) -> int:
        key = suff + "#" + pref
        n = self.root
        for c in key:
            ci = 26 if c == '#' else ord(c) - ord('a')
            if not n.ch[ci]: return -1
            n = n.ch[ci]
        return n.idx
```

---

## Problem 4: Count Pairs With XOR in a Range (LC 1803)

**Pattern**: XOR Trie with subtree counts. For each number, count how many previous numbers give XOR < high+1 minus XOR < low.

```python
class Solution:
    def _insert(self, num: int) -> None:
        curr = 0
        for i in range(14, -1, -1):
            bit = (num >> i) & 1
            if self.nodes[curr][bit] == -1:
                self.nodes[curr][bit] = len(self.nodes)
                self.nodes.append([-1, -1, 0])   # node = [child0, child1, count]
            curr = self.nodes[curr][bit]
            self.nodes[curr][2] += 1

    def _countLess(self, num: int, limit: int) -> int:
        curr = 0; count = 0
        for i in range(14, -1, -1):
            numBit = (num >> i) & 1
            limBit = (limit >> i) & 1
            if limBit == 1:
                if self.nodes[curr][numBit] != -1: count += self.nodes[self.nodes[curr][numBit]][2]
                curr = self.nodes[curr][1 - numBit]
            else:
                curr = self.nodes[curr][numBit]
            if curr == -1: break
        return count

    def countPairs(self, nums: list[int], low: int, high: int) -> int:
        self.nodes = [[-1, -1, 0]]
        result = 0
        for num in nums:
            result += self._countLess(num, high + 1) - self._countLess(num, low)
            self._insert(num)
        return result
```

---

## Problem 5: Word Squares (LC 425)

**Pattern**: Trie + backtracking. For each row, use prefix from columns above to find candidates.

```python
class Solution:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.wordsWithPrefix = []

    def wordSquares(self, words: list[str]) -> list[list[str]]:
        n = len(words[0])
        root = Solution.Node()
        for i, w in enumerate(words):
            node = root
            node.wordsWithPrefix.append(i)
            for c in w:
                ci = ord(c) - ord('a')
                if not node.ch[ci]: node.ch[ci] = Solution.Node()
                node = node.ch[ci]
                node.wordsWithPrefix.append(i)

        result = []
        square = []
        for w in words:
            square.append(w)
            self.backtrack(words, root, square, n, result)
            square.pop()
        return result

    def backtrack(self, words, root, square: list[str], n: int, result: list[list[str]]) -> None:
        if len(square) == n:
            result.append(square[:]); return
        row = len(square)
        prefix = "".join(square[i][row] for i in range(row))

        node = root
        for c in prefix:
            ci = ord(c) - ord('a')
            if not node.ch[ci]: return
            node = node.ch[ci]

        for idx in node.wordsWithPrefix:
            square.append(words[idx])
            self.backtrack(words, root, square, n, result)
            square.pop()
```
