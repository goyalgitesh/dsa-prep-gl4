# Toolkit 10 — Design with Trees, Tries, Intervals & Index Structures

> Covers: trie (+ per-node aggregates and autocomplete), binary trie for XOR, ordered-map
> interval containers (Range Module), Fenwick tree / BIT for mutable prefix sums, binary
> lifting for kth ancestor, serialization, and iterator/deep-copy designs.

These are the "second structure" designs: the hash map alone can't answer the query, so you
bring a tree-shaped index.

---

## 1. Trie — prefix queries

```python
# LC 208 Implement Trie (Prefix Tree).
class Trie:
    class _Node:
        __slots__ = ("child", "terminal")
        def __init__(self):
            self.child: list = [None] * 26        # 26 empty links
            self.terminal = False                 # is a WORD, not just a prefix

    def __init__(self):
        self.root = Trie._Node()

    # Walk the trie; return None the moment a link is missing.
    def _walk(self, s: str):
        cur = self.root
        for c in s:
            cur = cur.child[ord(c) - ord('a')]
            if cur is None:
                return None
        return cur

    def insert(self, word: str) -> None:
        cur = self.root
        for c in word:
            i = ord(c) - ord('a')
            if cur.child[i] is None:              # create in place
                cur.child[i] = Trie._Node()
            cur = cur.child[i]
        cur.terminal = True                       # the ONLY difference between a word and a prefix

    def search(self, word: str) -> bool:
        n = self._walk(word)
        return n is not None and n.terminal

    def startsWith(self, pre: str) -> bool:
        return self._walk(pre) is not None
# The `terminal` flag is the whole design: without it "app" would match inside "apple".
# Complexity: O(L) per operation, O(total chars × 26) space. Say the space tradeoff and the
# alternative: a `dict` of children (char -> Node) for a large/unknown alphabet (Unicode,
# or when most nodes are sparse) at the cost of a hash per step.
# Where a trie beats a hash set: PREFIX queries (a hash set can only answer exact matches),
# and lexicographic traversal (children in order 0..25 yields sorted output for free).
```

```python
# LC 642 Design Search Autocomplete System — trie with an aggregate at each node.
class AutocompleteSystem:
    class _Node:
        def __init__(self):
            self.child: dict[str, "AutocompleteSystem._Node"] = {}
            # AGGREGATE AT THE NODE: the hot sentences under this prefix, so a query doesn't
            # have to explore the subtree. Cap it at 3 and each insert stays O(L).
            self.top: list[tuple[int, str]] = []  # (times, sentence), best-first

    def __init__(self, sentences: list[str], t: list[int]):
        self.root = AutocompleteSystem._Node()
        self.buffer = ""                          # what the user has typed since the last '#'
        self.times: dict[str, int] = {}           # sentence -> hit count (source of truth)
        for s, c in zip(sentences, t):
            self.times[s] = c
            self._add_path(s, c)
        self.cur = self.root                      # where the current typed prefix sits

    # Insert/refresh `sentence` in every node along its path, keeping each node's top-3.
    def _add_path(self, sentence: str, cnt: int) -> None:
        n = self.root
        for c in sentence:
            if c not in n.child:
                n.child[c] = AutocompleteSystem._Node()
            n = n.child[c]
            # Remove any stale entry for this sentence, then re-insert with the new count.
            n.top = [p for p in n.top if p[1] != sentence]
            n.top.append((cnt, sentence))
            # Rank: MORE times first; tie → lexicographically SMALLER first.
            n.top.sort(key=lambda p: (-p[0], p[1]))
            if len(n.top) > 3:
                n.top.pop()

    def input(self, c: str) -> list[str]:
        if c == '#':                              # END OF A SENTENCE: commit it
            self.times[self.buffer] = self.times.get(self.buffer, 0) + 1
            self._add_path(self.buffer, self.times[self.buffer])
            self.buffer = ""
            self.cur = self.root
            return []
        self.buffer += c
        # Once the prefix leaves the trie, it can never come back — keep cur None.
        if self.cur is not None:
            self.cur = self.cur.child.get(c)
        if self.cur is None:
            return []
        return [s for _, s in self.cur.top]
# The design idea to articulate: PRE-AGGREGATE at write time so reads are O(1). The
# alternative (DFS the subtree on every keystroke) is correct but O(subtree) per character —
# unacceptable for an autocomplete. That read/write tradeoff IS the interview.
# Guards: '#' resets both buffer and cur; a dead prefix stays dead (don't retry from root);
# the tie-break is count DESC then lexicographic ASC — read the statement, it's explicit.
```

```python
# Trie for word-family search — LC 3481 Apply Substitutions / 208 relatives use plain maps,
# but 211 Add and Search (wildcard) is the trie variant worth knowing:
#   search with '.' → try ALL 26 children recursively at that position (DFS in the trie).
#   That's the one case where a hash set genuinely cannot substitute for a trie.
```

---

## 2. Ordered-map interval container — LC 715 Range Module

```python
# LC 715 Range Module — add / query / remove half-open intervals [left, right).
from bisect import bisect_left, bisect_right

class RangeModule:
    # INVARIANT: `starts[i] -> ends[i]` is a set of DISJOINT, NON-ADJACENT intervals,
    #            sorted by start (the stdlib has no ordered map, so two parallel sorted lists
    #            + bisect; or use sortedcontainers.SortedDict).
    #            Non-adjacent matters: [1,3) and [3,5) must be stored
    #            merged as [1,5), otherwise queries spanning the seam fail.
    def __init__(self):
        self.starts: list[int] = []
        self.ends: list[int] = []

    def addRange(self, left: int, right: int) -> None:
        # Find the first interval that could touch us. bisect_right(starts, left) is the first with
        # start > left; step back one — that one may extend past `left` and must be absorbed.
        i = bisect_right(self.starts, left)
        if i > 0 and self.ends[i - 1] >= left:
            i -= 1                                # absorb it
            left = min(left, self.starts[i])
            right = max(right, self.ends[i])
        # Absorb every subsequent interval that starts at or before `right` (<= merges
        # adjacency too).
        j = i
        while j < len(self.starts) and self.starts[j] <= right:
            right = max(right, self.ends[j])
            j += 1
        self.starts[i:j] = [left]                 # replace the absorbed run by the merged one
        self.ends[i:j] = [right]

    def queryRange(self, left: int, right: int) -> bool:
        i = bisect_right(self.starts, left) - 1   # the only candidate: the interval whose
                                                  # start is the greatest ≤ left
        if i < 0:
            return False
        return self.starts[i] <= left and right <= self.ends[i]   # full containment

    def removeRange(self, left: int, right: int) -> None:
        # Intervals overlapping [left, right): end > left and start < right.
        i = bisect_right(self.ends, left)         # first interval with end > left
        j = bisect_left(self.starts, right)       # first interval with start >= right
        new_s: list[int] = []
        new_e: list[int] = []
        for k in range(i, j):
            # The removal may SPLIT an interval into two pieces.
            if self.starts[k] < left:             # left remainder
                new_s.append(self.starts[k])
                new_e.append(left)
            if self.ends[k] > right:              # right remainder
                new_s.append(right)
                new_e.append(self.ends[k])
        self.starts[i:j] = new_s
        self.ends[i:j] = new_e
# The three moves that generalize to EVERY interval-container problem (729/731 calendars,
# 352 Data Stream as Disjoint Intervals, 986 intersections):
#   1. `bisect_right(starts, x) - 1` finds "the interval that might contain x".
#   2. Merging absorbs while `start <= right` (use `<=` to also merge ADJACENT intervals).
#   3. Removal SPLITS: keep the left remainder and the right remainder of the cut interval.
# Half-open [left, right) is what makes adjacency arithmetic clean — state the convention
# before you write any comparison, and keep `<` vs `<=` consistent with it.
# Guards: empty list; removal entirely inside one interval (produces two); zero-width results.
```

---

## 3. Binary trie — max XOR queries

```python
# LC 421 Maximum XOR of Two Numbers (trie version; the hash-set version is toolkit 02 §6).
class XorTrie:
    BITS = 30                                     # enough for values < 2^31

    class _Node:
        __slots__ = ("child",)
        def __init__(self):
            self.child = [None, None]

    def __init__(self):
        self.root = XorTrie._Node()

    def insert(self, x: int) -> None:
        cur = self.root
        for b in range(self.BITS, -1, -1):        # MOST significant bit first — required,
            bit = x >> b & 1                      # because greedy decisions go high→low
            if cur.child[bit] is None:
                cur.child[bit] = XorTrie._Node()
            cur = cur.child[bit]

    def max_xor(self, x: int) -> int:
        cur = self.root
        res = 0
        for b in range(self.BITS, -1, -1):
            bit = x >> b & 1
            # GREEDY: prefer the OPPOSITE bit — it sets this bit of the XOR, which is worth
            # more than every lower bit combined.
            if cur.child[bit ^ 1] is not None:
                res |= 1 << b
                cur = cur.child[bit ^ 1]
            else:
                cur = cur.child[bit]
        return res
# def find_maximum_xor(nums: list[int]) -> int:
#     t = XorTrie(); best = 0
#     for x in nums:
#         t.insert(x); best = max(best, t.max_xor(x))   # insert-then-query
#     return best                                       # is fine (x^x = 0)
# Why the trie over the hash-set version: it extends to constrained queries — "max XOR with
# a value ≤ limit" (1707) by also storing a min/count per node, and to online streams.
# Fixing BITS from the constraint bound is the detail people miss (too few bits = wrong answer,
# too many = wasted memory but still correct).
```

---

## 4. Fenwick tree (BIT) — mutable prefix sums

```python
# LC 307 Range Sum Query — Mutable. A prefix array can't do updates; a BIT does both in
# O(log n) with ~10 lines.
class NumArray:
    # INVARIANT: bit[i] holds the sum of the (i & -i) elements ending at index i (1-indexed).
    def __init__(self, nums: list[int]):
        self.n = len(nums)
        self.bit = [0] * (self.n + 1)
        self.a = list(nums)
        for i in range(self.n):
            self._add(i + 1, nums[i])             # O(n log n); an O(n) build exists

    def _add(self, i: int, delta: int) -> None:   # i is 1-indexed
        while i <= self.n:
            self.bit[i] += delta                  # i & -i = lowest set bit = node span
            i += i & -i

    def _sum(self, i: int) -> int:                # prefix sum of the first i elements
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

    def update(self, index: int, val: int) -> None:
        self._add(index + 1, val - self.a[index])  # push the DELTA, not the value
        self.a[index] = val                        # keep the source of truth in sync

    def sumRange(self, left: int, right: int) -> int:
        return self._sum(right + 1) - self._sum(left)
# Three details that are the whole implementation: 1-INDEXING internally (i & -i is 0 at i=0,
# which would loop forever), pushing the DELTA on update, and keeping the raw array so you
# can compute that delta.
# When to reach for a BIT vs a segment tree: BIT does prefix-aggregates of an INVERTIBLE
# operation (sum, xor) in less code; a segment tree handles min/max/gcd and range updates.
# Also the tool for "count of elements less than x so far" (315, 3737) after coordinate
# compression (toolkit 06 §8) — that's its most common disguised use.
```

---

## 5. Binary lifting — kth ancestor

```python
# LC 1483 Kth Ancestor of a Tree Node — O(n log n) build, O(log k) query.
class TreeAncestor:
    # INVARIANT: up[j][v] = the (2^j)-th ancestor of v, or −1 if it doesn't exist.
    # Then any k decomposes into its binary digits: jump 2^j for each set bit.
    def __init__(self, n: int, parent: list[int]):
        LOG = 1
        while (1 << LOG) < n:
            LOG += 1
        self.up = [[-1] * n for _ in range(LOG + 1)]
        self.up[0] = list(parent)                 # 2^0 = the direct parent
        for j in range(1, LOG + 1):
            for v in range(n):
                mid = self.up[j - 1][v]           # half the jump...
                self.up[j][v] = -1 if mid < 0 else self.up[j - 1][mid]   # ...then the other half

    def getKthAncestor(self, node: int, k: int) -> int:
        j = 0
        while k > 0 and node >= 0:
            if k & 1:
                node = self.up[j][node]           # consume one binary digit of k
            j += 1
            k >>= 1
        return node
# The doubling identity `up[j][v] = up[j-1][ up[j-1][v] ]` is the entire algorithm — say it
# as "two half-jumps make a full jump". Guard −1 (root overrun) at EVERY step, in the build
# and in the query.
# Same table answers LCA: lift the deeper node to equal depth, then lift both together while
# their ancestors differ. See ../graph-master-framework/05-tree-toolkit.md §8.
```

---

## 6. Serialization — turning a structure into a key or a string

```python
# LC 297 Serialize and Deserialize Binary Tree — preorder with null markers.
class Codec:
    def serialize(self, root: "TreeNode | None") -> str:
        out: list[str] = []
        # Preorder + an explicit marker for EVERY null. That combination is what makes the
        # encoding unambiguous — preorder alone cannot reconstruct shape.
        # (deep trees: sys.setrecursionlimit may be needed)
        def dfs(n: "TreeNode | None") -> None:
            if not n:
                out.append("#,")
                return
            out.append(str(n.val) + ",")
            dfs(n.left)
            dfs(n.right)
        dfs(root)
        return ''.join(out)

    def deserialize(self, data: str) -> "TreeNode | None":
        tokens = iter(data.split(',')[:-1])       # trailing comma leaves one empty token: drop it
        # Read one comma-delimited token per call, in the SAME preorder the writer used.
        def build() -> "TreeNode | None":
            tok = next(tokens)
            if tok == "#":
                return None
            n = TreeNode(int(tok))
            n.left = build()                      # order matters: left before right
            n.right = build()
            return n
        return build()
# Why not level-order? It also works (and is what 449/BST versions sometimes use), but
# preorder recursion is shorter and the reader mirrors the writer exactly — which is the
# property to state: "deserialize consumes tokens in the same order serialize produced them."
# Guards: negative values (int() handles the '-'), multi-digit values (hence the delimiter),
# an empty tree ("#,"). For a BST specifically you can drop the null markers and use bounds.
# Cross-refs: 572/652 use the same serialization AS A HASH KEY (toolkit 06 §7); 3481 Apply
# Substitutions is a "resolve nested definitions" memoized expansion (toolkit 12 §5).
```

---

## 7. Deep copy with a hash map — the "old → new" pattern

```python
# LC 138 Copy List with Random Pointer.
def copy_random_list(head: "Node | None") -> "Node | None":
    # The one-pass map version: old node -> its clone. The map lets a random pointer be
    # resolved even when its target hasn't been visited yet (get-or-create).
    clone: dict[Node, Node] = {}

    def get(n: "Node | None") -> "Node | None":
        if n is None:
            return None
        if n not in clone:
            clone[n] = Node(n.val)                # create on first reference
        return clone[n]

    cur = head
    while cur:
        c = get(cur)
        c.next = get(cur.next)
        c.random = get(cur.random)
        cur = cur.next
    return get(head)
# The O(1)-SPACE alternative (the follow-up they ask for): weave the clones into the original
# list — A → A' → B → B' → … — so A'.random = A.random.next needs no map; then unweave.
# Have the three phases ready: interleave, assign randoms, split.
# 133 Clone Graph is the identical get-or-create map plus a DFS/BFS over neighbors; see
# ../graph-master-framework/01-traversal-toolkit.md.
```

---

## 8. Iterator designs — the "advance lazily" rule

Any `hasNext`/`next` design follows one rule: **`next()` returns a value already prepared, and
then prepares the following one.** Never compute inside `hasNext`.

| Problem | Preparation |
|---|---|
| 173 BST Iterator | a stack pushed down the leftmost spine; `next` pops and descends the right child's spine |
| 284 Peeking Iterator | cache one element plus a `peeked` flag |
| 341 Flatten Nested List | stack of iterators; advance past exhausted/empty lists in a `while` |
| 251 Flatten 2D Vector | row/col cursors; skip empty rows in a `while`, not an `if` |
| 900 RLE Iterator | index into the run array plus a consumed-count for the current run |

The recurring bug in all five: **empty containers require `while`, not `if`** — several
consecutive empties must all be skipped.

---

## Edge-case quick list for this toolkit

- Trie: `{}`-initialize children; the `terminal` flag distinguishes word from prefix; a dead
  prefix stays dead.
- Autocomplete: cap the per-node top list; remove the stale entry before re-inserting;
  tie-break count DESC then lexicographic ASC; `'#'` resets everything.
- Intervals: half-open `[l, r)`; `bisect_right` then `- 1`; merge on `<=` (adjacency);
  removal can SPLIT — insert the right remainder first.
- Binary trie: fix BITS from the constraints; walk most-significant bit first.
- BIT: 1-indexed internally; push deltas; keep the raw array.
- Binary lifting: guard −1 in build and query.
- Serialization: null markers + delimiters; reader mirrors writer's order.
- Deep copy: get-or-create so forward references work.
- Iterators: prepare in `next()`; skip empties with `while`.
