# Trie - Intermediate Problems

## Problem 1: Word Search II (LC 212)

**Pattern**: Trie + DFS backtracking on grid. Build trie from words, then DFS from each cell.

```python
class Solution:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.word = None   # the word ending here (None if none / already found)

    def findWords(self, board: list[list[str]], words: list[str]) -> list[str]:
        root = Solution.Node()
        for w in words:
            n = root
            for c in w:
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = Solution.Node()
                n = n.ch[i]
            n.word = w

        result = []
        m, n = len(board), len(board[0])
        for i in range(m):
            for j in range(n):
                self.dfs(board, root, i, j, result)
        return result

    def dfs(self, board, node, r: int, c: int, result: list[str]) -> None:
        if r < 0 or r >= len(board) or c < 0 or c >= len(board[0]) or board[r][c] == '#': return
        ch = board[r][c]
        nxt = node.ch[ord(ch) - ord('a')]
        if not nxt: return
        if nxt.word is not None:
            result.append(nxt.word); nxt.word = None

        board[r][c] = '#'
        dirs = [0, 1, 0, -1, 0]
        for d in range(4):
            self.dfs(board, nxt, r + dirs[d], c + dirs[d + 1], result)
        board[r][c] = ch
```

---

## Problem 2: Stream of Characters (LC 1032)

**Pattern**: Reverse trie — insert words in reverse, search backwards from stream end.

```python
class StreamChecker:
    class Node:
        def __init__(self):
            self.ch = [None] * 26
            self.end = False

    def __init__(self, words: list[str]):
        self.root = StreamChecker.Node()
        self.stream = []
        for w in words:
            n = self.root
            for c in reversed(w):
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = StreamChecker.Node()
                n = n.ch[i]
            n.end = True

    def query(self, letter: str) -> bool:
        self.stream.append(letter)
        n = self.root
        for i in range(len(self.stream) - 1, -1, -1):
            idx = ord(self.stream[i]) - ord('a')
            if not n.ch[idx]: return False
            n = n.ch[idx]
            if n.end: return True
        return False
```

---

## Problem 3: Short Encoding of Words (LC 820)

**Pattern**: Build reverse trie. Count leaf nodes × (depth + 1 for '#').

```python
class Solution:
    def minimumLengthEncoding(self, words: list[str]) -> int:
        class Node:
            def __init__(self):
                self.ch = [None] * 26
        root = Node()
        leaves = {}   # node -> word length (nodes hash by identity)

        for w in words:
            n = root
            for c in reversed(w):
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = Node()
                n = n.ch[i]
            leaves[n] = len(w)

        result = 0
        for node, length in leaves.items():
            isLeaf = True
            for i in range(26):
                if node.ch[i]:
                    isLeaf = False; break
            if isLeaf: result += length + 1
        return result
```

---

## Problem 4: Maximum XOR of Two Numbers in an Array (LC 421)

**Pattern**: XOR Trie — insert all numbers, for each number find max XOR by choosing opposite bits.

```python
class Solution:
    def findMaximumXOR(self, nums: list[int]) -> int:
        class Node:
            def __init__(self):
                self.ch = [None, None]
        root = Node()

        for num in nums:
            n = root
            for i in range(30, -1, -1):
                bit = (num >> i) & 1
                if not n.ch[bit]: n.ch[bit] = Node()
                n = n.ch[bit]

        result = 0
        for num in nums:
            n = root
            xorVal = 0
            for i in range(30, -1, -1):
                bit = (num >> i) & 1
                want = 1 - bit
                if n.ch[want]:
                    xorVal |= (1 << i); n = n.ch[want]
                else:
                    n = n.ch[bit]
            result = max(result, xorVal)
        return result
```

---

## Problem 5: Longest Word in Dictionary (LC 720)

**Pattern**: Trie — BFS/DFS to find longest word where every prefix is also a valid word.

```python
class Solution:
    def longestWord(self, words: list[str]) -> str:
        class Node:
            def __init__(self):
                self.ch = [None] * 26
                self.end = False
        root = Node(); root.end = True

        for w in words:
            n = root
            for c in w:
                i = ord(c) - ord('a')
                if not n.ch[i]: n.ch[i] = Node()
                n = n.ch[i]
            n.end = True

        result = ""
        current = []

        def dfs(node) -> None:
            nonlocal result
            if len(current) > len(result): result = "".join(current)
            for i in range(26):
                if node.ch[i] and node.ch[i].end:
                    current.append(chr(ord('a') + i))
                    dfs(node.ch[i])
                    current.pop()

        dfs(root)
        return result
```

---

## Problem 6: Palindrome Pairs (LC 336)

**Pattern**: Trie of reversed words. For each word, find complementary palindrome suffixes/prefixes.

```python
class Solution:
    def palindromePairs(self, words: list[str]) -> list[list[int]]:
        index = {w: i for i, w in enumerate(words)}

        result = []
        for i, w in enumerate(words):
            for j in range(len(w) + 1):
                left, right = w[:j], w[j:]

                if self.isPalin(right):
                    revLeft = left[::-1]
                    if revLeft in index and index[revLeft] != i:
                        result.append([i, index[revLeft]])
                if j > 0 and self.isPalin(left):
                    revRight = right[::-1]
                    if revRight in index and index[revRight] != i:
                        result.append([index[revRight], i])
        return result

    def isPalin(self, s: str) -> bool:
        l, r = 0, len(s) - 1
        while l < r:
            if s[l] != s[r]: return False
            l += 1; r -= 1
        return True
```
